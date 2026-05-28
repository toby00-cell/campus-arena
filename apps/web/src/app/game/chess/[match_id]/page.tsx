'use client';

import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';
import ChessBoard from '@/components/chess/ChessBoard';
import GameClock from '@/components/chess/GameClock';
import CapturedPieces from '@/components/chess/CapturedPieces';
import { useChessGame } from '@/hooks/useChessGame';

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

export default function ChessGamePage({ params }: { params: { match_id: string } }) {
  const { data: match } = useQuery<Match>({
    queryKey: ['match', params.match_id],
    queryFn: () => get<Match>(`/api/v1/matches/${params.match_id}`),
  });

  const { data: user } = useQuery<User>({
    queryKey: ['user'],
    queryFn: () => get<User>('/api/v1/users/me'),
  });

  const {
    gameState,
    chess,
    myColor: hookMyColor,
    isMyTurn,
    makeMove,
    offerDraw,
    resign,
    opponentDisconnected,
    disconnectCountdown,
    lastMove,
    moveHistory,
  } = useChessGame({
    matchId: params.match_id,
    userId: user?.id || '',
  });

  if (!match || !user) {
    return (
      <div className="min-h-screen bg-[#f7faf5] text-[#191d19] flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const isPlayer1 = user.id === match.player_1_id;
  const myColor = hookMyColor || (isPlayer1 ? 'white' : 'black');
  const opponent = isPlayer1 ? match.player_2_name : match.player_1_name;
  const opponentUniversity = isPlayer1 ? match.player_2_university : match.player_1_university;
  const opponentRating = isPlayer1 ? match.player_2_rating : match.player_1_rating;

  const handleMove = (from: string, to: string, promotion?: string) => {
    makeMove(from, to, promotion);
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
          orientation={myColor}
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
          onClick={resign}
          className="bg-[#ba1a1a] text-white font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm"
        >
          Resign
        </button>
        <button
          onClick={offerDraw}
          className="bg-[#e6e9e4] text-[#191d19] font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm"
        >
          Draw
        </button>
        <button className="bg-[#feae2c] text-[#291800] font-bold py-3 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm">
          Analyze
        </button>
      </div>

      {/* Opponent Disconnected Overlay */}
      {opponentDisconnected && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-8 text-center max-w-md mx-4">
            <h2 className="text-2xl font-bold mb-4">Opponent Disconnected</h2>
            <p className="text-lg mb-4">Waiting for reconnection...</p>
            <p className="text-4xl font-mono font-bold text-[#ba1a1a]">{disconnectCountdown}</p>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {gameState?.game_over && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-8 text-center max-w-md mx-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <h2 className="text-4xl font-bold mb-4 uppercase">
              {gameState.result === 'win' ? 'Victory!' : gameState.result === 'loss' ? 'Defeat' : 'Draw'}
            </h2>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <button className="bg-[#feae2c] text-[#291800] font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm">
                Rematch
              </button>
              <button className="bg-[#e6e9e4] text-[#191d19] font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm">
                New Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
