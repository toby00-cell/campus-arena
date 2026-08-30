'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { clearAuth } from '@/lib/auth';

interface User {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  university_id: string | null;
  student_level: string | null;
  account_type: string | null;
  bio: string | null;
  created_at: string;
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

interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  rating: number;
  university_name: string;
}

interface University {
  id: string;
  name: string;
  short_name: string;
}

// Helper function to safely get array from API response
function getArray<T>(data: any): T[] {
  if (Array.isArray(data)) return data;
  if (data?.data && Array.isArray(data.data)) return data.data;
  if (data?.players && Array.isArray(data.players)) return data.players;
  return [];
}

export default function Home() {
  const router = useRouter();

  const { data: user, isLoading: userLoading, error: userError } = useQuery({
    queryKey: ['user'],
    queryFn: () => get<User>('/api/v1/auth/me'),
    retry: false,
  });

  const { data: chessRating, isLoading: ratingLoading, error: ratingError } = useQuery({
    queryKey: ['rating', 'chess'],
    queryFn: () => get<GameRating>(`/api/v1/game-ratings/user/${user?.id}/chess`),
    enabled: !!user,
  });

  const { data: recentMatches, isLoading: matchesLoading, error: matchesError } = useQuery({
    queryKey: ['matches', 'recent'],
    queryFn: () => get<Match[]>('/api/v1/matches'),
    enabled: !!user,
  });

  const matchesArray = getArray<Match>(recentMatches);

  const { data: tournaments, isLoading: tournamentsLoading, error: tournamentsError } = useQuery({
    queryKey: ['tournaments'],
    queryFn: () => get<Tournament[]>('/api/v1/tournaments?status=registration_open'),
    enabled: !!user,
  });

  const tournamentsArray = getArray<Tournament>(tournaments);

  const { data: leaderboard, isLoading: leaderboardLoading, error: leaderboardError } = useQuery({
    queryKey: ['leaderboard', 'chess'],
    queryFn: () => get<LeaderboardEntry[]>('/api/v1/leaderboards/global?game=chess'),
    enabled: !!user,
  });

  const leaderboardArray = getArray<LeaderboardEntry>(leaderboard);

  const { data: universities, isLoading: universitiesLoading } = useQuery({
    queryKey: ['universities'],
    queryFn: () => get<University[]>('/api/v1/universities'),
  });

  const universitiesArray = getArray<University>(universities);

  // Handle 401 error - redirect to login
  if (userError && (userError as any).message?.includes('401')) {
    clearAuth();
    return null;
  }

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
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
              <button onClick={() => router.push('/game/chess/find')} className="bg-[#feae2c] text-[#291800] border-2 border-[#191d19] px-4 py-2 text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-1">
                <span className="material-symbols-outlined">chess</span> CHESS
              </button>
              <button onClick={() => router.push('/game/whot/find')} className="bg-[#feae2c] text-[#291800] border-2 border-[#191d19] px-4 py-2 text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-1">
                <span className="material-symbols-outlined">style</span> WHOT!
              </button>
              <button onClick={() => router.push('/game/ludo/find')} className="bg-[#feae2c] text-[#291800] border-2 border-[#191d19] px-4 py-2 text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-1">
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
            {ratingLoading ? (
              <div className="animate-pulse bg-[#bfc9c0] h-6 rounded"></div>
            ) : ratingError ? (
              <div className="text-sm text-[#ba1a1a]">Error loading rating</div>
            ) : (
              <>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-[#004328] font-mono">{chessRating?.rating || '--'}</span>
                </div>
                <div className="w-full h-1 bg-[#bfc9c0] mt-2 rounded-full overflow-hidden">
                  <div className="w-[75%] h-full bg-[#004328]"></div>
                </div>
              </>
            )}
          </div>
          <div className="bg-[#f1f4ef] border-2 border-[#191d19] p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-xs font-bold text-[#404942] mb-1 tracking-widest">NATIONAL RANK</p>
            {leaderboardLoading ? (
              <div className="animate-pulse bg-[#bfc9c0] h-6 rounded"></div>
            ) : leaderboardError ? (
              <div className="text-sm text-[#ba1a1a]">Error loading rank</div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold font-mono">
                    #{leaderboardArray.find((e) => e.user_id === user?.id)?.rank || '--'}
                  </span>
                  <span className="material-symbols-outlined text-[#835500]">workspace_premium</span>
                </div>
                <p className="text-sm text-[#404942] mt-1">
                  {leaderboardArray.find((e) => e.user_id === user?.id)
                    ? `Top ${((leaderboardArray.find((e) => e.user_id === user?.id)!.rank / leaderboardArray.length) * 100).toFixed(1)}% in Nigeria`
                    : 'Rank not available'}
                </p>
              </>
            )}
          </div>
          <div className="bg-[#f1f4ef] border-2 border-[#191d19] p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] border-r-8 border-[#feae2c]">
            <p className="text-xs font-bold text-[#6b4500] mb-1 tracking-widest">
              {universitiesLoading ? '...' : universitiesArray.find(u => u.id === user?.university_id)?.short_name || 'UNI'} RANK
            </p>
            {leaderboardLoading ? (
              <div className="animate-pulse bg-[#bfc9c0] h-6 rounded"></div>
            ) : leaderboardError ? (
              <div className="text-sm text-[#ba1a1a]">Error loading rank</div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold font-mono">
                    #{leaderboardArray.length > 0 ? leaderboardArray.filter((e) => e.university_name === universitiesArray.find(u => u.id === user?.university_id)?.name).findIndex((e) => e.user_id === user?.id) + 1 : '--'}
                  </span>
                  <span className="material-symbols-outlined text-[#004328]">school</span>
                </div>
                <p className="text-sm text-[#404942] mt-1">
                  {universitiesLoading ? 'Loading...' : universitiesArray.find(u => u.id === user?.university_id)?.name || 'University'}
                </p>
              </>
            )}
          </div>
        </section>

        {/* Live Tournaments */}
        <section>
          <div className="flex justify-between items-end mb-4">
            <h3 className="text-xl font-bold border-b-4 border-[#feae2c] inline-block">LIVE TOURNAMENTS</h3>
            <a className="text-xs font-bold text-[#004328] hover:underline tracking-widest" href="#">VIEW ALL</a>
          </div>
          <div className="flex overflow-x-auto pb-4 gap-4 -mx-4 px-4 snap-x">
            {tournamentsLoading ? (
              <div className="min-w-[300px] md:min-w-[380px] h-64 bg-[#e0e3de] border-2 border-[#191d19] animate-pulse"></div>
            ) : tournamentsError ? (
              <div className="text-sm text-[#ba1a1a]">Error loading tournaments</div>
            ) : tournaments && tournaments.length > 0 ? (
              tournaments.slice(0, 2).map((tournament) => (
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
              ))
            ) : (
              <div className="text-sm text-[#404942]">No tournaments available</div>
            )}
          </div>
        </section>

        {/* Campus Feed */}
        <section>
          <h3 className="text-xl font-bold border-b-4 border-[#feae2c] inline-block mb-4 uppercase tracking-tight">CAMPUS FEED</h3>
          <div className="space-y-2">
            {matchesLoading ? (
              <>
                <div className="bg-white border-2 border-[#191d19] p-3 h-16 animate-pulse"></div>
                <div className="bg-white border-2 border-[#191d19] p-3 h-16 animate-pulse"></div>
                <div className="bg-white border-2 border-[#191d19] p-3 h-16 animate-pulse"></div>
              </>
            ) : matchesError ? (
              <div className="text-sm text-[#ba1a1a]">Error loading matches</div>
            ) : matchesArray.length > 0 ? (
              matchesArray.slice(0, 5).map((match) => (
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
              ))
            ) : (
              <div className="text-sm text-[#404942]">No recent matches</div>
            )}
          </div>
        </section>
      </main>

    </div>
  );
}
