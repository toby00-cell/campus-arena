'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface University {
  id: string;
  name: string;
  short_name: string;
  abbreviation: string;
  banner_color: string;
  accent_color: string;
  national_rank: number;
  active_players: number;
  total_matches: number;
  is_verified: boolean;
}

interface Player {
  id: string;
  username: string;
  avatar_url: string | null;
  tier: string;
  rating: number;
  department: string | null;
  university: {
    short_name: string;
  };
}

interface Tournament {
  id: string;
  name: string;
  game: string;
  status: 'open' | 'ongoing' | 'completed';
  participants_count: number;
  start_date: string;
}

interface Match {
  id: string;
  opponent_name: string;
  opponent_university: string;
  result: 'win' | 'loss' | 'draw';
  game: string;
  rating_change: number;
  date: string;
}

interface UniversityResponse {
  university: University;
  top_players: Player[];
  active_tournaments: Tournament[];
  recent_matches: Match[];
}

export default function UniversityPage({ params }: { params: { id: string } }) {
  const { data: universityData, isLoading } = useQuery({
    queryKey: ['university', params.id],
    queryFn: () => get<UniversityResponse>(`/api/v1/universities/${params.id}`),
  });

  const mockData: UniversityResponse = {
    university: {
      id: params.id,
      name: 'University of Lagos',
      short_name: 'UNILAG',
      abbreviation: 'UNILAG',
      banner_color: '#004328',
      accent_color: '#feae2c',
      national_rank: 1,
      active_players: 1240,
      total_matches: 8540,
      is_verified: true,
    },
    top_players: [
      {
        id: '1',
        username: 'GodOfWar',
        avatar_url: null,
        tier: 'legend',
        rating: 2840,
        department: 'Computer Science',
        university: { short_name: 'UNILAG' },
      },
      {
        id: '2',
        username: 'AxeQueen',
        avatar_url: null,
        tier: 'gold',
        rating: 2610,
        department: 'Law Faculty',
        university: { short_name: 'UNILAG' },
      },
      {
        id: '3',
        username: 'ZenthOS',
        avatar_url: null,
        tier: 'silver',
        rating: 2450,
        department: 'Engineering',
        university: { short_name: 'UNILAG' },
      },
    ],
    active_tournaments: [
      {
        id: '1',
        name: 'Inter-Faculty Chess Championship',
        game: 'Chess',
        status: 'open',
        participants_count: 45,
        start_date: '2024-06-15',
      },
      {
        id: '2',
        name: 'FIFA 24 Campus Cup',
        game: 'FIFA',
        status: 'ongoing',
        participants_count: 32,
        start_date: '2024-06-10',
      },
    ],
    recent_matches: [
      {
        id: '1',
        opponent_name: 'UNILAG Marines',
        opponent_university: 'UNILAG',
        result: 'win',
        game: 'Chess',
        rating_change: 15,
        date: '2h ago',
      },
      {
        id: '2',
        opponent_name: 'UI Spartans',
        opponent_university: 'UI',
        result: 'loss',
        game: 'Chess',
        rating_change: -12,
        date: '5h ago',
      },
    ],
  };

  const data = universityData || mockData;

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'legend':
        return '#9333EA';
      case 'gold':
        return '#F5A623';
      case 'silver':
        return '#C0C0C0';
      case 'bronze':
        return '#CD7F32';
      default:
        return '#707972';
    }
  };

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'legend':
        return 'LEGEND';
      case 'gold':
        return 'GOLD';
      case 'silver':
        return 'SILVER';
      case 'bronze':
        return 'BRONZE';
      default:
        return 'UNRANKED';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f7faf5] flex items-center justify-center">
        <div className="text-xl font-bold">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-20">
      {/* Hero Banner */}
      <section
        className="relative h-64 md:h-80 flex flex-col justify-end p-6 md:p-8"
        style={{ backgroundColor: data.university.banner_color }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
        <div className="relative z-10 space-y-2">
          {data.university.is_verified && (
            <div className="flex items-center gap-2">
              <span className="bg-[#feae2c] text-[#291800] text-xs font-bold px-2 py-1 rounded-sm border-2 border-[#191d19] flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: 'FILL 1' }}>
                  verified
                </span>
                Verified Institution
              </span>
            </div>
          )}
          <h1 className="text-3xl md:text-4xl text-white uppercase tracking-tight">{data.university.name}</h1>
          <p className="text-2xl text-[#8dd6ab] font-mono">{data.university.abbreviation}</p>
        </div>
        <button className="absolute top-6 right-6 bg-[#feae2c] text-[#6b4500] border-2 border-[#191d19] px-4 py-2 text-xs font-bold uppercase shadow-[2px_2px_0px_0px_rgba(25,29,25,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
          Join This University
        </button>
      </section>

      <main className="max-w-7xl mx-auto px-4 md:px-10 py-6 space-y-6">
        {/* Stats Bar */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] flex flex-col items-center justify-center text-center space-y-1 border-b-[8px] border-[#feae2c]">
            <span className="text-xs font-bold text-[#404942] uppercase">National Rank</span>
            <span className="text-3xl font-mono text-[#004328]">#{data.university.national_rank}</span>
          </div>
          <div className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] flex flex-col items-center justify-center text-center space-y-1 border-b-[8px] border-[#004328]">
            <span className="text-xs font-bold text-[#404942] uppercase">Active Players</span>
            <span className="text-3xl font-mono text-[#feae2c]">{data.university.active_players.toLocaleString()}</span>
          </div>
          <div className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] flex flex-col items-center justify-center text-center space-y-1 border-b-[8px] border-[#191d19]">
            <span className="text-xs font-bold text-[#404942] uppercase">Total Matches</span>
            <span className="text-3xl font-mono text-[#004328]">{data.university.total_matches.toLocaleString()}</span>
          </div>
        </section>

        {/* Top 10 Players Table */}
        <section className="bg-white border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)]">
          <div className="flex justify-between items-center p-4 border-b-4 border-[#191d19]">
            <h2 className="text-xl font-bold uppercase">Top 10 Players</h2>
            <a href="#" className="text-xs font-bold text-[#feae2c] underline">View Full Leaderboard</a>
          </div>
          <div className="divide-y-2 divide-[#bfc9c0]">
            {data.top_players.map((player, index) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-4 hover:bg-[#f1f4ef] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 text-lg font-mono font-bold text-[#404942]">{index + 1}</div>
                  <div className="relative">
                    <div
                      className="w-12 h-12 rounded-full border-4 overflow-hidden bg-[#d8dbd6] flex items-center justify-center"
                      style={{ borderColor: getTierColor(player.tier) }}
                    >
                      <span className="text-sm font-bold">{player.username.slice(0, 2).toUpperCase()}</span>
                    </div>
                    <div
                      className="absolute -bottom-1 -right-1 text-white text-[8px] font-bold px-1 rounded"
                      style={{ backgroundColor: getTierColor(player.tier) }}
                    >
                      {player.university.short_name}
                    </div>
                  </div>
                  <div>
                    <p className="font-bold">{player.username}</p>
                    <p className="text-xs text-[#404942]">{player.department}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-mono text-[#004328]">{player.rating.toLocaleString()}</p>
                  <p className="text-xs font-bold" style={{ color: getTierColor(player.tier) }}>
                    {getTierBadge(player.tier)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Active Tournaments */}
        <section className="bg-[#e0e3de] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)]">
          <div className="flex items-center gap-2 p-4 border-b-4 border-[#191d19]">
            <span className="material-symbols-outlined text-[#feae2c]">emoji_events</span>
            <h2 className="text-xl font-bold uppercase">Active Tournaments</h2>
          </div>
          <div className="p-4 space-y-3">
            {data.active_tournaments.map((tournament) => (
              <div
                key={tournament.id}
                className="bg-white border-2 border-[#191d19] p-4 shadow-[2px_2px_0px_0px_rgba(25,29,25,1)] hover:translate-x-1 transition-transform"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold">{tournament.name}</h3>
                    <p className="text-sm text-[#404942]">{tournament.game}</p>
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-sm ${
                      tournament.status === 'open'
                        ? 'bg-[#004328] text-white'
                        : tournament.status === 'ongoing'
                        ? 'bg-[#feae2c] text-[#291800]'
                        : 'bg-[#707972] text-white'
                    }`}
                  >
                    {tournament.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#404942]">{tournament.participants_count} Participants</span>
                  <span className="font-mono">{tournament.start_date}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Matches Feed */}
        <section className="bg-[#e0e3de] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)]">
          <div className="flex items-center gap-2 p-4 border-b-4 border-[#191d19]">
            <span className="material-symbols-outlined text-[#004328]">history</span>
            <h2 className="text-xl font-bold uppercase">Recent Matches</h2>
          </div>
          <div className="p-4 space-y-3">
            {data.recent_matches.map((match) => (
              <div
                key={match.id}
                className="bg-white border-2 border-[#191d19] p-4 shadow-[2px_2px_0px_0px_rgba(25,29,25,1)] hover:translate-x-1 transition-transform"
              >
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-lg font-mono font-bold px-2 py-1 ${
                        match.result === 'win'
                          ? 'bg-[#004328] text-white'
                          : match.result === 'loss'
                          ? 'bg-[#ba1a1a] text-white'
                          : 'bg-[#707972] text-white'
                      }`}
                    >
                      {match.result.toUpperCase()}
                    </span>
                    <div>
                      <p className="font-bold">vs {match.opponent_name}</p>
                      <p className="text-xs text-[#404942]">{match.opponent_university} • {match.game}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-mono ${
                        match.rating_change > 0 ? 'text-[#004328]' : match.rating_change < 0 ? 'text-[#ba1a1a]' : 'text-[#707972]'
                      }`}
                    >
                      {match.rating_change > 0 ? '+' : ''}{match.rating_change} ELO
                    </p>
                    <p className="text-xs text-[#404942]">{match.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 px-2 bg-[#e0e3de] border-t-4 border-[#191d19]">
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328]" href="/">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328]" href="/lobby">
          <span className="material-symbols-outlined">sports_esports</span>
          <span className="text-[10px] font-bold">Games</span>
        </a>
        <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] rounded-full px-4 py-1 border-2 border-[#191d19]" href="/leaderboard">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
            leaderboard
          </span>
          <span className="text-[10px] font-bold">Ranking</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328]" href="#">
          <span className="material-symbols-outlined">emoji_events</span>
          <span className="text-[10px] font-bold">Events</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328]" href="/profile">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold">Profile</span>
        </a>
      </nav>
    </div>
  );
}
