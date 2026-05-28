'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface MatchResult {
  id: string;
  game_type: string;
  result: 'win' | 'loss' | 'draw';
  player_1_name: string;
  player_2_name: string;
  player_1_university: string;
  player_2_university: string;
  player_1_rating_before: number;
  player_1_rating_after: number;
  player_2_rating_before: number;
  player_2_rating_after: number;
  score: string;
  duration: string;
  accuracy?: number;
  blunders?: number;
  move_avg?: string;
  xp_gained: number;
  ap_gained: number;
  created_at: string;
}

export default function MatchResultPage({ params }: { params: { id: string } }) {
  const { data: match } = useQuery<MatchResult>({
    queryKey: ['match-result', params.id],
    queryFn: () => get<MatchResult>(`/api/v1/matches/${params.id}/result`),
  });

  if (!match) {
    return (
      <div className="min-h-screen bg-[#f7faf5] text-[#191d19] flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const isWin = match.result === 'win';
  const isDraw = match.result === 'draw';
  const ratingChange = match.player_1_rating_after - match.player_1_rating_before;

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
      {/* TopAppBar */}
      <header className="bg-[#004328] text-white w-full top-0 sticky border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-50">
        <div className="flex items-center justify-between px-4 md:px-10 py-4 w-full">
          <div className="flex items-center gap-4">
            <button className="active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all">
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-xl md:text-2xl font-bold tracking-tighter">MATCH RESULTS</h1>
          </div>
          <button className="active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all">
            <span className="material-symbols-outlined">share</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-10 pt-8 space-y-8">
        {/* Victory Banner */}
        <section
          className={`border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-8 text-center overflow-hidden relative ${
            isWin ? 'bg-[#0a5c3a]' : isDraw ? 'bg-[#707972]' : 'bg-[#ba1a1a]'
          }`}
        >
          <div className="absolute -right-4 -top-4 opacity-20 transform rotate-12">
            <span
              className="material-symbols-outlined text-9xl text-white"
              style={{ fontVariationSettings: 'FILL 1' }}
            >
              {isWin ? 'emoji_events' : isDraw ? 'handshake' : 'sentiment_dissatisfied'}
            </span>
          </div>
          <p className="text-xs font-bold mb-2 uppercase">
            {match.game_type.toUpperCase()} • RANKED MATCH
          </p>
          <h2 className="text-4xl md:text-6xl font-bold text-white uppercase italic tracking-tighter">
            {isWin ? 'VICTORY' : isDraw ? 'DRAW' : 'DEFEAT'}
          </h2>
        </section>

        {/* Player Matchup */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
          {/* Score Indicator */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 hidden md:flex">
            <div className="bg-[#191d19] text-[#f7faf5] px-4 py-2 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-xl md:text-2xl font-mono font-bold">{match.score}</span>
            </div>
          </div>

          {/* Player 1 Card */}
          <div
            className={`border-4 border-[#191d19] p-8 flex flex-col items-center gap-4 transition-all ${
              isWin
                ? 'bg-[#ffddb4] shadow-[0_0_20px_rgba(245,166,35,0.4),4px_4px_0px_0px_rgba(0,0,0,1)]'
                : 'bg-[#e6e9e4] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
            }`}
          >
            <div className="relative">
              <div className="w-24 h-24 md:w-32 md:h-32 border-4 border-[#191d19] bg-[#ecefe9] flex items-center justify-center text-4xl font-bold">
                {match.player_1_university}
              </div>
              {isWin && (
                <div className="absolute -bottom-2 -right-2 bg-[#feae2c] border-2 border-[#191d19] p-2">
                  <span className="material-symbols-outlined text-[#6b4500] text-sm" style={{ fontVariationSettings: 'FILL 1' }}>
                    workspace_premium
                  </span>
                </div>
              )}
            </div>
            <div className="text-center">
              <h3 className="text-xl md:text-2xl font-bold text-[#191d19]">{match.player_1_name}</h3>
              <div className="flex items-center justify-center gap-2 mt-2">
                <div className="w-6 h-6 bg-[#004328] text-white flex items-center justify-center text-[10px] font-bold border border-[#191d19]">
                  {match.player_1_university}
                </div>
                <span className="text-xs font-bold opacity-70">{match.player_1_university}</span>
              </div>
            </div>
            <div className="mt-4 px-4 py-2 bg-[#0a5c3a] border-2 border-[#191d19]">
              <span className="text-xs font-bold text-[#89d2a7]">
                {ratingChange > 0 ? '+' : ''}
                {ratingChange} ELO
              </span>
            </div>
          </div>

          {/* Player 2 Card */}
          <div
            className={`border-4 border-[#191d19] p-8 flex flex-col items-center gap-4 transition-all ${
              !isWin && !isDraw
                ? 'bg-[#ffddb4] shadow-[0_0_20px_rgba(245,166,35,0.4),4px_4px_0px_0px_rgba(0,0,0,1)]'
                : 'bg-[#e6e9e4] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
            }`}
          >
            <div className="relative">
              <div className="w-24 h-24 md:w-32 md:h-32 border-4 border-[#191d19] bg-[#ecefe9] flex items-center justify-center text-4xl font-bold grayscale opacity-80">
                {match.player_2_university}
              </div>
              {!isWin && !isDraw && (
                <div className="absolute -bottom-2 -right-2 bg-[#feae2c] border-2 border-[#191d19] p-2">
                  <span className="material-symbols-outlined text-[#6b4500] text-sm" style={{ fontVariationSettings: 'FILL 1' }}>
                    workspace_premium
                  </span>
                </div>
              )}
            </div>
            <div className="text-center">
              <h3 className="text-xl md:text-2xl font-bold text-[#191d19]">{match.player_2_name}</h3>
              <div className="flex items-center justify-center gap-2 mt-2">
                <div className="w-6 h-6 bg-[#004328] text-white flex items-center justify-center text-[10px] font-bold border border-[#191d19]">
                  {match.player_2_university}
                </div>
                <span className="text-xs font-bold opacity-70">{match.player_2_university}</span>
              </div>
            </div>
            <div className="mt-4 px-4 py-2 bg-[#ffdad6] border-2 border-[#191d19]">
              <span className="text-xs font-bold text-[#93000a]">
                {match.player_2_rating_after - match.player_2_rating_before > 0 ? '+' : ''}
                {match.player_2_rating_after - match.player_2_rating_before} ELO
              </span>
            </div>
          </div>
        </section>

        {/* Stats Breakdown */}
        {match.accuracy !== undefined && (
          <section className="space-y-4">
            <h4 className="text-xs font-bold px-2 uppercase">TECHNICAL DATA</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#f7faf5] border-2 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-[10px] font-bold opacity-60 uppercase">Accuracy</p>
                <p className="text-xl font-mono font-bold text-[#004328]">{match.accuracy.toFixed(1)}%</p>
              </div>
              <div className="bg-[#f7faf5] border-2 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-[10px] font-bold opacity-60 uppercase">Blunders</p>
                <p className="text-xl font-mono font-bold text-[#ba1a1a]">{match.blunders}</p>
              </div>
              <div className="bg-[#f7faf5] border-2 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-[10px] font-bold opacity-60 uppercase">Time Spent</p>
                <p className="text-xl font-mono font-bold text-[#191d19]">{match.duration}</p>
              </div>
              <div className="bg-[#f7faf5] border-2 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-[10px] font-bold opacity-60 uppercase">Move Avg</p>
                <p className="text-xl font-mono font-bold text-[#191d19]">{match.move_avg}</p>
              </div>
            </div>
          </section>
        )}

        {/* Victory Spoils */}
        <section className="bg-[#191d19] p-6 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-[#f7faf5] uppercase">Victory Spoils</h4>
            <div className="flex gap-6 mt-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#feae2c]" style={{ fontVariationSettings: 'FILL 1' }}>
                  bolt
                </span>
                <span className="text-xl font-mono font-bold text-[#f7faf5]">+{match.xp_gained} XP</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#feae2c]" style={{ fontVariationSettings: 'FILL 1' }}>
                  monetization_on
                </span>
                <span className="text-xl font-mono font-bold text-[#f7faf5]">+{match.ap_gained} AP</span>
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <span className="material-symbols-outlined text-5xl text-[#feae2c] opacity-30" style={{ fontVariationSettings: 'FILL 1' }}>
              military_tech
            </span>
          </div>
        </section>

        {/* Actions */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 pb-8">
          <button className="bg-[#feae2c] text-[#6b4500] text-xl font-bold py-6 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase tracking-tight">
            Play Again
          </button>
          <button className="bg-[#f7faf5] text-[#191d19] text-xl font-bold py-6 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase tracking-tight">
            Share Results
          </button>
        </section>
      </main>
    </div>
  );
}
