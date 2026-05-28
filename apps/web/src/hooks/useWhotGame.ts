'use client';

import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface Card {
  suit: 'circle' | 'triangle' | 'cross' | 'square' | 'star' | 'whot';
  value: number;
}

interface WhotGameState {
  deck: Card[];
  discard_pile: Card[];
  hands: { player1: Card[]; player2: Card[] };
  current_turn: 'player1' | 'player2';
  called_suit?: string;
  pending_action?: 'pick2' | 'pick3' | 'general_market' | 'hold_on';
  last_card: Card;
  status: 'active' | 'finished';
  winner?: 'player1' | 'player2';
}

interface UseWhotGameProps {
  matchId: string;
  userId: string;
}

export function useWhotGame({ matchId, userId }: UseWhotGameProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<WhotGameState | null>(null);
  const [myHand, setMyHand] = useState<Card[]>([]);
  const [opponentCardCount, setOpponentCardCount] = useState(0);
  const [isMyTurn, setIsMyTurn] = useState(false);
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);
  const [disconnectCountdown, setDisconnectCountdown] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [result, setResult] = useState<'win' | 'loss' | 'draw' | null>(null);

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
      setGameState(data.whot_state);
      setMyHand(data.your_hand);
      setOpponentCardCount(data.opponent_card_count);
    });

    newSocket.on('move_made', (data) => {
      console.log('Move made:', data);
      setGameState((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          discard_pile: [...prev.discard_pile, data.played_card],
          last_card: data.new_discard_top,
          current_turn: data.next_turn,
          called_suit: data.called_suit,
          pending_action: data.pending_action,
          status: data.game_over ? 'finished' : prev.status,
          winner: data.result === 'win' ? 'player1' : data.result === 'loss' ? 'player2' : undefined,
        };
      });
      setMyHand(data.your_hand);
      setOpponentCardCount(data.opponent_card_count);
      setGameOver(data.game_over);
      setResult(data.result);
    });

    newSocket.on('card_drawn', (data) => {
      console.log('Card drawn:', data);
      setMyHand(data.your_hand);
      setOpponentCardCount(data.opponent_card_count);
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

  useEffect(() => {
    if (gameState) {
      setIsMyTurn(gameState.current_turn === 'player1');
    }
  }, [gameState]);

  const playCard = useCallback(
    (card: Card, called_suit?: string) => {
      if (!socket) return;
      socket.emit('make_move', {
        match_id: matchId,
        card,
        called_suit,
      });
    },
    [socket, matchId]
  );

  const drawCard = useCallback(
    (count: number = 1) => {
      if (!socket) return;
      socket.emit('draw_card', {
        match_id: matchId,
        count,
      });
    },
    [socket, matchId]
  );

  return {
    gameState,
    myHand,
    opponentCardCount,
    isMyTurn,
    playCard,
    drawCard,
    opponentDisconnected,
    disconnectCountdown,
    gameOver,
    result,
  };
}
