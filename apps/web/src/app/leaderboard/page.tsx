'use client';

import { useState } from 'react';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

type TabType = 'global' | 'national' | 'my_university';
type GameType = 'all' | 'chess' | 'whot' | 'ludo' | 'cod' | 'free_fire' | 'fifa';

interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  university: {
    id: string;
    name: string;
    short_name: string;
  } | null;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
  trend: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'legend';
}

interface UniversityEntry {
  rank: number;
  university_id: string;
  name: string;
  short_name: string;
  state: string;
  total_points: number;
  active_players: number;
  top_player: {
    username: string;
    rating: number;
  } | null;
  trend: number;
}

interface User {
  id: string;
  username: string;
  university: {
    id: string;
    name: string;
    short_name: string;
  } | null;
}

const TIER_COLORS = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#F5A623',
  platinum: '#E5E4E2',
  diamond: '#B9F2FF',
  legend: '#FFD700',
};

const GAMES = [
  { value: 'all', label: 'All' },
  { value: 'chess', label: 'Chess' },
  { value: 'whot', label: 'Whot!' },
  { value: 'ludo', label: 'Ludo' },
  { value: 'cod', label: 'CoD' },
  { value: 'free_fire', label: 'Free Fire' },
  { value: 'fifa', label: 'Fifa' },
];

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<TabType>('national');
  const [selectedGame, setSelectedGame] = useState<GameType>('all');

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => get<User>('/api/v1/auth/me'),
  });

  const { data: globalLeaderboard, fetchNextPage: fetchGlobalNext, hasNextPage: hasGlobalNext } = useInfiniteQuery({
    queryKey: ['leaderboard', 'global', selectedGame],
    queryFn: ({ pageParam = 0 }) =>
      get<{ data: LeaderboardEntry[]; cursor: number | null }>(
        `/api/v1/leaderboards/global?game=${selectedGame}&limit=20&cursor=${pageParam}`,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.cursor,
    enabled: activeTab === 'global',
  });

  const { data: universityLeaderboard } = useQuery({
    queryKey: ['leaderboard', 'universities'],
    queryFn: () => get<UniversityEntry[]>('/api/v1/leaderboards/universities'),
    enabled: activeTab === 'national',
  });

  const { data: myUniversityLeaderboard } = useQuery({
    queryKey: ['leaderboard', 'university', user?.university?.id],
    queryFn: () =>
      get<LeaderboardEntry[]>(`/api/v1/leaderboards/university/${user?.university?.id}?game=${selectedGame}`),
    enabled: activeTab === 'my_university' && !!user?.university?.id,
  });

  const globalEntries = globalLeaderboard?.pages.flatMap((page) => page.data) || [];
  const universityEntries = universityLeaderboard || [];
  const myUniversityEntries = myUniversityLeaderboard || [];

  const renderGlobalLeaderboard = () => (
    <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-none overflow-hidden">
      <div className="grid grid-cols-12 bg-[#191d19] text-white py-3 px-4 text-xs font-bold uppercase tracking-widest">
        <div className="col-span-2 text-center">Rank</div>
        <div className="col-span-5">Player</div>
        <div className="col-span-2 text-center">Tier</div>
        <div className="col-span-1 text-center">W/L</div>
        <div className="col-span-2 text-right">Rating</div>
      </div>
      <div className="divide-y-2 divide-[#191d19]">
        {globalEntries.map((entry, index) => {
          const isTop3 = index < 3;
          const podiumColor = index === 0 ? '#F5A623' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : undefined;
          const bgColor = isTop3 ? 'bg-[#f7faf5]' : index % 2 === 0 ? 'bg-[#f1f4ef]' : 'bg-[#e0e3de]';
          
          return (
            <div
              key={entry.user_id}
              className={`grid grid-cols-12 items-center py-3 px-4 ${bgColor} hover:bg-[#8dd6ab] transition-colors`}
            >
              <div className="col-span-2 flex flex-col items-center">
                <span className="text-xl font-mono font-bold" style={{ color: podiumColor || '#191d19' }}>
                  #{entry.rank}
                </span>
                {isTop3 && <div className="w-8 h-1 mt-1" style={{ backgroundColor: podiumColor }} />}
              </div>
              <div className="col-span-5 flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full border-2 overflow-hidden bg-[#d8dbd6] flex items-center justify-center text-xs font-bold"
                  style={{ borderColor: TIER_COLORS[entry.tier] }}
                >
                  {entry.avatar_url ? (
                    <img src={entry.avatar_url} alt={entry.username} className="w-full h-full object-cover" />
                  ) : (
                    entry.username.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div>
                  <p className="font-bold text-sm">{entry.display_name || entry.username}</p>
                  <p className="text-xs text-[#404942]">{entry.university?.short_name || 'N/A'}</p>
                </div>
              </div>
              <div className="col-span-2 text-center">
                <span
                  className="text-xs font-bold px-2 py-1 rounded-full uppercase"
                  style={{ backgroundColor: TIER_COLORS[entry.tier], color: '#191d19' }}
                >
                  {entry.tier}
                </span>
              </div>
              <div className="col-span-1 text-center font-mono text-sm">
                {entry.wins}/{entry.losses}
              </div>
              <div className="col-span-2 flex flex-col items-end">
                <span className="text-lg font-mono font-bold">{entry.rating}</span>
                <div className={`flex items-center gap-1 text-xs ${entry.trend >= 0 ? 'text-[#004328]' : 'text-[#ba1a1a]'}`}>
                  <span className="material-symbols-outlined text-sm">
                    {entry.trend > 0 ? 'trending_up' : entry.trend < 0 ? 'trending_down' : 'horizontal_rule'}
                  </span>
                  <span className="font-mono">{entry.trend > 0 ? '+' : ''}{entry.trend}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {hasGlobalNext && (
        <button
          onClick={() => fetchGlobalNext()}
          className="w-full py-3 text-sm font-bold uppercase tracking-widest bg-[#feae2c] text-[#291800] border-2 border-[#191d19] hover:bg-[#ffb955] transition-colors"
        >
          Load More
        </button>
      )}
    </div>
  );

  const renderUniversityLeaderboard = () => (
    <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-none overflow-hidden">
      <div className="grid grid-cols-12 bg-[#191d19] text-white py-3 px-4 text-xs font-bold uppercase tracking-widest">
        <div className="col-span-2 text-center">Rank</div>
        <div className="col-span-6">University</div>
        <div className="col-span-4 text-right">Points / Trend</div>
      </div>
      <div className="divide-y-2 divide-[#191d19]">
        {universityEntries.map((entry, index) => {
          const isTop3 = index < 3;
          const podiumColor = index === 0 ? '#F5A623' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : undefined;
          const bgColor = isTop3 ? 'bg-[#f7faf5]' : index % 2 === 0 ? 'bg-[#f1f4ef]' : 'bg-[#e0e3de]';
          
          return (
            <div
              key={entry.university_id}
              className={`grid grid-cols-12 items-center py-4 px-4 ${bgColor} hover:bg-[#8dd6ab] transition-colors`}
            >
              <div className="col-span-2 flex flex-col items-center">
                <span className="text-xl font-mono font-bold" style={{ color: podiumColor || '#191d19' }}>
                  #{entry.rank}
                </span>
                {isTop3 && <div className="w-8 h-1 mt-1" style={{ backgroundColor: podiumColor }} />}
              </div>
              <div className="col-span-6 flex items-center gap-4">
                <div className="w-14 h-14 border-4 bg-white p-1 rounded-lg" style={{ borderColor: podiumColor || '#707972' }}>
                  <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
                    {entry.short_name}
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-none">{entry.name}</h3>
                  <p className="text-xs font-bold text-[#404942] mt-1 uppercase">{entry.state}, NG</p>
                  <p className="text-xs text-[#404942] mt-1">
                    {entry.active_players} players • Top: {entry.top_player?.username} ({entry.top_player?.rating})
                  </p>
                </div>
              </div>
              <div className="col-span-4 flex flex-col items-end">
                <span className="text-xl font-mono font-bold">{entry.total_points.toLocaleString()}</span>
                <div className={`flex items-center gap-1 ${entry.trend >= 0 ? 'text-[#004328]' : 'text-[#ba1a1a]'}`}>
                  <span className="material-symbols-outlined text-sm font-bold">
                    {entry.trend > 0 ? 'trending_up' : entry.trend < 0 ? 'trending_down' : 'horizontal_rule'}
                  </span>
                  <span className="text-xs font-bold uppercase">{entry.trend > 0 ? '+' : ''}{entry.trend}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderMyUniversityLeaderboard = () => (
    <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-none overflow-hidden">
      <div className="grid grid-cols-12 bg-[#191d19] text-white py-3 px-4 text-xs font-bold uppercase tracking-widest">
        <div className="col-span-2 text-center">Rank</div>
        <div className="col-span-5">Player</div>
        <div className="col-span-2 text-center">Tier</div>
        <div className="col-span-1 text-center">W/L</div>
        <div className="col-span-2 text-right">Rating</div>
      </div>
      <div className="divide-y-2 divide-[#191d19]">
        {myUniversityEntries.map((entry, index) => {
          const bgColor = index % 2 === 0 ? 'bg-[#f1f4ef]' : 'bg-[#e0e3de]';
          
          return (
            <div
              key={entry.user_id}
              className={`grid grid-cols-12 items-center py-3 px-4 ${bgColor} hover:bg-[#8dd6ab] transition-colors`}
            >
              <div className="col-span-2 text-center">
                <span className="text-xl font-mono font-bold">#{entry.rank}</span>
              </div>
              <div className="col-span-5 flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full border-2 overflow-hidden bg-[#d8dbd6] flex items-center justify-center text-xs font-bold"
                  style={{ borderColor: TIER_COLORS[entry.tier] }}
                >
                  {entry.avatar_url ? (
                    <img src={entry.avatar_url} alt={entry.username} className="w-full h-full object-cover" />
                  ) : (
                    entry.username.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div>
                  <p className="font-bold text-sm">{entry.display_name || entry.username}</p>
                </div>
              </div>
              <div className="col-span-2 text-center">
                <span
                  className="text-xs font-bold px-2 py-1 rounded-full uppercase"
                  style={{ backgroundColor: TIER_COLORS[entry.tier], color: '#191d19' }}
                >
                  {entry.tier}
                </span>
              </div>
              <div className="col-span-1 text-center font-mono text-sm">
                {entry.wins}/{entry.losses}
              </div>
              <div className="col-span-2 flex flex-col items-end">
                <span className="text-lg font-mono font-bold">{entry.rating}</span>
                <div className={`flex items-center gap-1 text-xs ${entry.trend >= 0 ? 'text-[#004328]' : 'text-[#ba1a1a]'}`}>
                  <span className="material-symbols-outlined text-sm">
                    {entry.trend > 0 ? 'trending_up' : entry.trend < 0 ? 'trending_down' : 'horizontal_rule'}
                  </span>
                  <span className="font-mono">{entry.trend > 0 ? '+' : ''}{entry.trend}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
      {/* TopAppBar */}
      <header className="flex justify-between items-center px-4 py-2 w-full sticky top-0 z-50 bg-[#004328] border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border-2 border-white rounded-full overflow-hidden bg-[#feae2c] flex items-center justify-center">
            <span className="text-xs font-bold text-[#004328]">CA</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tighter uppercase">CampusArena</h1>
        </div>
        <button className="material-symbols-outlined text-white text-2xl hover:bg-[#feae2c] hover:text-[#291800] transition-colors p-2">
          notifications
        </button>
      </header>

      <main className="flex-grow pb-32">
        {/* Hero Scoreboard Section */}
        <section className="px-4 md:px-10 py-4 bg-[#004328] text-white border-b-4 border-[#191d19]">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#8dd6ab]">Live Arena Rankings</span>
                <h2 className="text-2xl md:text-3xl font-bold mt-1">
                  {activeTab === 'national' ? 'National Leaderboard' : activeTab === 'global' ? 'Global Leaderboard' : 'My University'}
                </h2>
              </div>
              <div className="bg-white p-4 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-4">
                <div className="text-center">
                  <p className="text-xs font-bold uppercase text-[#404942]">Season Ends</p>
                  <p className="text-xl font-mono font-bold text-[#004328]">14:22:05</p>
                </div>
                <div className="w-px h-10 bg-[#707972]"></div>
                <div className="text-center">
                  <p className="text-xs font-bold uppercase text-[#404942]">Active Teams</p>
                  <p className="text-xl font-mono font-bold text-[#004328]">248</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Game Filter */}
        {activeTab !== 'national' && (
          <div className="sticky top-[76px] z-40 bg-[#f7faf5] border-b-2 border-[#191d19]">
            <div className="max-w-7xl mx-auto px-4 md:px-10 py-3">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {GAMES.map((game) => (
                  <button
                    key={game.value}
                    onClick={() => setSelectedGame(game.value as GameType)}
                    className={`px-4 py-2 text-xs font-bold uppercase border-2 border-[#191d19] transition-all whitespace-nowrap ${
                      selectedGame === game.value
                        ? 'bg-[#feae2c] text-[#291800] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-0.5'
                        : 'bg-[#e0e3de] text-[#191d19] hover:bg-[#d8dbd6]'
                    }`}
                  >
                    {game.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Segmented Control Tabs */}
        <div className={`sticky ${activeTab !== 'national' ? 'top-[120px]' : 'top-[76px]'} z-40 bg-[#f7faf5] border-b-2 border-[#191d19]`}>
          <div className="max-w-7xl mx-auto px-4 md:px-10 py-3">
            <div className="flex bg-[#e0e3de] border-2 border-[#191d19] p-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <button
                onClick={() => setActiveTab('global')}
                className={`flex-1 py-3 text-xs font-bold uppercase transition-all ${
                  activeTab === 'global'
                    ? 'bg-[#feae2c] text-[#291800] border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-0.5'
                    : 'hover:bg-[#d8dbd6]'
                }`}
              >
                Global
              </button>
              <button
                onClick={() => setActiveTab('national')}
                className={`flex-1 py-3 text-xs font-bold uppercase transition-all ${
                  activeTab === 'national'
                    ? 'bg-[#feae2c] text-[#291800] border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-0.5'
                    : 'hover:bg-[#d8dbd6]'
                }`}
              >
                National (Universities)
              </button>
              <button
                onClick={() => setActiveTab('my_university')}
                className={`flex-1 py-3 text-xs font-bold uppercase transition-all ${
                  activeTab === 'my_university'
                    ? 'bg-[#feae2c] text-[#291800] border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-0.5'
                    : 'hover:bg-[#d8dbd6]'
                }`}
              >
                My Uni
              </button>
            </div>
          </div>
        </div>

        {/* Leaderboard Content */}
        <div className="max-w-7xl mx-auto px-4 md:px-10 mt-4">
          {activeTab === 'global' && renderGlobalLeaderboard()}
          {activeTab === 'national' && renderUniversityLeaderboard()}
          {activeTab === 'my_university' && renderMyUniversityLeaderboard()}

          {/* Information Card */}
          {activeTab === 'national' && (
            <div className="mt-6 p-4 bg-[#feae2c] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-start gap-4">
                <span className="material-symbols-outlined text-4xl text-[#6b4500]">info</span>
                <div>
                  <h4 className="text-lg font-bold text-[#6b4500] leading-tight uppercase">Ranking Calculation</h4>
                  <p className="text-sm mt-2 text-[#6b4500]">
                    National university points are aggregated based on the top 100 players from each institution. Win rates in inter-collegiate tournaments carry a 2.5x multiplier.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* My Rank Sticky Footer */}
      <div className="fixed bottom-20 left-0 w-full z-50 px-4 pointer-events-none">
        <div className="max-w-7xl mx-auto pointer-events-auto">
          <div className="bg-[#191d19] text-white border-4 border-[#004328] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 border-2 border-[#feae2c] rounded-full overflow-hidden bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
                  {user?.username?.slice(0, 2).toUpperCase() || 'ME'}
                </div>
                <span className="absolute -bottom-1 -right-1 bg-[#feae2c] text-[#291800] text-[10px] font-bold px-1 rounded border border-[#191d19]">
                  PRO
                </span>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-[#8dd6ab]">My Position</p>
                <h4 className="text-lg font-bold leading-none">{user?.university?.name || 'University'}</h4>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase text-[#8dd6ab]">Rank</p>
              <p className="text-xl font-mono font-bold text-[#feae2c]">
                #12 <span className="text-xs text-white ml-1 opacity-60">/ 840</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 px-2 bg-[#e0e3de] border-t-4 border-[#191d19]">
        <button className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-all duration-150">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold uppercase">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-all duration-150">
          <span className="material-symbols-outlined">sports_esports</span>
          <span className="text-[10px] font-bold uppercase">Games</span>
        </button>
        <button className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] rounded-full px-4 py-1 border-2 border-[#191d19] active:scale-90 transition-all duration-150">
          <span className="material-symbols-outlined">leaderboard</span>
          <span className="text-[10px] font-bold uppercase">Ranking</span>
        </button>
        <button className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-all duration-150">
          <span className="material-symbols-outlined">emoji_events</span>
          <span className="text-[10px] font-bold uppercase">Events</span>
        </button>
        <button className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-all duration-150">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold uppercase">Profile</span>
        </button>
      </nav>
    </div>
  );
}
