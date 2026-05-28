import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from '../matches/match.entity';
import { Chess } from 'chess.js';
import { WhotService, WhotGameState, Card } from '../games/whot/whot.service';

interface GameRoom {
  match_id: string;
  player_1_id: string;
  player_2_id: string;
  player_1_socket?: Socket;
  player_2_socket?: Socket;
  game_type: string;
  chess_instance?: Chess;
  fen: string;
  pgn: string;
  player_1_clock_ms: number;
  player_2_clock_ms: number;
  current_turn: 1 | 2;
  last_move_time?: Date;
  move_count: number;
  move_times_ms: number[];
  whot_state?: WhotGameState;
}

interface MakeMovePayload {
  match_id: string;
  from: string;
  to: string;
  promotion?: string;
  card?: Card;
  called_suit?: string;
}

interface DrawCardPayload {
  match_id: string;
  count?: number;
}

@Injectable()
@WebSocketGateway({ cors: { origin: '*' } })
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private rooms = new Map<string, GameRoom>();

  constructor(
    @InjectRepository(Match) private readonly matchRepo: Repository<Match>,
    private readonly whotService: WhotService,
  ) {}

  async handleConnection(client: Socket) {
    const user_id = client.handshake.query.user_id as string;
    const match_id = client.handshake.query.match_id as string;

    if (!user_id || !match_id) {
      client.disconnect();
      return;
    }

    const match = await this.matchRepo.findOne({ where: { id: match_id } });
    if (!match) {
      client.disconnect();
      return;
    }

    let room = this.rooms.get(match_id);
    if (!room) {
      room = {
        match_id,
        player_1_id: match.player_1_id!,
        player_2_id: match.player_2_id!,
        game_type: match.game_type,
        fen: match.fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        pgn: match.pgn || '',
        player_1_clock_ms: this.parseTimeControl(match.time_control || '10+0'),
        player_2_clock_ms: this.parseTimeControl(match.time_control || '10+0'),
        current_turn: 1,
        move_count: 0,
        move_times_ms: [],
      };

      if (match.game_type === 'chess') {
        room.chess_instance = new Chess(room.fen);
      } else if (match.game_type === 'whot') {
        room.whot_state = this.whotService.createGame();
      }

      this.rooms.set(match_id, room);
    }

    if (user_id === room.player_1_id) {
      room.player_1_socket = client;
    } else if (user_id === room.player_2_id) {
      room.player_2_socket = client;
    } else {
      client.disconnect();
      return;
    }

    client.join(match_id);
    if (room.game_type === 'whot' && room.whot_state) {
      const isPlayer1 = user_id === room.player_1_id;
      client.emit('joined', {
        match_id,
        whot_state: room.whot_state,
        your_hand: isPlayer1 ? room.whot_state.hands.player1 : room.whot_state.hands.player2,
        opponent_card_count: isPlayer1 ? room.whot_state.hands.player2.length : room.whot_state.hands.player1.length,
      });
    } else {
      client.emit('joined', { match_id, fen: room.fen, pgn: room.pgn });
    }
  }

  handleDisconnect(client: Socket) {
    const user_id = client.handshake.query.user_id as string;
    const match_id = client.handshake.query.match_id as string;

    const room = this.rooms.get(match_id);
    if (room) {
      if (user_id === room.player_1_id) {
        room.player_1_socket = undefined;
      } else if (user_id === room.player_2_id) {
        room.player_2_socket = undefined;
      }

      if (!room.player_1_socket && !room.player_2_socket) {
        this.rooms.delete(match_id);
      }
    }
  }

  @SubscribeMessage('make_move')
  async handleMakeMove(
    @MessageBody() payload: MakeMovePayload,
    @ConnectedSocket() client: Socket,
  ) {
    const { match_id, from, to, promotion } = payload;
    const user_id = client.handshake.query.user_id as string;

    const room = this.rooms.get(match_id);
    if (!room) {
      client.emit('error', { message: 'Game room not found' });
      return;
    }

    const match = await this.matchRepo.findOne({ where: { id: match_id } });
    if (!match) {
      client.emit('error', { message: 'Match not found' });
      return;
    }

    if (match.result) {
      client.emit('error', { message: 'Game already ended' });
      return;
    }

    const isPlayer1 = user_id === room.player_1_id;
    const isPlayer2 = user_id === room.player_2_id;

    if (!isPlayer1 && !isPlayer2) {
      client.emit('error', { message: 'Not a player in this match' });
      return;
    }

    const isMyTurn = (isPlayer1 && room.current_turn === 1) || (isPlayer2 && room.current_turn === 2);
    if (!isMyTurn) {
      client.emit('error', { message: 'Not your turn' });
      return;
    }

    const playerSocket = isPlayer1 ? room.player_1_socket : room.player_2_socket;
    if (!playerSocket || playerSocket !== client) {
      client.emit('error', { message: 'Player not connected' });
      return;
    }

    const playerClock = isPlayer1 ? room.player_1_clock_ms : room.player_2_clock_ms;
    if (playerClock <= 0) {
      client.emit('error', { message: 'No time remaining' });
      return;
    }

    if (room.game_type === 'chess' && room.chess_instance) {
      const moveResult = room.chess_instance.move({ from, to, promotion });
      if (!moveResult) {
        client.emit('error', { message: 'Illegal move' });
        return;
      }

      room.fen = room.chess_instance.fen();
      room.pgn = room.chess_instance.pgn();

      const moveTimeMs = room.last_move_time
        ? Date.now() - room.last_move_time.getTime()
        : 0;
      room.last_move_time = new Date();
      room.move_times_ms.push(moveTimeMs);
      room.move_count++;

      if (room.move_count >= 10) {
        const recentMoves = room.move_times_ms.slice(-10);
        const avgMoveTime = recentMoves.reduce((a, b) => a + b, 0) / recentMoves.length;
        if (avgMoveTime < 500) {
          const antiCheatField = isPlayer1 ? 'anti_cheat_score_p1' : 'anti_cheat_score_p2';
          match[antiCheatField] = (match[antiCheatField] || 0) + 0.1;
          await this.matchRepo.save(match);
        }
      }

      if (isPlayer1) {
        room.player_1_clock_ms = Math.max(0, room.player_1_clock_ms - moveTimeMs);
      } else {
        room.player_2_clock_ms = Math.max(0, room.player_2_clock_ms - moveTimeMs);
      }

      const isCheckmate = room.chess_instance.isCheckmate();
      const isDraw = room.chess_instance.isDraw();
      const isCheck = room.chess_instance.isCheck();

      const moveLog = (match.move_log as Array<any>) || [];
      moveLog.push({
        from,
        to,
        san: moveResult.san,
        flags: moveResult.flags,
        move_time_ms: moveTimeMs,
        timestamp: new Date(),
      });
      match.move_log = moveLog;
      match.fen = room.fen;
      match.pgn = room.pgn;

      if (isCheckmate) {
        match.result = isPlayer1 ? 'win' : 'loss';
        match.winner_id = isPlayer1 ? room.player_1_id : room.player_2_id;
        match.ended_at = new Date();
        await this.matchRepo.save(match);
      } else if (isDraw) {
        match.result = 'draw';
        match.ended_at = new Date();
        await this.matchRepo.save(match);
      } else {
        await this.matchRepo.save(match);
      }

      room.current_turn = room.current_turn === 1 ? 2 : 1;

      this.server.to(match_id).emit('move_made', {
        match_id,
        move: {
          from,
          to,
          san: moveResult.san,
          flags: moveResult.flags,
        },
        fen: room.fen,
        pgn: room.pgn,
        check: isCheck,
        clocks: {
          player1_ms: room.player_1_clock_ms,
          player2_ms: room.player_2_clock_ms,
        },
        next_turn: room.current_turn,
        game_over: isCheckmate || isDraw,
        result: isCheckmate ? (isPlayer1 ? 'win' : 'loss') : isDraw ? 'draw' : null,
      });
    } else if (room.game_type === 'whot' && room.whot_state && payload.card) {
      const player = isPlayer1 ? 'player1' : 'player2';
      
      if (!this.whotService.isValidPlay(room.whot_state, payload.card, player)) {
        client.emit('error', { message: 'Invalid card play' });
        return;
      }

      room.whot_state = this.whotService.playCard(
        room.whot_state,
        player,
        payload.card,
        payload.called_suit,
      );

      const isPlayer1Turn = room.whot_state.current_turn === 'player1';
      const yourHand = isPlayer1 ? room.whot_state.hands.player1 : room.whot_state.hands.player2;
      const opponentCardCount = isPlayer1 ? room.whot_state.hands.player2.length : room.whot_state.hands.player1.length;

      this.server.to(match_id).emit('move_made', {
        match_id,
        played_card: payload.card,
        new_discard_top: room.whot_state.last_card,
        your_hand: yourHand,
        opponent_card_count: opponentCardCount,
        next_turn: room.whot_state.current_turn,
        pending_action: room.whot_state.pending_action,
        called_suit: room.whot_state.called_suit,
        game_over: room.whot_state.status === 'finished',
        result: room.whot_state.winner === 'player1' ? 'win' : room.whot_state.winner === 'player2' ? 'loss' : 'draw',
      });

      if (room.whot_state.status === 'finished') {
        match.result = room.whot_state.winner === 'player1' ? 'win' : 'loss';
        match.winner_id = room.whot_state.winner === 'player1' ? room.player_1_id : room.player_2_id;
        match.ended_at = new Date();
        await this.matchRepo.save(match);
      }
    } else {
      client.emit('error', { message: 'Game type not supported for move validation' });
    }
  }

  @SubscribeMessage('draw_card')
  async handleDrawCard(
    @MessageBody() payload: DrawCardPayload,
    @ConnectedSocket() client: Socket,
  ) {
    const { match_id, count = 1 } = payload;
    const user_id = client.handshake.query.user_id as string;

    const room = this.rooms.get(match_id);
    if (!room || !room.whot_state) {
      client.emit('error', { message: 'Game room not found or not a whot game' });
      return;
    }

    const isPlayer1 = user_id === room.player_1_id;
    const player = isPlayer1 ? 'player1' : 'player2';

    if (room.whot_state.current_turn !== player) {
      client.emit('error', { message: 'Not your turn' });
      return;
    }

    room.whot_state = this.whotService.drawCard(room.whot_state, player, count);

    const yourHand = isPlayer1 ? room.whot_state.hands.player1 : room.whot_state.hands.player2;
    const opponentCardCount = isPlayer1 ? room.whot_state.hands.player2.length : room.whot_state.hands.player1.length;

    this.server.to(match_id).emit('card_drawn', {
      match_id,
      your_hand: yourHand,
      opponent_card_count: opponentCardCount,
      next_turn: room.whot_state.current_turn,
      pending_action: room.whot_state.pending_action,
    });
  }

  private parseTimeControl(timeControl: string): number {
    const match = timeControl.match(/^(\d+)\+(\d+)$/);
    if (match) {
      return parseInt(match[1]) * 1000;
    }
    return 600000;
  }
}
