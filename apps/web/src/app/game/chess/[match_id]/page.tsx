'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';
import ChessBoard from '@/components/chess/ChessBoard';
import GameClock from '@/components/chess/GameClock';
import CapturedPieces from '@/components/chess/CapturedPieces';
import { io, Socket } from 'socket.io-client';

interface Match {
  id: string;
  player_1_id: string;
  player_2_id: string;
  player_1_name: string;
  player_2_name: string;
  player_1_university: string;
  player_2_university: string;
  player_1_rating: number;
  player_2_rating: number;
  game_type: string;
  time_control: string;
}

interface User {
  id: string;
  username: string;
  university_name: string;
  university_short_name: string;
  rating: number;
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

export default function ChessGamePage({ params }: { params: { match_id: string } }) {
  const { data: match } = useQuery<Match>({
    queryKey: ['match', params.match_id],
    queryFn: () => get<Match>(`/api/v1/matches/${params.match_id}`),
  });

  const { data: user } = useQuery<User>({
    queryKey: ['user'],
    queryFn: () => get<User>('/api/v1/users/me'),
  });

  const [gameState, setGameState] = useState<GameState | null>(null);
  const [myColor, setMyColor] = useState<'white' | 'black' | null>(null);
  const [waitingForOpponent, setWaitingForOpponent] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);

