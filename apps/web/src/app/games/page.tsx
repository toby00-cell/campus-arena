'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface GameRating {
  id: string;
  user_id: string;
  game_type: string;
  rating: number;
  games_played: number;
}

interface User {
  id: string;
}

const games = [
  {
    type: 'chess',
    name: 'Chess',
    emoji: '♟',
    color: '#0A5C3A',
    description: 'Classic game of strategy',
    status: 'active',
  },
  {
    type: 'whot',
    name: 'Whot!',
    emoji: '🃏',
    color: '#8B0000',
    description: 'Nigerian card game',
    status: 'active',
  },
  {
    type: 'ludo',
    name: 'Ludo',
    emoji: '🎲',
    color: '#835500',
    description: 'Roll the dice and race',
    status: 'active',
  },
  {
    type: 'cod',
    name: 'CoD Mobile',
    emoji: '🎮',
    color: '#1a1a2e',
    description: 'Battle royale action',
    status: 'coming-soon',
  },
  {
    type: 'freefire',
    name: 'Free Fire',
    emoji: '🔥',
    color: '#ff6b35',
    description: 'Survival shooter',
    status: 'coming-soon',
  },
  {
    type: 'fifa',
    name: 'FIFA',
    emoji: '⚽',
    color: '#00ff87',
    description: 'Football simulation',
    status: 'coming-soon',
  },
];

export default function GamesPage() {
  const router = useRouter();

  const { data: user } = useQuery<User>({
    queryKey: ['user'],
    queryFn: () => get<User>('/api/v1/auth/me'),
  });

  const { data: chessRating } = useQuery<GameRating>({
    queryKey: ['rating', 'chess'],
    queryFn: () => get<GameRating>(`/api/v1/game-ratings/user/${user?.id}/chess`),
    enabled: !!user,
  });

  const { data: whotRating } = useQuery<GameRating>({
    queryKey: ['rating', 'whot'],
    queryFn: () => get<GameRating>(`/api/v1/game-ratings/user/${user?.id}/whot`),
    enabled: !!user,
  });

  const { data: ludoRating } = useQuery<GameRating>({
    queryKey: ['rating', 'ludo'],
    queryFn: () => get<GameRating>(`/api/v1/game-ratings/user/${user?.id}/ludo`),
    enabled: !!user,
  });

  const getRating = (gameType: string) => {
    switch (gameType) {
      case 'chess': return chessRating?.rating;
      case 'whot': return whotRating?.rating;
      case 'ludo': return ludoRating?.rating;
      default: return null;
    }
  };

  const handleGameClick = (gameType: string) => {
    router.push(`/game/${gameType}/find`);
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
      <main className="max-w-7xl mx-auto px-4 md:px-10 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#004328] uppercase tracking-tighter mb-2">Games Lobby</h1>
          <p className="text-sm text-[#404942]">Choose your game and climb the ranks</p>
        </div>

        {/* Games Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {games.map((game) => {
            const rating = getRating(game.type);
            const isComingSoon = game.status === 'coming-soon';

            return (
              <div
                key={game.type}
                onClick={() => !isComingSoon && handleGameClick(game.type)}
                className={`relative border-4 border-[#191d19] p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all ${
                  isComingSoon
                    ? 'bg-[#d8dbd6] opacity-60 cursor-not-allowed'
                    : 'bg-white hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] cursor-pointer'
                }`}
              >
                {/* Status Badge */}
                {isComingSoon && (
                  <div className="absolute top-2 right-2 bg-[#404942] text-white text-xs font-bold px-2 py-1 border border-[#191d19] uppercase">
                    Coming Soon
                  </div>
                )}

                {/* Game Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className="w-20 h-20 flex items-center justify-center text-5xl border-2 border-[#191d19] rounded-lg"
                    style={{ backgroundColor: isComingSoon ? '#bfc9c0' : game.color + '20' }}
                  >
                    {game.emoji}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-[#191d19] mb-1">{game.name}</h2>
                    <p className="text-xs text-[#404942]">{game.description}</p>
                  </div>
                </div>

                {/* Stats */}
                {!isComingSoon && (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center bg-[#f1f4ef] border-2 border-[#191d19] p-2">
                      <span className="text-xs font-bold text-[#404942] uppercase">Your Rating</span>
                      <span className="text-lg font-bold font-mono" style={{ color: game.color }}>
                        {rating || '--'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center bg-[#f1f4ef] border-2 border-[#191d19] p-2">
                      <span className="text-xs font-bold text-[#404942] uppercase">Online Players</span>
                      <span className="text-lg font-bold font-mono text-[#004328]">
                        {Math.floor(Math.random() * 500) + 100}
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Button */}
                {!isComingSoon && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGameClick(game.type);
                    }}
                    className="w-full mt-4 py-3 text-white font-bold uppercase border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                    style={{ backgroundColor: game.color }}
                  >
                    Find Match
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
