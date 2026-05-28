'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface Player {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  university: {
    id: string;
    name: string;
    short_name: string;
  } | null;
  tier: string;
  global_rank: number;
  major: string | null;
  year: number | null;
}

interface PlayerStats {
  kd_ratio: number;
  total_kills: number;
  accuracy: number;
  damage_dealt: number;
  skills: {
    aim: number;
    positioning: number;
    game_sense: number;
    aggression: number;
    support: number;
  };
}

interface MatchHistory {
  id: string;
  opponent: string;
  tournament: string;
  result: 'win' | 'loss';
  kills: number;
  deaths: number;
  assists: number;
  date: string;
}

export default function PlayerStatsPage({ params }: { params: { id: string } }) {
  const { data: player } = useQuery({
    queryKey: ['player', params.id],
    queryFn: () => get<Player>(`/api/v1/users/${params.id}`),
  });

  const { data: stats } = useQuery({
    queryKey: ['player-stats', params.id],
    queryFn: () => get<PlayerStats>(`/api/v1/users/${params.id}/stats`),
    enabled: !!player,
  });

  const { data: matchHistory } = useQuery({
    queryKey: ['player-history', params.id],
    queryFn: () => get<MatchHistory[]>(`/api/v1/users/${params.id}/matches`),
    enabled: !!player,
  });

  const mockPlayer: Player = {
    id: params.id,
    username: 'TUNDE_G0D',
    display_name: 'Tunde',
    avatar_url: null,
    university: {
      id: '1',
      name: 'UI SPARTANS',
      short_name: 'UIS',
    },
    tier: 'legend',
    global_rank: 4,
    major: 'Computer Science',
    year: 3,
  };

  const mockStats: PlayerStats = {
    kd_ratio: 2.0,
    total_kills: 24,
    accuracy: 42,
    damage_dealt: 2450,
    skills: {
      aim: 92,
      positioning: 85,
      game_sense: 78,
      aggression: 95,
      support: 45,
    },
  };

  const mockHistory: MatchHistory[] = [
    {
      id: '1',
      opponent: 'UNILAG MARINES',
      tournament: 'CODM Championship Qualifiers',
      result: 'win',
      kills: 12,
      deaths: 2,
      assists: 8,
      date: '2h ago',
    },
    {
      id: '2',
      opponent: 'UNIBEN ROYALS',
      tournament: 'Lagos Invitational',
      result: 'loss',
      kills: 8,
      deaths: 9,
      assists: 4,
      date: '1d ago',
    },
    {
      id: '3',
      opponent: 'LASU KINGS',
      tournament: 'CODM Championship Qualifiers',
      result: 'win',
      kills: 15,
      deaths: 1,
      assists: 10,
      date: '2d ago',
    },
  ];

  const currentPlayer = player || mockPlayer;
  const currentStats = stats || mockStats;
  const currentHistory = matchHistory || mockHistory;

  const getSkillColor = (skill: string, value: number) => {
    if (skill === 'aggression' && value > 90) return 'bg-[#ffdad6] border-r-2 border-[#191d19]';
    if (skill === 'positioning') return 'bg-[#feae2c]';
    if (skill === 'support' && value < 50) return 'bg-[#707972]';
    return 'bg-[#004328]';
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-20">
      {/* Top Navigation */}
      <header className="w-full top-0 sticky bg-[#f7faf5] border-b-4 border-[#191d19] z-50 flex justify-between items-center px-4 py-2 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)]">
        <button className="active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all p-2 flex items-center justify-center bg-[#e6e9e4] rounded-lg border-2 border-[#191d19]">
          <span className="material-symbols-outlined text-[#004328]">arrow_back</span>
        </button>
        <h1 className="text-xl font-extrabold text-[#004328] uppercase tracking-tighter">PLAYER PERFORMANCE</h1>
        <button className="active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all p-2 flex items-center justify-center bg-[#e6e9e4] rounded-lg border-2 border-[#191d19]">
          <span className="material-symbols-outlined text-[#004328]">share</span>
        </button>
      </header>

      <main className="px-4 md:px-10 py-4 max-w-7xl mx-auto space-y-4">
        {/* Hero Section */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Player Profile */}
          <div className="md:col-span-7 bg-[#ecefe9] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_#004328] flex flex-col md:flex-row items-center gap-4">
            <div className="relative w-48 h-48 flex-shrink-0">
              <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center border-4 border-[#191d19]">
                <span className="text-4xl font-bold text-[#191d19]">{currentPlayer.username.slice(0, 2).toUpperCase()}</span>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-[#9333EA] text-white text-sm font-mono px-3 py-1 border-2 border-[#191d19] flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: 'FILL 1' }}>
                  workspace_premium
                </span>
                LEGEND
              </div>
            </div>
            <div className="text-center md:text-left space-y-2">
              <h2 className="text-5xl font-bold uppercase leading-none">{currentPlayer.username}</h2>
              <div className="flex flex-wrap justify-center md:justify-start gap-2 items-center">
                <div className="bg-[#004328] text-white px-2 py-1 border-2 border-[#191d19] flex items-center gap-2">
                  <div className="w-6 h-6 bg-[#d8dbd6] flex items-center justify-center text-[10px] font-bold border border-[#191d19]">
                    {currentPlayer.university?.short_name || 'UNI'}
                  </div>
                  <span className="text-xs font-bold">{currentPlayer.university?.name || 'University'}</span>
                </div>
                <span className="text-base text-[#404942]">
                  {currentPlayer.major || 'Computer Science'} | Year {currentPlayer.year || 3}
                </span>
              </div>
            </div>
          </div>

          {/* Ranking Highlight */}
          <div className="md:col-span-5 bg-[#feae2c] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-center items-center text-[#6b4500] text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-[#6b4500] opacity-20"></div>
            <span className="text-xs font-bold opacity-80 mb-1">GLOBAL RANKING</span>
            <span className="text-5xl font-bold leading-none">#{currentPlayer.global_rank}</span>
            <div className="mt-2 flex items-center gap-1 text-xl font-mono">
              <span className="material-symbols-outlined text-[#002111]">trending_up</span>
              <span>+12 ELO</span>
            </div>
          </div>
        </section>

        {/* Core Stats Grid */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* K/D Ratio */}
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_#004328] flex flex-col items-center">
            <span className="text-xs font-bold text-[#404942] mb-2">K/D RATIO</span>
            <span className="text-2xl font-mono font-bold text-[#004328]">{currentStats.kd_ratio.toFixed(1)}</span>
            <div className="w-full h-1 bg-[#bfc9c0] mt-2">
              <div className="h-full bg-[#004328]" style={{ width: '75%' }}></div>
            </div>
          </div>

          {/* Total Kills */}
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_#004328] flex flex-col items-center">
            <span className="text-xs font-bold text-[#404942] mb-2">TOTAL KILLS</span>
            <span className="text-2xl font-mono font-bold text-[#004328]">{currentStats.total_kills}</span>
            <span className="text-sm font-mono text-[#707972] mt-2">LAST MATCH</span>
          </div>

          {/* Accuracy */}
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_#004328] flex flex-col items-center">
            <span className="text-xs font-bold text-[#404942] mb-2">ACCURACY</span>
            <span className="text-2xl font-mono font-bold text-[#004328]">{currentStats.accuracy}%</span>
            <span className="text-sm font-mono text-[#005232] mt-2">TOP 5%</span>
          </div>

          {/* Damage Dealt */}
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_#004328] flex flex-col items-center">
            <span className="text-xs font-bold text-[#404942] mb-2">DAMAGE DEALT</span>
            <span className="text-2xl font-mono font-bold text-[#004328]">{currentStats.damage_dealt.toLocaleString()}</span>
            <span className="text-sm font-mono text-[#707972] mt-2">PER MATCH</span>
          </div>
        </section>

        {/* Skill Breakdown & History */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Skill Breakdown */}
          <div className="bg-[#e0e3de] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-center mb-4 border-b-2 border-[#191d19] pb-2">
              <h3 className="text-xl font-bold uppercase">SKILL PROFILE</h3>
              <span className="material-symbols-outlined">insights</span>
            </div>
            <div className="space-y-4">
              {Object.entries(currentStats.skills).map(([skill, value]) => (
                <div key={skill} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="uppercase">{skill.replace('_', ' ')}</span>
                    <span className="font-mono">{value}%</span>
                  </div>
                  <div className="h-6 bg-[#f1f4ef] border-2 border-[#191d19] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-1000 ${getSkillColor(skill, value)}`}
                      style={{ width: `${value}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Match History */}
          <div className="bg-[#e0e3de] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-center mb-4 border-b-2 border-[#191d19] pb-2">
              <h3 className="text-xl font-bold uppercase">MATCH HISTORY</h3>
              <span className="text-xs font-bold text-[#004328]">LAST 3 MATCHES</span>
            </div>
            <div className="space-y-2">
              {currentHistory.map((match) => (
                <div
                  key={match.id}
                  className="flex items-center justify-between p-2 bg-[#f7faf5] border-2 border-[#191d19] hover:bg-[#0a5c3a] group transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-10 h-10 flex items-center justify-center text-lg font-mono ${
                        match.result === 'win' ? 'bg-[#004328] text-white' : 'bg-[#ba1a1a] text-white'
                      }`}
                    >
                      {match.result === 'win' ? 'W' : 'L'}
                    </div>
                    <div>
                      <p className="text-xs font-bold">vs {match.opponent}</p>
                      <p className="text-base text-[#404942] group-hover:text-[#89d2a7]">{match.tournament}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-mono text-[#004328] group-hover:text-[#89d2a7]">
                      {match.kills} / {match.deaths} / {match.assists}
                    </p>
                    <p className="text-[10px] font-bold text-[#707972] group-hover:text-[#89d2a7]">K / D / A</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-2 bg-[#feae2c] text-[#6b4500] text-xs font-bold border-2 border-[#191d19] shadow-[4px_4px_0px_0px_#feae2c] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
              VIEW FULL MATCH LOGS
            </button>
          </div>
        </section>
      </main>

      {/* Bottom Navigation Shell */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center bg-[#f7faf5] py-2 px-4 border-t-4 border-[#191d19] z-50">
        <a className="flex flex-col items-center justify-center text-[#404942] py-1 px-3 hover:bg-[#e6e9e4] transition-all active:scale-95" href="/">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] py-1 px-3 hover:bg-[#e6e9e4] transition-all active:scale-95" href="/lobby">
          <span className="material-symbols-outlined">sports_esports</span>
          <span className="text-[10px] font-bold">Games</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] py-1 px-3 hover:bg-[#e6e9e4] transition-all active:scale-95" href="/leaderboard">
          <span className="material-symbols-outlined">leaderboard</span>
          <span className="text-[10px] font-bold">Ranking</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] py-1 px-3 hover:bg-[#e6e9e4] transition-all active:scale-95" href="#">
          <span className="material-symbols-outlined">event</span>
          <span className="text-[10px] font-bold">Events</span>
        </a>
        <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] border-2 border-[#191d19] py-1 px-3 rounded-full active:scale-95 transition-transform" href="/profile">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
            person
          </span>
          <span className="text-[10px] font-bold">Profile</span>
        </a>
      </nav>
    </div>
  );
}
