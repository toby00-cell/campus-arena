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
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { Match } from '../matches/match.entity';
import { Chess } from 'chess.js';
import { WhotService, WhotGameState, Card } from '../games/whot/whot.service';

interface QueuedPlayer {
  userId: string;
  username: string;
  socket: Socket;
  gameType: string;
  timeControl: string | null;
  joinedAt: Date;
}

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
  private matchmakingQueue = new Map<string, QueuedPlayer[]>(); // game_type -> players

  constructor(
    @InjectRepository(Match) private readonly matchRepo: Repository<Match>,
    private readonly whotService: WhotService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token;
      if (!token) {
        console.log('Connection rejected: No token provided');
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      client.data.userId = payload.sub;
      client.data.username = payload.username;
      console.log(`Player ${payload.username} connected with ID ${payload.sub}`);
    } catch (err) {
      console.log('Connection rejected: Invalid token', (err as Error).message);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    const username = client.data.username;
    
    console.log(`Player ${username} disconnected`);

    // Remove from matchmaking queue
    for (const [gameType, queue] of this.matchmakingQueue.entries()) {
      const index = queue.findIndex(p => p.userId === userId);
      if (index !== -1) {
        queue.splice(index, 1);
        console.log(`Removed ${username} from ${gameType} queue`);
      }
    }

    // Handle game room disconnect
    for (const [matchId, room] of this.rooms.entries()) {
      if (userId === room.player_1_id) {
        room.player_1_socket = undefined;
      } else if (userId === room.player_2_id) {
        room.player_2_socket = undefined;
      }

      if (!room.player_1_socket && !room.player_2_socket) {
        this.rooms.delete(matchId);
        console.log(`Game room ${matchId} deleted (both players disconnected)`);
      }
    }
  }

  @SubscribeMessage('join_queue')
  async handleJoinQueue(
    @MessageBody() payload: { game_type: string; time_control?: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { game_type, time_control } = payload;
    const userId = client.data.userId;
    const username = client.data.username;

    if (!userId || !username) {
      client.emit('error', { message: 'Not authenticated' });
      return;
    }

    console.log(`Player ${username} joined queue for ${game_type} with time_control ${time_control || 'none'}`);

    // Check if already in queue
    const queue = this.matchmakingQueue.get(game_type) || [];
    const existingIndex = queue.findIndex(p => p.userId === userId);
    if (existingIndex !== -1) {
      queue.splice(existingIndex, 1);
    }

    // Look for opponent
    const opponentIndex = queue.findIndex(
      p => p.userId !== userId && p.timeControl === time_control
    );

    if (opponentIndex !== -1) {
      const opponent = queue[opponentIndex];
      queue.splice(opponentIndex, 1);
      this.matchmakingQueue.set(game_type, queue);

      console.log(`Match found! Creating game room for ${username} vs ${opponent.username}`);
      await this.createMatchAndRoom(opponent, { userId, username, socket: client, gameType: game_type, timeControl: time_control || null, joinedAt: new Date() });
    } else {
      // Add to queue
      queue.push({ userId, username, socket: client, gameType: game_type, timeControl: time_control || null, joinedAt: new Date() });
      this.matchmakingQueue.set(game_type, queue);
      
      const position = queue.length;
      client.emit('queue_joined', { position, estimated_wait: 30 });
      console.log(`${username} added to ${game_type} queue at position ${position}`);
    }
  }

  @SubscribeMessage('leave_queue')
  async handleLeaveQueue(@ConnectedSocket() client: Socket) {
    const userId = client.data.userId;
    const username = client.data.username;

    for (const [gameType, queue] of this.matchmakingQueue.entries()) {
      const index = queue.findIndex(p => p.userId === userId);
      if (index !== -1) {
        queue.splice(index, 1);
        this.matchmakingQueue.set(gameType, queue);
        console.log(`${username} left ${gameType} queue`);
        client.emit('queue_left');
        return;
      }
    }
  }

  @SubscribeMessage('join_game')
  async handleJoinGame(
    @MessageBody() payload: { match_id: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { match_id } = payload;
    const userId = client.data.userId;
    const username = client.data.username;

    if (!userId || !username) {
      client.emit('error', { message: 'Not authenticated' });
      return;
    }

    console.log(`Player ${username} joining game room ${match_id}`);

    const match = await this.matchRepo.findOne({ where: { id: match_id } });
    if (!match) {
      client.emit('error', { message: 'Match not found' });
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
      console.log(`Game room ${match_id} created`);
    }

    if (userId === room.player_1_id) {
      room.player_1_socket = client;
    } else if (userId === room.player_2_id) {
      room.player_2_socket = client;
    } else {
      client.emit('error', { message: 'Not a player in this match' });
      return;
    }

    client.join(match_id);
    const isPlayer1 = userId === room.player_1_id;
    const yourColor = isPlayer1 ? 'white' : 'black';

    client.emit('game_started', {
      match_id,
      fen: room.fen,
      pgn: room.pgn,
      your_color: yourColor,
      white_player: room.player_1_id,
      black_player: room.player_2_id,
      time_control: match.time_control,
      clocks: {
        player1_ms: room.player_1_clock_ms,
        player2_ms: room.player_2_clock_ms,
      },
    });

    console.log(`Player ${username} joined game room ${match_id} as ${yourColor}`);

    // Check if both players are connected
    if (room.player_1_socket && room.player_2_socket) {
      console.log(`Both players connected in ${match_id}, game starting`);
    }
  }

  private async createMatchAndRoom(player1: QueuedPlayer, player2: QueuedPlayer) {
    const match = this.matchRepo.create({
      player_1_id: player1.userId,
      player_2_id: player2.userId,
      game_type: player1.gameType,
      time_control: player1.timeControl ?? undefined,
      status: 'active',
      started_at: new Date(),
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      pgn: '',
    } as any);

    const savedResult = await this.matchRepo.save(match);
    const savedMatch = Array.isArray(savedResult) ? savedResult[0] : savedResult;
    console.log(`Match ${savedMatch.id} created in database`);

    // Create game room
    const room: GameRoom = {
      match_id: savedMatch.id,
      player_1_id: player1.userId,
      player_2_id: player2.userId,
      player_1_socket: player1.socket,
      player_2_socket: player2.socket,
      game_type: player1.gameType,
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      pgn: '',
      player_1_clock_ms: this.parseTimeControl(player1.timeControl || '10+0'),
      player_2_clock_ms: this.parseTimeControl(player1.timeControl || '10+0'),
      current_turn: 1,
      move_count: 0,
      move_times_ms: [],
    };

    if (player1.gameType === 'chess') {
      room.chess_instance = new Chess(room.fen);
    } else if (player1.gameType === 'whot') {
      room.whot_state = this.whotService.createGame();
    }

    this.rooms.set(savedMatch.id, room);
    console.log(`Game room ${savedMatch.id} created in memory`);

    // Notify both players
    player1.socket.emit('game_started', {
      match_id: savedMatch.id,
      fen: room.fen,
      pgn: room.pgn,
      your_color: 'white',
      white_player: player1.userId,
      black_player: player2.userId,
      time_control: player1.timeControl,
      clocks: {
        player1_ms: room.player_1_clock_ms,
        player2_ms: room.player_2_clock_ms,
      },
    });

    player2.socket.emit('game_started', {
      match_id: savedMatch.id,
      fen: room.fen,
      pgn: room.pgn,
      your_color: 'black',
      white_player: player1.userId,
      black_player: player2.userId,
      time_control: player1.timeControl,
      clocks: {
        player1_ms: room.player_1_clock_ms,
        player2_ms: room.player_2_clock_ms,
      },
    });

    player1.socket.join(savedMatch.id);
    player2.socket.join(savedMatch.id);
  }

  @SubscribeMessage('make_move')
  async handleMakeMove(
    @MessageBody() payload: MakeMovePayload,
    @ConnectedSocket() client: Socket,
  ) {
    const { match_id, from, to, promotion } = payload;
    const user_id = client.data.userId;

    console.log(`Move made in ${match_id}: ${from} -> ${to} by user ${user_id}`);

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

      const moveData = {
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
      };

      if (isCheckmate || isDraw) {
        // Send personalized result to each player
        if (room.player_1_socket) {
          room.player_1_socket.emit('move_made', {
            ...moveData,
            result: isDraw ? 'draw' : isPlayer1 ? 'win' : 'loss',
          });
        }
        if (room.player_2_socket) {
          room.player_2_socket.emit('move_made', {
            ...moveData,
            result: isDraw ? 'draw' : isPlayer1 ? 'loss' : 'win',
          });
        }
      } else {
        this.server.to(match_id).emit('move_made', {
          ...moveData,
          result: null,
        });
      }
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
      return parseInt(match[1]) * 60 * 1000;
    }
    return 600000;
  }
}
