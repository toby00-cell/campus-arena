'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface GameRating {
  game: string;
  rating: number;
  peak_rating: number;
  games_played: number;
  wins: number;
  losses: number;
  draws: number;
}

interface Match {
  id: string;
  opponent_username: string;
  opponent_university: string;
  result: 'win' | 'loss' | 'draw';
  game: string;
  rating_change: number;
  date: string;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned_at: string;
}

interface UserProfile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  tier: string;
  university: {
    id: string;
    name: string;
    short_name: string;
  } | null;
  student_level: string | null;
  is_online: boolean;
  is_own_profile: boolean;
  stats: {
    games_played: number;
    wins: number;
    losses: number;
    draws: number;
    win_rate: number;
    peak_rating: number;
  };
  game_ratings: GameRating[];
  recent_matches: Match[];
  achievements: Achievement[];
}

export default function ProfilePage({ params }: { params: { username: string } }) {
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', params.username],
    queryFn: () => get<UserProfile>(`/api/v1/users/${params.username}`),
  });

  const mockProfile: UserProfile = {
    id: '1',
    username: 'Oluwaseun.eth',
    display_name: 'Oluwaseun',
    avatar_url: null,
    bio: 'Chess enthusiast and competitive gamer. Representing UNILAG in the national collegiate esports scene.',
    tier: 'gold',
    university: {
      id: '1',
      name: 'University of Lagos',
      short_name: 'UNILAG',
    },
    student_level: 'Year 3',
    is_online: true,
    is_own_profile: false,
    stats: {
      games_played: 245,
      wins: 156,
      losses: 78,
      draws: 11,
      win_rate: 63.7,
      peak_rating: 2610,
    },
    game_ratings: [
      {
        game: 'Chess',
        rating: 2610,
        peak_rating: 2650,
        games_played: 180,
        wins: 120,
        losses: 55,
        draws: 5,
      },
      {
        game: 'Whot!',
        rating: 1850,
        peak_rating: 1920,
        games_played: 45,
        wins: 28,
        losses: 15,
        draws: 2,
      },
      {
        game: 'Ludo',
        rating: 1720,
        peak_rating: 1780,
        games_played: 20,
        wins: 8,
        losses: 8,
        draws: 4,
      },
    ],
    recent_matches: [
      {
        id: '1',
        opponent_username: 'King_Chidi',
        opponent_university: 'OAU',
        result: 'win',
        game: 'Chess',
        rating_change: 15,
        date: '2h ago',
      },
      {
        id: '2',
        opponent_username: 'AxeQueen',
        opponent_university: 'UNILAG',
        result: 'loss',
        game: 'Chess',
        rating_change: -12,
        date: '5h ago',
      },
      {
        id: '3',
        opponent_username: 'ZenthOS',
        opponent_university: 'UNILAG',
        result: 'win',
        game: 'Whot!',
        rating_change: 8,
        date: '1d ago',
      },
    ],
    achievements: [
      {
        id: '1',
        name: 'First Victory',
        description: 'Won your first competitive match',
        icon: 'military_tech',
        earned_at: '2024-01-15',
      },
      {
        id: '2',
        name: 'Chess Master',
        description: 'Reached 2500 ELO in Chess',
        icon: 'emoji_events',
        earned_at: '2024-03-20',
      },
      {
        id: '3',
        name: 'Winning Streak',
        description: 'Won 10 matches in a row',
        icon: 'local_fire_department',
        earned_at: '2024-04-10',
      },
    ],
  };

  const data = profile || mockProfile;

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
      {/* Profile Header */}
      <section className="bg-[#004328] p-6 md:p-10">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-6">
          {/* Avatar */}
          <div className="relative">
            <div
              className="w-32 h-32 md:w-40 md:h-40 rounded-full border-6 overflow-hidden bg-[#d8dbd6] flex items-center justify-center"
              style={{ borderColor: getTierColor(data.tier) }}
            >
              <span className="text-4xl md:text-5xl font-bold text-[#191d19]">
                {data.display_name ? data.display_name.slice(0, 2).toUpperCase() : data.username.slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div
              className="absolute -bottom-2 -right-2 bg-[#feae2c] text-[#291800] text-xs font-bold px-3 py-1 rounded-sm border-2 border-[#191d19]"
            >
              {getTierBadge(data.tier)}
            </div>
            {data.is_online && (
              <div className="absolute bottom-2 left-2 w-4 h-4 bg-[#00ff00] rounded-full border-2 border-[#191d19]"></div>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-bold text-white uppercase tracking-tight">{data.display_name || data.username}</h1>
            <p className="text-xl text-[#8dd6ab] font-mono">@{data.username}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-2">
              {data.university && (
                <span className="bg-[#feae2c] text-[#291800] text-xs font-bold px-2 py-1 rounded-sm border-2 border-[#191d19]">
                  {data.university.short_name}
                </span>
              )}
              {data.student_level && (
                <span className="bg-[#e0e3de] text-[#191d19] text-xs font-bold px-2 py-1 rounded-sm border-2 border-[#191d19]">
                  {data.student_level}
                </span>
              )}
            </div>
            {data.bio && (
              <p className="text-[#89d2a7] mt-3 max-w-2xl">{data.bio}</p>
            )}
          </div>

          {/* Action Button */}
          <div className="flex flex-col gap-2">
            {data.is_own_profile ? (
              <button className="bg-[#feae2c] text-[#6b4500] border-2 border-[#191d19] px-6 py-3 text-sm font-bold uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
                Edit Profile
              </button>
            ) : (
              <button
                className={`border-2 border-[#191d19] px-6 py-3 text-sm font-bold uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
                  data.is_online ? 'bg-[#004328] text-white' : 'bg-[#707972] text-white cursor-not-allowed'
                }`}
                disabled={!data.is_online}
              >
                Challenge
              </button>
            )}
          </div>
        </div>
      </section>

      <main className="max-w-4xl mx-auto px-4 md:px-10 py-6 space-y-6">
        {/* Stats Grid */}
        <section className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] text-center">
            <p className="text-xs font-bold text-[#404942] uppercase">Games Played</p>
            <p className="text-2xl font-mono text-[#004328]">{data.stats.games_played}</p>
          </div>
          <div className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] text-center">
            <p className="text-xs font-bold text-[#404942] uppercase">Wins</p>
            <p className="text-2xl font-mono text-[#004328]">{data.stats.wins}</p>
          </div>
          <div className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] text-center">
            <p className="text-xs font-bold text-[#404942] uppercase">Losses</p>
            <p className="text-2xl font-mono text-[#ba1a1a]">{data.stats.losses}</p>
          </div>
          <div className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] text-center">
            <p className="text-xs font-bold text-[#404942] uppercase">Draws</p>
            <p className="text-2xl font-mono text-[#707972]">{data.stats.draws}</p>
          </div>
          <div className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] text-center">
            <p className="text-xs font-bold text-[#404942] uppercase">Win Rate</p>
            <p className="text-2xl font-mono text-[#004328]">{data.stats.win_rate}%</p>
          </div>
          <div className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] text-center">
            <p className="text-xs font-bold text-[#404942] uppercase">Peak Rating</p>
            <p className="text-2xl font-mono text-[#feae2c]">{data.stats.peak_rating.toLocaleString()}</p>
          </div>
        </section>

        {/* Per-Game Rating Cards */}
        <section>
          <h2 className="text-xl font-bold uppercase mb-4">Game Ratings</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.game_ratings.map((rating) => (
              <div
                key={rating.game}
                className="bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] hover:translate-x-1 transition-transform"
              >
                <h3 className="font-bold text-lg mb-2">{rating.game}</h3>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-xs text-[#404942]">Current Rating</span>
                    <span className="text-xl font-mono text-[#004328]">{rating.rating.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-[#404942]">Peak Rating</span>
                    <span className="text-sm font-mono text-[#feae2c]">{rating.peak_rating.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-[#404942]">Games</span>
                    <span className="text-sm font-mono">{rating.games_played}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-[#404942]">W/L/D</span>
                    <span className="text-sm font-mono">{rating.wins}/{rating.losses}/{rating.draws}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Match History */}
        <section className="bg-white border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)]">
          <div className="flex justify-between items-center p-4 border-b-4 border-[#191d19]">
            <h2 className="text-xl font-bold uppercase">Match History</h2>
            <span className="text-xs font-bold text-[#404942]">Last 20 Matches</span>
          </div>
          <div className="divide-y-2 divide-[#bfc9c0]">
            {data.recent_matches.map((match) => (
              <div key={match.id} className="flex items-center justify-between p-4 hover:bg-[#f1f4ef] transition-colors">
                <div className="flex items-center gap-4">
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
                    <p className="font-bold">vs {match.opponent_username}</p>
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
            ))}
          </div>
        </section>

        {/* Achievement Badges */}
        <section>
          <h2 className="text-xl font-bold uppercase mb-4">Achievements</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {data.achievements.map((achievement) => (
              <div
                key={achievement.id}
                className="flex-shrink-0 bg-white border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] w-48 text-center hover:translate-y-1 transition-transform"
              >
                <span className="material-symbols-outlined text-4xl text-[#feae2c]">{achievement.icon}</span>
                <h3 className="font-bold mt-2">{achievement.name}</h3>
                <p className="text-xs text-[#404942] mt-1">{achievement.description}</p>
                <p className="text-[10px] text-[#707972] mt-2">{achievement.earned_at}</p>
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
