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
  account_type: string;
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

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked_at: string | null;
}

const TIER_COLORS = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#F5A623',
  platinum: '#E5E4E2',
  diamond: '#B9F2FF',
  legend: '#9333EA',
};

const getTierFromRating = (rating: number): keyof typeof TIER_COLORS => {
  if (rating >= 2800) return 'legend';
  if (rating >= 2400) return 'diamond';
  if (rating >= 2000) return 'platinum';
  if (rating >= 1600) return 'gold';
  if (rating >= 1200) return 'silver';
  return 'bronze';
};

export default function ProfilePage() {
  const { data: user } = useQuery({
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

  const tier = chessRating ? getTierFromRating(chessRating.rating) : 'bronze';

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
      {/* TopAppBar */}
      <header className="flex justify-between items-center px-4 py-2 w-full sticky top-0 z-50 bg-[#004328] text-[#feae2c] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-b-4 border-[#191d19]">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full border-2 border-[#191d19] bg-[#feae2c] flex items-center justify-center">
            <span className="text-xs font-bold text-[#004328]">{user?.university?.short_name || 'CA'}</span>
          </div>
          <span className="text-2xl font-bold text-white tracking-tighter uppercase">CampusArena</span>
        </div>
        <button className="material-symbols-outlined text-white p-1 active:translate-y-1 transition-all">
          notifications
        </button>
      </header>

      <main className="px-4 mt-5 space-y-5">
        {/* Profile Header Section */}
        <section className="border-3 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-[#ecefe9] overflow-hidden rounded-lg">
          <div className="bg-[#004328] p-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
              <span className="bg-[#feae2c] text-[#6b4500] text-xl font-bold px-2 py-1 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-sm">
                {chessRating?.rating || 1000} ELO
              </span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="relative">
                <div className="w-24 h-24 rounded-full border-[3px] p-1 bg-[#f7faf5]" style={{ borderColor: TIER_COLORS[tier] }}>
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
                    {user?.avatar_url ? (
                      <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                    ) : (
                      user?.username?.slice(0, 2).toUpperCase() || 'ME'
                    )}
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 bg-[#191d19] text-white px-1 rounded text-[10px] font-bold uppercase tracking-widest border border-[#004328]">
                  {tier}
                </div>
              </div>
              <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-bold text-white">{user?.display_name || user?.username || 'Player'}</h1>
                <p className="text-xs font-bold uppercase text-[#8dd6ab] opacity-90">
                  {user?.university?.name || 'University'} • Season 4 Pro
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 bg-[#191d19]">
            <button className="bg-[#feae2c] text-[#291800] py-2 text-xs font-bold border-r-2 border-[#e0e3de] hover:bg-[#ffb955] transition-colors uppercase">
              Edit Profile
            </button>
            <button className="bg-[#0a5c3a] text-[#89d2a7] py-2 text-xs font-bold hover:bg-[#004328] hover:text-white transition-colors uppercase">
              Share Stats
            </button>
          </div>
        </section>

        {/* Stadium Scoreboard Grid */}
        <section className="grid grid-cols-3 gap-2">
          <div className="border-3 border-[#191d19] bg-[#e6e9e4] p-2 flex flex-col items-center text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-[10px] font-bold text-[#404942] uppercase mb-1">National Rank</span>
            <span className="text-xl font-mono font-bold text-[#004328]">#142</span>
            <div className="flex items-center text-green-600 mt-1">
              <span className="material-symbols-outlined text-sm">arrow_drop_up</span>
              <span className="text-sm font-mono">14</span>
            </div>
          </div>
          <div className="border-3 border-[#191d19] bg-[#e6e9e4] p-2 flex flex-col items-center text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-[10px] font-bold text-[#404942] uppercase mb-1">Uni Rank</span>
            <span className="text-xl font-mono font-bold text-[#feae2c]">#12</span>
            <div className="flex items-center text-red-600 mt-1">
              <span className="material-symbols-outlined text-sm">arrow_drop_down</span>
              <span className="text-sm font-mono">2</span>
            </div>
          </div>
          <div className="border-3 border-[#191d19] bg-[#e6e9e4] p-2 flex flex-col items-center text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-[10px] font-bold text-[#404942] uppercase mb-1">Tourney Wins</span>
            <span className="text-xl font-mono font-bold text-[#632526]">4</span>
            <span className="material-symbols-outlined text-[#feae2c] mt-1">emoji_events</span>
          </div>
        </section>

        {/* Current Squad */}
        <section className="border-3 border-[#191d19] bg-[#0a5c3a] text-[#89d2a7] p-4 flex items-center justify-between rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center gap-2">
            <div className="w-14 h-14 bg-[#f7faf5] rounded-lg border-2 border-[#191d19] flex items-center justify-center">
              <span className="text-xs font-bold text-[#004328]">{user?.university?.short_name || 'UNI'}</span>
            </div>
            <div>
              <h3 className="text-lg font-bold leading-tight">{user?.university?.name || 'University'} Squad</h3>
              <p className="text-xs font-bold text-[#8dd6ab] opacity-80">Official Academic Squad</p>
            </div>
          </div>
          <span className="material-symbols-outlined text-[#feae2c] text-3xl">shield</span>
        </section>

        {/* Achievement Badges */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold uppercase tracking-tight">Achievements</h2>
            <button className="text-[#004328] text-xs font-bold">View All</button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            <div className="flex-shrink-0 w-28 border-3 border-[#191d19] bg-[#f7faf5] p-2 flex flex-col items-center text-center rounded-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="w-12 h-12 bg-[#feae2c] rounded-full flex items-center justify-center mb-1 border-2 border-[#191d19]">
                <span className="material-symbols-outlined text-[#6b4500]">grid_view</span>
              </div>
              <span className="text-[10px] font-bold uppercase leading-tight">Checkmate King</span>
            </div>
            <div className="flex-shrink-0 w-28 border-3 border-[#191d19] bg-[#f7faf5] p-2 flex flex-col items-center text-center rounded-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="w-12 h-12 bg-[#0a5c3a] rounded-full flex items-center justify-center mb-1 border-2 border-[#191d19]">
                <span className="material-symbols-outlined text-[#89d2a7]">playing_cards</span>
              </div>
              <span className="text-[10px] font-bold uppercase leading-tight">Whot! Master</span>
            </div>
            <div className="flex-shrink-0 w-28 border-3 border-[#191d19] bg-[#f7faf5] p-2 flex flex-col items-center text-center rounded-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="w-12 h-12 bg-[#803b3b] rounded-full flex items-center justify-center mb-1 border-2 border-[#191d19]">
                <span className="material-symbols-outlined text-[#ffaeab]">schedule</span>
              </div>
              <span className="text-[10px] font-bold uppercase leading-tight">Early Bird S4</span>
            </div>
          </div>
        </section>

        {/* Match History */}
        <section className="space-y-2">
          <h2 className="text-lg font-bold uppercase tracking-tight">Recent Matches</h2>
          <div className="border-3 border-[#191d19] divide-y-2 divide-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-[#f7faf5] overflow-hidden">
            {recentMatches?.slice(0, 5).map((match) => {
              const isWin = match.winner_id === user?.id;
              const ratingChange = isWin ? '+12' : '-8';
              
              return (
                <div key={match.id} className={`flex items-center justify-between p-2 ${isWin ? 'bg-[#0a5c3a]/10' : ''}`}>
                  <div className="flex items-center gap-2">
                    <span className={`material-symbols-outlined ${isWin ? 'text-green-600' : 'text-red-600'}`}>
                      {isWin ? 'check_circle' : 'cancel'}
                    </span>
                    <div>
                      <p className="text-base font-bold leading-none">{match.game_type} Duel</p>
                      <p className="text-[10px] text-[#404942] uppercase">
                        vs. {match.player_1_id === user?.id ? 'Player 2' : 'Player 1'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xl font-mono ${isWin ? 'text-green-600' : 'text-red-600'}`}>{ratingChange}</p>
                    <p className="text-[10px] text-[#404942]">Just now</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 px-2 bg-[#e0e3de] border-t-4 border-[#191d19]">
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="/">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold uppercase">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="#">
          <span className="material-symbols-outlined">sports_esports</span>
          <span className="text-[10px] font-bold uppercase">Games</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="/leaderboard">
          <span className="material-symbols-outlined">leaderboard</span>
          <span className="text-[10px] font-bold uppercase">Ranking</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="#">
          <span className="material-symbols-outlined">emoji_events</span>
          <span className="text-[10px] font-bold uppercase">Events</span>
        </a>
        <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] rounded-full px-4 py-1 border-2 border-[#191d19] active:scale-90 transition-transform duration-150" href="/profile">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold uppercase">Profile</span>
        </a>
      </nav>
    </div>
  );
}
