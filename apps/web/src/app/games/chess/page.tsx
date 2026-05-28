'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface ChessMatch {
  id: string;
  opponent_id: string;
  opponent_name: string;
  opponent_avatar: string | null;
  opponent_university: string;
  opponent_elo: number;
  user_elo: number;
  time_remaining_opponent: string;
  time_remaining_user: string;
  board_state: string[][];
  move_history: string[];
  evaluation: number;
}

export default function ChessArenaPage() {
  const [selectedSquare, setSelectedSquare] = useState<number | null>(null);

  const { data: match } = useQuery({
    queryKey: ['chess-match'],
    queryFn: () => get<ChessMatch>('/api/v1/games/chess/current-match'),
  });

  const mockMatch: ChessMatch = {
    id: '1',
    opponent_id: '2',
    opponent_name: 'King_Chidi',
    opponent_avatar: null,
    opponent_university: 'OAU',
    opponent_elo: 1640,
    user_elo: 1620,
    time_remaining_opponent: '04:12',
    time_remaining_user: '03:45',
    board_state: [],
    move_history: ['1. e4 e5', '2. Nf3 Nc6', '3. Bb5 a6', '4. Ba4 Nf6', '5. O-O Be7', '12. Nf3 d5'],
    evaluation: 55,
  };

  const currentMatch = match || mockMatch;

  const boardPieces = [
    // Row 8 (Top) - Black pieces
    '♜', '', '♝', '♛', '♚', '', '♞', '♜',
    // Row 7 - Black pawns
    '♟', '♟', '', '', '', '♟', '♟', '♟',
    // Row 6
    '', '', '♞', '', '', '', '', '',
    // Row 5
    '', '', '♙', '♟', '', '', '', '',
    // Row 4
    '', '', '♘', '♙', '', '', '', '',
    // Row 3
    '', '', '', '', '', '', '', '',
    // Row 2 - White pawns
    '♙', '♙', '', '', '♙', '♙', '♙', '♙',
    // Row 1 (Bottom) - White pieces
    '♖', '', '♗', '♕', '♔', '♗', '♘', '♖',
  ];

  const handleSquareClick = (index: number) => {
    if (boardPieces[index]) {
      setSelectedSquare(index);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-24">
      {/* TopAppBar */}
      <header className="flex justify-between items-center px-4 py-2 w-full sticky top-0 z-50 bg-[#004328] text-[#feae2c] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-b-4 border-[#191d19]">
        <div className="flex items-center gap-1">
          <div className="w-10 h-10 rounded-full border-2 border-[#191d19] overflow-hidden bg-[#f7faf5]">
            <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">OAU</div>
          </div>
          <h1 className="text-xl text-white tracking-tighter uppercase">CampusArena</h1>
        </div>
        <button className="material-symbols-outlined text-white text-2xl active:translate-y-1 transition-all">notifications</button>
      </header>

      <main className="max-w-md mx-auto px-4 pt-4 flex flex-col gap-4">
        {/* Opponent Profile (Top) */}
        <div className="flex justify-between items-end p-4 bg-[#ecefe9] border-2 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-lg">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="w-12 h-12 rounded-lg border-2 border-[#CD7F32] bg-white flex items-center justify-center">
                <span className="text-lg font-bold">{currentMatch.opponent_name.slice(0, 2).toUpperCase()}</span>
              </div>
              <div className="absolute -top-1 -right-1 bg-[#191d19] text-white text-[8px] font-bold px-1 rounded">
                {currentMatch.opponent_university}
              </div>
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">{currentMatch.opponent_name}</p>
              <p className="text-sm font-mono text-xs text-[#404942]">ELO {currentMatch.opponent_elo.toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-[#191d19] text-white px-4 py-1 rounded border-2 border-[#191d19] text-lg font-mono">
            {currentMatch.time_remaining_opponent}
          </div>
        </div>

        {/* Evaluation Bar & Board Container */}
        <div className="flex gap-1 h-[360px]">
          {/* Evaluation Bar */}
          <div className="w-3 bg-white border-2 border-[#191d19] rounded-full flex flex-col-reverse overflow-hidden">
            <div className="h-[55%] bg-[#191d19] w-full"></div>
            <div className="h-[45%] bg-white w-full"></div>
          </div>

          {/* Chess Board */}
          <div className="flex-1 border-4 border-[#191d19] rounded-lg overflow-hidden grid grid-cols-8 grid-rows-8 bg-[#191d19]">
            {boardPieces.map((piece, index) => {
              const isLight = (Math.floor(index / 8) + index) % 2 === 0;
              return (
                <div
                  key={index}
                  onClick={() => handleSquareClick(index)}
                  className={`flex items-center justify-center text-3xl cursor-pointer ${
                    isLight ? 'bg-[#f1f4ef]' : 'bg-[#0a5c3a]'
                  } ${selectedSquare === index ? 'ring-4 ring-[#feae2c] ring-inset' : ''}`}
                >
                  {piece}
                </div>
              );
            })}
          </div>
        </div>

        {/* User Profile (Bottom) */}
        <div className="flex justify-between items-start p-4 bg-[#0a5c3a] border-2 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-lg">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="w-12 h-12 rounded-lg border-2 border-[#F5A623] bg-white flex items-center justify-center">
                <span className="text-lg font-bold">OS</span>
              </div>
              <div className="absolute -bottom-1 -right-1 bg-[#feae2c] text-white text-[8px] font-bold px-1 rounded">UNILAG</div>
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-[#89d2a7]">Oluwaseun.eth</p>
              <p className="text-sm font-mono text-xs text-[#89d2a7] opacity-80">ELO {currentMatch.user_elo.toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-[#feae2c] text-[#291800] px-4 py-1 rounded border-2 border-[#191d19] text-lg font-mono animate-pulse">
            {currentMatch.time_remaining_user}
          </div>
        </div>

        {/* Move History Panel */}
        <div className="mt-4 bg-[#e0e3de] border-2 border-[#191d19] rounded-lg p-2">
          <h3 className="text-xs font-bold mb-1 uppercase">MOVE HISTORY</h3>
          <div className="flex flex-wrap gap-5 gap-y-1 text-sm font-mono overflow-x-auto">
            {currentMatch.move_history.map((move, index) => (
              <span key={index} className="text-[#191d19]">
                {index === currentMatch.move_history.length - 1 ? (
                  <span className="font-bold text-[#004328]">{move}</span>
                ) : (
                  move
                )}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-4 mt-4">
          <button className="bg-[#ba1a1a] text-white text-xs font-bold py-4 border-2 border-[#191d19] rounded active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all uppercase">
            Resign
          </button>
          <button className="bg-[#e6e9e4] text-[#191d19] text-xs font-bold py-4 border-2 border-[#191d19] rounded active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all uppercase">
            Draw
          </button>
          <button className="bg-[#feae2c] text-[#6b4500] text-xs font-bold py-4 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all uppercase">
            Analyze
          </button>
        </div>
      </main>

      {/* Bottom Navigation Shell */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 px-2 pb-safe bg-[#e0e3de] border-t-4 border-[#191d19]">
        <div className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] transition-colors">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold">Home</span>
        </div>
        <div className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] rounded-full px-4 py-1 border-2 border-[#191d19] active:scale-90 transition-transform">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
            sports_esports
          </span>
          <span className="text-[10px] font-bold">Games</span>
        </div>
        <div className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] transition-colors">
          <span className="material-symbols-outlined">leaderboard</span>
          <span className="text-[10px] font-bold">Ranking</span>
        </div>
        <div className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] transition-colors">
          <span className="material-symbols-outlined">emoji_events</span>
          <span className="text-[10px] font-bold">Events</span>
        </div>
        <div className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] transition-colors">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold">Profile</span>
        </div>
      </nav>
    </div>
  );
}
