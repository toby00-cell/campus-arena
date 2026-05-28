'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Chess } from 'chess.js';

interface UseChessGameProps {
  matchId: string;
  userId: string;
}

interface GameState {
  fen: string;
  pgn: string;
  clocks: { player1_ms: number; player2_ms: number };
  next_turn: 1 | 2;
  check: boolean;
  game_over: boolean;
  result?: 'win' | 'loss' | 'draw';
}

export function useChessGame({ matchId, userId }: UseChessGameProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [chess, setChess] = useState<Chess>(new Chess());
  const [myColor, setMyColor] = useState<'white' | 'black' | null>(null);
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);
  const [disconnectCountdown, setDisconnectCountdown] = useState(0);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [capturedByWhite, setCapturedByWhite] = useState<string[]>([]);
  const [capturedByBlack, setCapturedByBlack] = useState<string[]>([]);
  const reconnectTimerRef = useRef<NodeJS.Timeout | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

  useEffect(() => {
    const newSocket = io(API_URL, {
      transports: ['websocket'],
      query: { match_id: matchId, user_id: userId },
    });

    newSocket.on('connect', () => {
      console.log('Connected to game server');
      setSocket(newSocket);
    });

    newSocket.on('joined', (data) => {
      console.log('Joined game:', data);
      setChess(new Chess(data.fen));
      setGameState({
        fen: data.fen,
        pgn: data.pgn,
        clocks: { player1_ms: 600000, player2_ms: 600000 },
        next_turn: 1,
        check: false,
        game_over: false,
      });
    });

    newSocket.on('move_made', (data) => {
      console.log('Move made:', data);
      const newChess = new Chess(data.fen);
      setChess(newChess);
      setGameState({
        fen: data.fen,
        pgn: data.pgn,
        clocks: data.clocks,
        next_turn: data.next_turn,
        check: data.check,
        game_over: data.game_over || false,
        result: data.result,
      });
      setLastMove({ from: data.move.from, to: data.move.to });
      setMoveHistory((prev) => [...prev, data.move.san]);
    });

    newSocket.on('error', (data) => {
      console.error('Game error:', data.message);
      alert(data.message);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from game server');
      setOpponentDisconnected(true);
      setDisconnectCountdown(30);
    });

    newSocket.on('reconnect', () => {
      console.log('Reconnected to game server');
      setOpponentDisconnected(false);
      setDisconnectCountdown(0);
    });

    return () => {
      newSocket.disconnect();
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
    };
  }, [matchId, userId, API_URL]);

  useEffect(() => {
    if (opponentDisconnected && disconnectCountdown > 0) {
      const timer = setTimeout(() => {
        setDisconnectCountdown((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [opponentDisconnected, disconnectCountdown]);

  const makeMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!socket) return;

      const moveResult = chess.move({ from, to, promotion });
      if (moveResult) {
        setChess(new Chess(chess.fen()));
        setLastMove({ from, to });
        setMoveHistory((prev) => [...prev, moveResult.san]);

        socket.emit('make_move', {
          match_id: matchId,
          from,
          to,
          promotion,
        });
      } else {
        chess.undo();
      }
    },
    [socket, chess, matchId]
  );

  const offerDraw = useCallback(() => {
    if (!socket) return;
    socket.emit('offer_draw', { match_id: matchId });
  }, [socket, matchId]);

  const resign = useCallback(() => {
    if (!socket) return;
    socket.emit('resign', { match_id: matchId });
  }, [socket, matchId]);

  const isMyTurn = gameState
    ? (myColor === 'white' && gameState.next_turn === 1) ||
      (myColor === 'black' && gameState.next_turn === 2)
    : false;

  return {
    gameState,
    chess,
    myColor,
    isMyTurn,
    makeMove,
    offerDraw,
    resign,
    opponentDisconnected,
    disconnectCountdown,
    lastMove,
    moveHistory,
    capturedByWhite,
    capturedByBlack,
  };
}
