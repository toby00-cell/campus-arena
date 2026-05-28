'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface University {
  id: string;
  name: string;
  short_name: string;
  logo_url: string | null;
  banner_url: string | null;
  national_rank: number;
  active_players: number;
  tournament_wins: number;
  is_verified: boolean;
}

interface Player {
  id: string;
  username: string;
  avatar_url: string | null;
  tier: string;
  rating: number;
  department: string | null;
}

interface FeedItem {
  id: string;
  type: 'victory' | 'announcement' | 'live';
  title: string;
  content: string;
  timestamp: string;
}

interface Squad {
  id: string;
  name: string;
  initials: string;
  type: string;
  member_count: number;
  color: string;
}

export default function UniversityHubPage({ params }: { params: { id: string } }) {
  const { data: university } = useQuery({
    queryKey: ['university', params.id],
    queryFn: () => get<University>(`/api/v1/universities/${params.id}`),
  });

  const { data: topPlayers } = useQuery({
    queryKey: ['university-players', params.id],
    queryFn: () => get<Player[]>(`/api/v1/universities/${params.id}/top-players`),
    enabled: !!university,
  });

  const { data: feed } = useQuery({
    queryKey: ['university-feed', params.id],
    queryFn: () => get<FeedItem[]>(`/api/v1/universities/${params.id}/feed`),
    enabled: !!university,
  });

  const { data: squads } = useQuery({
    queryKey: ['university-squads', params.id],
    queryFn: () => get<Squad[]>(`/api/v1/universities/${params.id}/squads`),
    enabled: !!university,
  });

  const mockUniversity: University = {
    id: params.id,
    name: 'University of Lagos',
    short_name: 'UNILAG',
    logo_url: null,
    banner_url: null,
    national_rank: 1,
    active_players: 1240,
    tournament_wins: 12,
    is_verified: true,
  };

  const mockPlayers: Player[] = [
    {
      id: '1',
      username: 'GodOfWar',
      avatar_url: null,
      tier: 'legend',
      rating: 2840,
      department: 'Computer Science',
    },
    {
      id: '2',
      username: 'AxeQueen',
      avatar_url: null,
      tier: 'gold',
      rating: 2610,
      department: 'Law Faculty',
    },
    {
      id: '3',
      username: 'ZenthOS',
      avatar_url: null,
      tier: 'silver',
      rating: 2450,
      department: 'Engineering',
    },
  ];

  const mockFeed: FeedItem[] = [
    {
      id: '1',
      type: 'victory',
      title: 'VICTORY',
      content: 'Engineering Dept. won the Inter-Faculty Chess Blitz against Social Sciences.',
      timestamp: '2 hours ago',
    },
    {
      id: '2',
      type: 'announcement',
      title: 'ANNOUNCEMENT',
      content: 'New FIFA 24 Qualifier tournament announced for next Friday at the Faculty of Arts hall.',
      timestamp: '5 hours ago',
    },
    {
      id: '3',
      type: 'live',
      title: 'LIVE NOW',
      content: 'UNILAG Marines vs UI Spartans - VALORANT Regionals',
      timestamp: 'Right now',
    },
  ];

  const mockSquads: Squad[] = [
    {
      id: '1',
      name: 'Unilag Marines',
      initials: 'UM',
      type: 'Competitive Team',
      member_count: 12,
      color: '#191d19',
    },
    {
      id: '2',
      name: 'Faculty Chess',
      initials: 'FC',
      type: 'Hobbyist Group',
      member_count: 45,
      color: '#feae2c',
    },
    {
      id: '3',
      name: 'Lagos Duelists',
      initials: 'LD',
      type: 'TCG Squad',
      member_count: 18,
      color: '#632526',
    },
  ];

  const currentUniversity = university || mockUniversity;
  const currentPlayers = topPlayers || mockPlayers;
  const currentFeed = feed || mockFeed;
  const currentSquads = squads || mockSquads;

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'legend':
        return '#9333EA';
      case 'gold':
        return '#F5A623';
      case 'silver':
        return '#C0C0C0';
      default:
        return '#707972';
    }
  };

  const getFeedIcon = (type: string) => {
    switch (type) {
      case 'victory':
        return 'emoji_events';
      case 'announcement':
        return 'campaign';
      case 'live':
        return 'live_tv';
      default:
        return 'notifications';
    }
  };

  const getFeedColor = (type: string) => {
    switch (type) {
      case 'victory':
        return 'bg-[#feae2c]/10 text-[#feae2c]';
      case 'announcement':
        return 'bg-[#004328]/10 text-[#004328]';
      case 'live':
        return 'bg-[#ba1a1a] text-white';
      default:
        return 'bg-[#707972]/10 text-[#707972]';
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
      {/* TopAppBar */}
      <header className="flex justify-between items-center px-4 py-2 w-full sticky top-0 z-50 bg-[#004328] border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-[#191d19] overflow-hidden bg-[#e0e3de]">
            <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
              {currentUniversity.short_name}
            </div>
          </div>
          <h1 className="text-xl text-white tracking-tighter uppercase">CampusArena</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="material-symbols-outlined text-white hover:bg-[#feae2c] hover:text-[#291800] transition-colors p-2 rounded-lg active:translate-y-1 active:shadow-none transition-all">
            notifications
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-10 py-4 space-y-6">
        {/* University Banner */}
        <section className="relative overflow-hidden border-3 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] bg-[#004328] h-64 md:h-80 flex flex-col justify-end p-4 md:p-6 group">
          <div className="absolute inset-0 z-0 opacity-40">
            <div className="w-full h-full bg-gradient-to-br from-[#004328] to-[#0a5c3a]"></div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
          <div className="relative z-20 space-y-1">
            <div className="flex items-center gap-1">
              <span className="bg-[#feae2c] text-[#291800] text-xs font-bold px-2 py-1 rounded-sm border-2 border-[#191d19] flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: 'FILL 1' }}>
                  verified
                </span>
                Verified Institution
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl text-white uppercase tracking-tight">{currentUniversity.name}</h2>
            <p className="text-xl text-[#8dd6ab]">{currentUniversity.short_name}</p>
          </div>
          <div className="absolute top-4 right-4 z-20">
            <button className="bg-[#feae2c] text-[#6b4500] border-2 border-[#191d19] px-4 py-2 text-xs font-bold uppercase shadow-[2px_2px_0px_0px_rgba(25,29,25,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
              Join Campus
            </button>
          </div>
        </section>

        {/* Stats Overview */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="border-3 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] bg-white p-4 flex flex-col items-center justify-center text-center space-y-1 border-b-[8px] border-[#feae2c]">
            <span className="text-xs font-bold text-[#404942] uppercase">National Rank</span>
            <span className="text-xl font-mono text-[#004328]">#{currentUniversity.national_rank}</span>
          </div>
          <div className="border-3 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] bg-white p-4 flex flex-col items-center justify-center text-center space-y-1 border-b-[8px] border-[#004328]">
            <span className="text-xs font-bold text-[#404942] uppercase">Active Players</span>
            <span className="text-xl font-mono text-[#feae2c]">{currentUniversity.active_players.toLocaleString()}</span>
          </div>
          <div className="border-3 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] bg-white p-4 flex flex-col items-center justify-center text-center space-y-1 border-b-[8px] border-[#191d19]">
            <span className="text-xs font-bold text-[#404942] uppercase">Tournament Wins</span>
            <span className="text-xl font-mono text-[#004328]">{currentUniversity.tournament_wins}</span>
          </div>
        </section>

        {/* Top Players Showcase */}
        <section className="space-y-4">
          <div className="flex justify-between items-end border-b-4 border-[#191d19] pb-4">
            <h3 className="text-xl text-[#191d19] uppercase italic tracking-tighter">Elite Top 5</h3>
            <a className="text-xs font-bold text-[#feae2c] underline" href="#">View Leaderboard</a>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {currentPlayers.map((player, index) => (
              <div
                key={player.id}
                className="flex-shrink-0 w-64 border-3 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] bg-[#e6e9e4] p-4 space-y-4 group hover:bg-white transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div
                      className="w-16 h-16 rounded-full border-[3px] overflow-hidden"
                      style={{ borderColor: getTierColor(player.tier) }}
                    >
                      <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-sm font-bold">
                        {player.username.slice(0, 2).toUpperCase()}
                      </div>
                    </div>
                    <div
                      className="absolute -bottom-1 -right-1 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-[#191d19]"
                      style={{ backgroundColor: getTierColor(player.tier) }}
                    >
                      {index + 1}
                    </div>
                  </div>
                  <div>
                    <p className="text-xl text-[#191d19] leading-tight">{player.username}</p>
                    <p className="text-xs font-bold text-[#404942]">{player.department}</p>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-4 border-t-2 border-[#bfc9c0]">
                  <span className="text-sm font-mono text-[#404942] uppercase">Rating</span>
                  <span className="text-xl font-mono text-[#004328]">{player.rating.toLocaleString()} ELO</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Campus Feed */}
          <section className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-[#004328]">rss_feed</span>
              <h3 className="text-xl text-[#191d19] uppercase tracking-tight">Campus Pulse</h3>
            </div>
            <div className="space-y-5">
              {currentFeed.map((item) => (
                <div
                  key={item.id}
                  className={`flex gap-4 border-3 p-4 bg-white shadow-[2px_2px_0px_0px_rgba(25,29,25,1)] group hover:translate-x-1 transition-transform ${
                    item.type === 'announcement' ? 'border-l-[8px] border-l-[#004328]' : ''
                  } ${item.type === 'live' ? 'bg-[#ffdad8] animate-pulse border-2 border-[#ba1a1a]' : ''}`}
                >
                  <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${getFeedColor(item.type)}`}>
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
                      {getFeedIcon(item.type)}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-sm ${
                          item.type === 'victory'
                            ? 'bg-[#feae2c] text-[#291800]'
                            : item.type === 'announcement'
                            ? 'bg-[#004328] text-white'
                            : 'bg-[#ba1a1a] text-white'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="text-sm font-mono text-[#404942] text-[12px]">{item.timestamp}</span>
                    </div>
                    <p className="text-lg text-[#191d19]">
                      {item.type === 'live' ? (
                        <span className="font-bold">{item.content}</span>
                      ) : (
                        item.content
                      )}
                    </p>
                    {item.type === 'live' && (
                      <button className="text-[#ba1a1a] text-xs font-bold underline flex items-center gap-1">
                        Watch Stream <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Active Squads */}
          <section className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-[#feae2c]">groups</span>
              <h3 className="text-xl text-[#191d19] uppercase tracking-tight">Active Squads</h3>
            </div>
            <div className="space-y-4">
              {currentSquads.map((squad) => (
                <div
                  key={squad.id}
                  className="border-3 shadow-[2px_2px_0px_0px_rgba(25,29,25,1)] bg-[#ecefe9] p-4 flex items-center justify-between group hover:bg-[#004328] hover:text-white transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 text-white rounded-sm flex items-center justify-center font-bold"
                      style={{ backgroundColor: squad.color }}
                    >
                      {squad.initials}
                    </div>
                    <div>
                      <p className="text-xl leading-tight uppercase">{squad.name}</p>
                      <p className="text-[10px] font-bold opacity-80 uppercase">
                        {squad.type} • {squad.member_count} Members
                      </p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined opacity-0 group-hover:opacity-100 transition-opacity">chevron_right</span>
                </div>
              ))}
              <button className="w-full py-4 border-3 bg-white text-xs font-bold uppercase hover:bg-[#e0e3de] transition-colors">
                Discover More Squads
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 px-2 pb-safe bg-[#e0e3de] border-t-4 border-[#191d19]">
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="/">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="/lobby">
          <span className="material-symbols-outlined">sports_esports</span>
          <span className="text-[10px] font-bold">Games</span>
        </a>
        <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] rounded-full px-4 py-1 border-2 border-[#191d19] active:scale-90 transition-transform duration-150" href="/leaderboard">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
            leaderboard
          </span>
          <span className="text-[10px] font-bold">Ranking</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="#">
          <span className="material-symbols-outlined">emoji_events</span>
          <span className="text-[10px] font-bold">Events</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] hover:text-[#004328] active:scale-90 transition-transform duration-150" href="/profile">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold">Profile</span>
        </a>
      </nav>
    </div>
  );
}