  useEffect(() => {
    if (!user || !match) return;

    const token = localStorage.getItem('access_token');
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
    const newSocket = io(wsUrl, {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      console.log('Connected to game server');
      newSocket.emit('join_game', { match_id: params.match_id });
    });

    newSocket.on('game_started', (data) => {
      console.log('Game started:', data);
      setMyColor(data.your_color);
      setGameState({
        fen: data.fen,
        pgn: data.pgn,
        clocks: data.clocks,
        next_turn: 1,
        check: false,
        game_over: false,
      });
      setWaitingForOpponent(false);
    });

    newSocket.on('move_made', (data) => {
      console.log('Move made:', data);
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
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from game server');
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [user, match, params.match_id]);

  if (!match || !user) {
    return (
      <div className="min-h-screen bg-[#f7faf5] text-[#191d19] flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bg-[#f7faf5] text-[#191d19] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#0A5C3A] border-t-[#F5A623] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-bold">Connecting to game...</p>
        </div>
      </div>
    );
  }

  const isPlayer1 = user.id === match.player_1_id;
  const opponent = isPlayer1 ? match.player_2_name : match.player_1_name;
  const opponentUniversity = isPlayer1 ? match.player_2_university : match.player_1_university;
  const opponentRating = isPlayer1 ? match.player_2_rating : match.player_1_rating;

  const isMyTurn = gameState
    ? (myColor === 'white' && gameState.next_turn === 1) ||
      (myColor === 'black' && gameState.next_turn === 2)
    : false;

  const handleMove = (from: string, to: string, promotion?: string) => {
    if (!socket || !isMyTurn) return;
    
    console.log(`Making move: ${from} -> ${to}`);
    socket.emit('make_move', {
      match_id: params.match_id,
      from,
      to,
      promotion,
    });
  };

  const handleResign = () => {
    if (!socket) return;
    socket.emit('resign', { match_id: params.match_id });
  };

  const handleOfferDraw = () => {
    if (!socket) return;
    socket.emit('offer_draw', { match_id: params.match_id });
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-24">
      {/* Opponent Profile (Top) */}
      <div className="flex justify-between items-end p-4 bg-[#ecefe9] border-2 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-lg mx-4 mt-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-12 h-12 rounded-lg border-2 border-[#CD7F32] bg-white flex items-center justify-center text-2xl font-bold">
              {opponentUniversity?.[0] || '?'}
            </div>
            <div className="absolute -top-1 -right-1 bg-[#191d19] text-white text-[8px] font-bold px-1 rounded">
              {opponentUniversity || 'UNK'}
            </div>
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">{opponent}</p>
            <p className="font-mono text-xs text-[#404942]">ELO {opponentRating}</p>
          </div>
        </div>
        <GameClock
          timeMs={gameState?.clocks.player2_ms || 600000}
          isActive={!isMyTurn && gameState?.next_turn === 2}
        />
      </div>

      {/* Evaluation Bar & Board Container */}
      <div className="flex gap-1 h-[360px] mx-4 mt-2">
        {/* Evaluation Bar */}
        <div className="w-3 bg-white border-2 border-[#191d19] rounded-full flex flex-col-reverse overflow-hidden">
          <div className="h-[55%] bg-[#191d19] w-full"></div>
          <div className="h-[45%] bg-white w-full"></div>
        </div>

        {/* Chess Board */}
        <ChessBoard
          fen={gameState?.fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}
          orientation={myColor || 'white'}
          onMove={handleMove}
          lastMove={lastMove || undefined}
          isCheck={gameState?.check || false}
          isMyTurn={isMyTurn}
        />
      </div>

      {/* User Profile (Bottom) */}
      <div className="flex justify-between items-start p-4 bg-[#0a5c3a] border-2 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-lg mx-4 mt-2">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-12 h-12 rounded-lg border-2 border-[#F5A623] bg-white flex items-center justify-center text-2xl font-bold">
              {user.university_short_name?.[0] || '?'}
            </div>
            <div className="absolute -bottom-1 -right-1 bg-[#feae2c] text-[#291800] text-[8px] font-bold px-1 rounded">
              {user.university_short_name || 'UNK'}
            </div>
          </div>
          <div>
            <p className="font-bold text-sm leading-tight text-[#89d2a7]">{user.username}</p>
            <p className="font-mono text-xs text-[#89d2a7] opacity-80">ELO {user.rating}</p>
          </div>
        </div>
        <GameClock
          timeMs={gameState?.clocks.player1_ms || 600000}
          isActive={isMyTurn && gameState?.next_turn === 1}
          isMyClock
        />
      </div>

      {/* Captured Pieces */}
      <div className="mx-4 mt-2 p-3 bg-[#e0e3de] border-2 border-[#191d19] rounded-lg">
        <CapturedPieces capturedByWhite={[]} capturedByBlack={[]} />
      </div>

      {/* Move History Panel */}
      <div className="mx-4 mt-2 bg-[#e0e3de] border-2 border-[#191d19] rounded-lg p-3">
        <h3 className="font-bold text-xs mb-2 uppercase tracking-wider">Move History</h3>
        <div className="flex flex-wrap gap-2 font-mono text-xs overflow-x-auto">
          {moveHistory.map((move, index) => (
            <span key={index} className="text-[#191d19]">
              {Math.floor(index / 2) + 1}. {move}
            </span>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-4 mx-4 mt-4">
        <button
          onClick={handleResign}
          className="bg-[#ba1a1a] text-white font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm"
        >
          Resign
        </button>
        <button
          onClick={handleOfferDraw}
          className="bg-[#e6e9e4] text-[#191d19] font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm"
        >
          Draw
        </button>
        <button className="bg-[#feae2c] text-[#291800] font-bold py-3 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm">
          Analyze
        </button>
      </div>

      {/* Waiting for Opponent Overlay */}
      {waitingForOpponent && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-8 text-center max-w-md mx-4">
            <div className="w-16 h-16 border-4 border-[#0A5C3A] border-t-[#F5A623] rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold mb-4">Waiting for opponent...</h2>
            <p className="text-sm text-[#404942]">They should be here any moment</p>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {gameState?.game_over && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className={`border-4 border-[#191d19] p-8 text-center max-w-md mx-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
            gameState.result === 'win' ? 'bg-[#0a5c3a]' : gameState.result === 'loss' ? 'bg-[#191d19]' : 'bg-gray-600'
          }`}>
            <h2 className={`text-4xl font-bold mb-4 uppercase ${
              gameState.result === 'win' ? 'text-[#feae2c]' : gameState.result === 'loss' ? 'text-white' : 'text-gray-200'
            }`}>
              {gameState.result === 'win' ? 'VICTORY! 🏆' : gameState.result === 'loss' ? 'DEFEAT' : 'DRAW 🤝'}
            </h2>
            <p className={`text-2xl font-mono font-bold mb-6 ${
              gameState.result === 'win' ? 'text-[#89d2a7]' : gameState.result === 'loss' ? 'text-red-400' : 'text-gray-300'
            }`}>
              0 ELO
            </p>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <button 
                onClick={() => {
                  if (socket) socket.disconnect();
                  router.push('/game/chess/find');
                }}
                className="bg-[#feae2c] text-[#291800] font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm"
              >
                Rematch
              </button>
              <button 
                onClick={() => router.push('/')}
                className="bg-white text-[#191d19] font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm"
              >
                New Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
