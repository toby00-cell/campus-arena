'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface Match {
  id: string;
  game_type: string;
  player_1_id: string;
  player_2_id: string;
  player_1_name: string;
  player_2_name: string;
  player_1_university: string;
  player_2_university: string;
  player_1_avatar: string | null;
  player_2_avatar: string | null;
  player_1_score: number;
  player_2_score: number;
  winner_id: string;
  player_1_elo_change: number;
  player_2_elo_change: number;
  created_at: string;
}

interface MatchStats {
  accuracy: number;
  blunders: number;
  time_spent: string;
  move_avg: number;
}

export default function MatchResultsPage({ params }: { params: { id: string } }) {
  const { data: match } = useQuery({
    queryKey: ['match', params.id],
    queryFn: () => get<Match>(`/api/v1/matches/${params.id}`),
  });

  const { data: stats } = useQuery({
    queryKey: ['match-stats', params.id],
    queryFn: () => get<MatchStats>(`/api/v1/matches/${params.id}/stats`),
    enabled: !!match,
  });

  const mockMatch: Match = {
    id: params.id,
    game_type: 'chess',
    player_1_id: '1',
    player_2_id: '2',
    player_1_name: 'Oluwaseun.eth',
    player_2_name: 'King_Chidi',
    player_1_university: 'UNILAG',
    player_2_university: 'OAU',
    player_1_avatar: null,
    player_2_avatar: null,
    player_1_score: 1,
    player_2_score: 0,
    winner_id: '1',
    player_1_elo_change: 42,
    player_2_elo_change: -12,
    created_at: new Date().toISOString(),
  };

  const mockStats: MatchStats = {
    accuracy: 94.2,
    blunders: 0,
    time_spent: '12:44',
    move_avg: 2.4,
  };

  const currentMatch = match || mockMatch;
  const currentStats = stats || mockStats;
  const isUserWinner = currentMatch.winner_id === currentMatch.player_1_id;
  const winner = isUserWinner ? currentMatch.player_1_name : currentMatch.player_2_name;
  const winnerUniversity = isUserWinner ? currentMatch.player_1_university : currentMatch.player_2_university;
  const winnerEloChange = isUserWinner ? currentMatch.player_1_elo_change : currentMatch.player_2_elo_change;
  const loserEloChange = isUserWinner ? currentMatch.player_2_elo_change : currentMatch.player_1_elo_change;

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
      {/* TopAppBar */}
      <header className="bg-[#004328] text-white w-full top-0 sticky border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-50">
        <div className="flex items-center justify-between px-4 h-16 w-full">
          <div className="flex items-center gap-4">
            <button className="active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all">
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-xl font-extrabold tracking-tighter text-white">MATCH RESULTS</h1>
          </div>
          <button className="active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all">
            <span className="material-symbols-outlined">share</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-4">
        {/* Victory Banner */}
        <section className="bg-[#0a5c3a] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-4 text-center overflow-hidden relative">
          <div className="absolute -right-4 -top-4 opacity-20 transform rotate-12">
            <span className="material-symbols-outlined text-9xl text-[#89d2a7]" style={{ fontVariationSettings: 'FILL 1' }}>
              trophy
            </span>
          </div>
          <p className="text-xs font-bold text-[#89d2a7] mb-1 uppercase">
            {currentMatch.game_type.toUpperCase()} DUEL • RANKED MATCH
          </p>
          <h2 className="text-5xl font-bold text-[#89d2a7] uppercase italic tracking-tighter animate-[scale-105_1s_infinite]">
            VICTORY
          </h2>
        </section>

        {/* Player Matchup */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 relative">
          {/* Score Indicator */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 hidden md:flex">
            <div className="bg-[#191d19] text-[#f7faf5] px-4 py-2 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-xl font-mono">
                {currentMatch.player_1_score} - {currentMatch.player_2_score}
              </span>
            </div>
          </div>

          {/* Winner Card */}
          <div className="bg-[#ffddb4] border-4 border-[#191d19] p-4 flex flex-col items-center gap-4 transition-all shadow-[0_0_20px_rgba(245,166,35,0.4),4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="relative">
              <div className="w-32 h-32 border-4 border-[#feae2c] bg-[#d8dbd6] flex items-center justify-center">
                <span className="text-4xl font-bold text-[#191d19]">{winner.slice(0, 2).toUpperCase()}</span>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-[#feae2c] border-2 border-[#191d19] p-1">
                <span className="material-symbols-outlined text-[#291800] text-sm" style={{ fontVariationSettings: 'FILL 1' }}>
                  workspace_premium
                </span>
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-[#191d19]">{winner}</h3>
              <div className="flex items-center justify-center gap-1 mt-1">
                <div className="w-6 h-6 bg-[#d8dbd6] flex items-center justify-center text-[10px] font-bold border border-[#191d19]">
                  {winnerUniversity.slice(0, 3).toUpperCase()}
                </div>
                <span className="text-xs font-bold opacity-70">{winnerUniversity}</span>
              </div>
            </div>
            <div className="mt-4 px-4 py-1 bg-[#0a5c3a] border-2 border-[#191d19]">
              <span className="text-xs font-bold text-[#89d2a7]">
                {winnerEloChange > 0 ? '+' : ''}{winnerEloChange} ELO
              </span>
            </div>
          </div>

          {/* Loser Card */}
          <div className="bg-[#e6e9e4] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-4 flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-32 h-32 border-4 border-[#707972] bg-[#d8dbd6] flex items-center justify-center grayscale opacity-80">
                <span className="text-4xl font-bold text-[#191d19]">
                  {(isUserWinner ? currentMatch.player_2_name : currentMatch.player_1_name).slice(0, 2).toUpperCase()}
                </span>
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-[#404942]">
                {isUserWinner ? currentMatch.player_2_name : currentMatch.player_1_name}
              </h3>
              <div className="flex items-center justify-center gap-1 mt-1">
                <div className="w-6 h-6 bg-[#d8dbd6] flex items-center justify-center text-[10px] font-bold border border-[#191d19]">
                  {(isUserWinner ? currentMatch.player_2_university : currentMatch.player_1_university).slice(0, 3).toUpperCase()}
                </div>
                <span className="text-xs font-bold opacity-70">
                  {isUserWinner ? currentMatch.player_2_university : currentMatch.player_1_university}
                </span>
              </div>
            </div>
            <div className="mt-4 px-4 py-1 bg-[#ffdad6] border-2 border-[#191d19]">
              <span className="text-xs font-bold text-[#93000a]">
                {loserEloChange > 0 ? '+' : ''}{loserEloChange} ELO
              </span>
            </div>
          </div>
        </section>

        {/* Stats Breakdown */}
        <section className="space-y-2">
          <h4 className="text-xs font-bold px-1 uppercase">TECHNICAL DATA</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div className="bg-[#f7faf5] border-2 border-[#191d19] p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <p className="text-[10px] font-bold opacity-60">ACCURACY</p>
              <p className="text-xl font-mono text-[#004328]">{currentStats.accuracy}%</p>
            </div>
            <div className="bg-[#f7faf5] border-2 border-[#191d19] p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <p className="text-[10px] font-bold opacity-60">BLUNDERS</p>
              <p className="text-xl font-mono text-[#ba1a1a]">{currentStats.blunders}</p>
            </div>
            <div className="bg-[#f7faf5] border-2 border-[#191d19] p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <p className="text-[10px] font-bold opacity-60">TIME SPENT</p>
              <p className="text-xl font-mono text-[#191d19]">{currentStats.time_spent}</p>
            </div>
            <div className="bg-[#f7faf5] border-2 border-[#191d19] p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <p className="text-[10px] font-bold opacity-60">MOVE AVG</p>
              <p className="text-xl font-mono text-[#191d19]">{currentStats.move_avg}s</p>
            </div>
          </div>
        </section>

        {/* Victory Spoils */}
        <section className="bg-[#191d19] p-4 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-[#f7faf5]">VICTORY SPOILS</h4>
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[#feae2c]" style={{ fontVariationSettings: 'FILL 1' }}>
                  bolt
                </span>
                <span className="text-xl font-mono text-[#f7faf5]">+24 XP</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[#feae2c]" style={{ fontVariationSettings: 'FILL 1' }}>
                  monetization_on
                </span>
                <span className="text-xl font-mono text-[#f7faf5]">+12 AP</span>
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
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 pb-6">
          <button className="bg-[#feae2c] text-[#6b4500] text-xl font-bold py-4 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none uppercase tracking-tight">
            PLAY AGAIN
          </button>
          <button className="bg-[#f7faf5] text-[#191d19] text-xl font-bold py-4 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none uppercase tracking-tight">
            SHARE RESULTS
          </button>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 w-full z-50 bg-[#f7faf5] border-t-4 border-[#191d19]">
        <div className="flex justify-around items-center bg-[#f7faf5] py-4 px-2 w-full">
          <a className="flex flex-col items-center justify-center text-[#404942] p-2 active:scale-95 transition-transform hover:text-[#004328]" href="/">
            <span className="material-symbols-outlined">home</span>
            <span className="text-[10px] font-bold">Home</span>
          </a>
          <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] border-2 border-[#191d19] rounded-xl p-2 active:scale-95 transition-transform" href="/lobby">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
              sports_esports
            </span>
            <span className="text-[10px] font-bold">Arena</span>
          </a>
          <a className="flex flex-col items-center justify-center text-[#404942] p-2 active:scale-95 transition-transform hover:text-[#004328]" href="/leaderboard">
            <span className="material-symbols-outlined">leaderboard</span>
            <span className="text-[10px] font-bold">Leaderboard</span>
          </a>
          <a className="flex flex-col items-center justify-center text-[#404942] p-2 active:scale-95 transition-transform hover:text-[#004328]" href="#">
            <span className="material-symbols-outlined">group</span>
            <span className="text-[10px] font-bold">Social</span>
          </a>
          <a className="flex flex-col items-center justify-center text-[#404942] p-2 active:scale-95 transition-transform hover:text-[#004328]" href="/profile">
            <span className="material-symbols-outlined">person</span>
            <span className="text-[10px] font-bold">Profile</span>
          </a>
        </div>
      </nav>
    </div>
  );
}
