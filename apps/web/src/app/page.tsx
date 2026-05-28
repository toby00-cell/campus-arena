'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface User {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  university: {
    id: string;
    name: string;
    short_name: string;
  } | null;
}

interface GameRating {
  id: string;
  user_id: string;
  game_type: string;
  rating: number;
  rating_deviation: number;
  games_played: number;
  wins: number;
  losses: number;
  draws: number;
  peak_rating: number;
}

interface Match {
  id: string;
  game_type: string;
  player_1_id: string;
  player_2_id: string;
  result: string;
  winner_id: string | null;
  player_1_rating_before: number | null;
  player_1_rating_after: number | null;
  player_2_rating_before: number | null;
  player_2_rating_after: number | null;
  created_at: string;
}

interface Tournament {
  id: string;
  name: string;
  game_type: string;
  format: string;
  scope: string;
  max_players: number;
  status: string;
  starts_at: string | null;
  prize_description: string | null;
}

export default function Home() {
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['user'],
    queryFn: () => get<User>('/api/v1/auth/me'),
  });

  const { data: chessRating } = useQuery({
    queryKey: ['rating', 'chess'],
    queryFn: () => get<GameRating>('/api/v1/game-ratings/user/chess'),
    enabled: !!user,
  });

  const { data: recentMatches } = useQuery({
    queryKey: ['matches', 'recent'],
    queryFn: () => get<Match[]>('/api/v1/matches'),
    enabled: !!user,
  });

  const { data: tournaments } = useQuery({
    queryKey: ['tournaments'],
    queryFn: () => get<Tournament[]>('/api/v1/tournaments?status=registration_open'),
  });

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
      {/* TopAppBar */}
      <header className="bg-[#004328] flex justify-between items-center px-4 py-2 w-full sticky top-0 z-50 border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border-2 border-white rounded-full overflow-hidden flex items-center justify-center bg-white">
            {user?.university?.short_name ? (
              <span className="text-xs font-bold text-[#004328]">{user.university.short_name}</span>
            ) : (
              <span className="text-xs">CA</span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tighter uppercase">CampusArena</h1>
        </div>
        <button className="w-10 h-10 flex items-center justify-center text-white active:scale-95 transition-transform">
          <span className="material-symbols-outlined text-2xl">notifications</span>
        </button>
      </header>

      <main className="px-4 md:px-10 mt-6 space-y-6 max-w-7xl mx-auto">
        {/* Play Now Hero Card */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#004328] to-[#0a5c3a] rounded-lg border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-4 text-white">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-2">
              <span className="bg-[#feae2c] text-[#6b4500] text-xs font-bold px-2 py-1 rounded-full border-2 border-[#191d19] tracking-widest">
                READY TO CLIMB?
              </span>
              <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                PLAY NOW &<br/>DOMINATE THE HALLS
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="bg-[#feae2c] text-[#291800] border-2 border-[#191d19] px-4 py-2 text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-1">
                <span className="material-symbols-outlined">chess</span> CHESS
              </button>
              <button className="bg-[#feae2c] text-[#291800] border-2 border-[#191d19] px-4 py-2 text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-1">
                <span className="material-symbols-outlined">style</span> WHOT!
              </button>
              <button className="bg-[#feae2c] text-[#291800] border-2 border-[#191d19] px-4 py-2 text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-1">
                <span className="material-symbols-outlined">casino</span> LUDO
              </button>
            </div>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
            <span className="material-symbols-outlined text-[120px]">sports_esports</span>
          </div>
        </section>

        {/* My Stats Widget */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#f1f4ef] border-2 border-[#191d19] p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
            <p className="text-xs font-bold text-[#404942] mb-1 tracking-widest">GLOBAL ELO</p>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-[#004328] font-mono">{chessRating?.rating || 1000}</span>
              <span className="text-[#835500] text-sm font-mono flex items-center">
                <span className="material-symbols-outlined text-sm">arrow_upward</span>+12
              </span>
            </div>
            <div className="w-full h-1 bg-[#bfc9c0] mt-2 rounded-full overflow-hidden">
              <div className="w-[75%] h-full bg-[#004328]"></div>
            </div>
          </div>
          <div className="bg-[#f1f4ef] border-2 border-[#191d19] p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-xs font-bold text-[#404942] mb-1 tracking-widest">NATIONAL RANK</p>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold font-mono">#142</span>
              <span className="material-symbols-outlined text-[#835500]">workspace_premium</span>
            </div>
            <p className="text-sm text-[#404942] mt-1">Top 0.5% in Nigeria</p>
          </div>
          <div className="bg-[#f1f4ef] border-2 border-[#191d19] p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] border-r-8 border-[#feae2c]">
            <p className="text-xs font-bold text-[#6b4500] mb-1 tracking-widest">{user?.university?.short_name || 'UNI'} RANK</p>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold font-mono">#12</span>
              <span className="material-symbols-outlined text-[#004328]">school</span>
            </div>
            <p className="text-sm text-[#404942] mt-1">Akoka King Elite</p>
          </div>
        </section>

        {/* Live Tournaments */}
        <section>
          <div className="flex justify-between items-end mb-4">
            <h3 className="text-xl font-bold border-b-4 border-[#feae2c] inline-block">LIVE TOURNAMENTS</h3>
            <a className="text-xs font-bold text-[#004328] hover:underline tracking-widest" href="#">VIEW ALL</a>
          </div>
          <div className="flex overflow-x-auto pb-4 gap-4 -mx-4 px-4 snap-x">
            {tournaments?.slice(0, 2).map((tournament) => (
              <div key={tournament.id} className="min-w-[300px] md:min-w-[380px] snap-start bg-[#e0e3de] border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform">
                <div className="h-32 bg-[#feae2c] relative">
                  <div className="absolute top-2 left-2 bg-[#ba1a1a] text-white flex items-center gap-1 px-3 py-0.5 text-xs font-bold border border-[#191d19]">
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span> LIVE
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <h4 className="text-lg font-bold leading-tight">{tournament.name}</h4>
                  <div className="flex justify-between items-center text-[#404942] text-sm font-mono">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-base">group</span> {tournament.max_players} Players
                    </span>
                    <span className="text-[#835500] font-bold">₦250k PRIZE</span>
                  </div>
                  <button className="w-full bg-[#004328] text-white border-2 border-[#191d19] py-2 text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all">
                    WATCH MATCH
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Campus Feed */}
        <section>
          <h3 className="text-xl font-bold border-b-4 border-[#feae2c] inline-block mb-4 uppercase tracking-tight">CAMPUS FEED</h3>
          <div className="space-y-2">
            {recentMatches?.slice(0, 5).map((match) => (
              <div key={match.id} className="bg-white border-2 border-[#191d19] p-3 flex items-center gap-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex -space-x-4">
                  <div className="w-12 h-12 rounded-full border-2 border-[#feae2c] overflow-hidden bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
                    P1
                  </div>
                  <div className="w-12 h-12 rounded-full border-2 border-[#8dd6ab] overflow-hidden bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
                    P2
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold">
                    <span className="text-[#004328]">Player1</span> vs <span className="text-[#404942]">Player2</span>
                  </p>
                  <p className="text-xs font-mono text-[#404942]">{match.game_type.toUpperCase()} • JUST NOW</p>
                </div>
                <div className="text-right">
                  <span className="bg-[#004328] text-white px-2 py-1 text-lg font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    {match.winner_id === match.player_1_id ? 'W' : match.winner_id === match.player_2_id ? 'L' : 'D'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 px-2 bg-[#e0e3de] border-t-4 border-[#191d19]">
        <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] rounded-full px-4 py-1 border-2 border-[#191d19] active:scale-90 transition-transform duration-150" href="#">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold uppercase">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="#">
          <span className="material-symbols-outlined">sports_esports</span>
          <span className="text-[10px] font-bold uppercase">Games</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="#">
          <span className="material-symbols-outlined">leaderboard</span>
          <span className="text-[10px] font-bold uppercase">Ranking</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="#">
          <span className="material-symbols-outlined">emoji_events</span>
          <span className="text-[10px] font-bold uppercase">Events</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="#">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold uppercase">Profile</span>
        </a>
      </nav>
    </div>
  );
}
