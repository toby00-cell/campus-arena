'use client';

import { useState, useEffect } from 'react';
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

interface Room {
  id: string;
  name: string;
  host: {
    id: string;
    username: string;
    avatar_url: string | null;
  };
  average_elo: number;
  ping: number;
  current_players: number;
  max_players: number;
  is_locked: boolean;
  is_full: boolean;
}

export default function LobbyPage() {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [eloRange, setEloRange] = useState({ low: 1400, high: 1550 });

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => get<User>('/api/v1/auth/me'),
  });

  const { data: chessRating } = useQuery({
    queryKey: ['rating', 'chess'],
    queryFn: () => get<GameRating>('/api/v1/game-ratings/user/chess'),
    enabled: !!user,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
      if (elapsedTime % 15 === 0 && elapsedTime > 0) {
        setEloRange({
          low: 1400 - Math.floor(Math.random() * 50),
          high: 1550 + Math.floor(Math.random() * 50),
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [elapsedTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const mockRooms: Room[] = [
    {
      id: '1',
      name: 'UNILAG ELITES #4',
      host: { id: '1', username: 'Ade_Gamer', avatar_url: null },
      average_elo: 1520,
      ping: 18,
      current_players: 3,
      max_players: 4,
      is_locked: false,
      is_full: false,
    },
    {
      id: '2',
      name: 'ABUJA WARRIORS LOBBY',
      host: { id: '2', username: 'Queen_Of_Arena', avatar_url: null },
      average_elo: 1410,
      ping: 42,
      current_players: 1,
      max_players: 2,
      is_locked: false,
      is_full: false,
    },
    {
      id: '3',
      name: 'CUSTOM 1V1 SWEATS',
      host: { id: '3', username: 'Lex_Luthor', avatar_url: null },
      average_elo: 1605,
      ping: 12,
      current_players: 1,
      max_players: 2,
      is_locked: false,
      is_full: false,
    },
    {
      id: '4',
      name: 'BETA SQUAD PRIVATE',
      host: { id: '4', username: 'Captain_Beta', avatar_url: null },
      average_elo: 0,
      ping: 25,
      current_players: 2,
      max_players: 2,
      is_locked: true,
      is_full: true,
    },
  ];

  const winRate = chessRating ? ((chessRating.wins / chessRating.games_played) * 100).toFixed(1) : '0.0';
  const recentMatches = ['W', 'W', 'L', 'W', '-'];

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
      {/* Top Navigation Bar */}
      <header className="bg-[#f7faf5] w-full top-0 sticky border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] flex justify-between items-center px-4 md:px-10 py-2 z-50">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#004328] text-2xl">sports_esports</span>
          <h1 className="text-xl font-extrabold text-[#004328] uppercase tracking-tighter">CampusArena</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="material-symbols-outlined text-[#404942] hover:bg-[#0a5c3a] hover:text-[#89d2a7] p-2 rounded-full transition-all">
            notifications
          </button>
          <div className="hidden md:flex gap-4 text-xs font-bold">
            <a className="text-[#004328] border-b-2 border-[#004328] py-1" href="/lobby">Lobby</a>
            <a className="text-[#404942] hover:text-[#004328] py-1" href="#">Tournaments</a>
            <a className="text-[#404942] hover:text-[#004328] py-1" href="/leaderboard">Leaderboard</a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-10 py-4 pb-32">
        {/* Matchmaking Status Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
          {/* Searching Status Card */}
          <div className="lg:col-span-5 bg-[#f7faf5] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] p-4 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#191d19 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            <div className="z-10 text-center">
              <div className="w-48 h-48 rounded-full border-4 border-[#004328] flex items-center justify-center mb-4 mx-auto relative animate-[radar-pulse_2s_cubic-bezier(0.4,0,0.6,1)_infinite]">
                <div className="absolute inset-0 rounded-full border-2 border-[#feae2c] animate-ping opacity-50"></div>
                <span className="material-symbols-outlined text-[#004328] text-[80px]" style={{ fontVariationSettings: 'FILL 1' }}>
                  radar
                </span>
              </div>
              <h2 className="text-xl font-bold uppercase tracking-tight mb-2">Searching for Opponent</h2>
              <div className="flex items-center justify-center gap-2 text-sm font-mono text-[#707972] mb-4">
                <span className="w-2 h-2 rounded-full bg-[#feae2c] animate-pulse"></span>
                ELAPSED TIME: <span className="font-bold text-[#191d19]">{formatTime(elapsedTime)}</span>
              </div>
              <div className="bg-[#0a5c3a]/10 border-2 border-[#004328] p-2 mb-4 shadow-[2px_2px_0px_0px_#191d19]">
                <p className="text-xs font-bold text-[#004328] uppercase">Current Match Range</p>
                <p className="text-xl font-mono text-[#89d2a7]">
                  {eloRange.low.toLocaleString()} — {eloRange.high.toLocaleString()} <span className="text-[#404942] text-sm font-normal">ELO</span>
                </p>
              </div>
              <button className="bg-[#ba1a1a] text-white border-2 border-[#191d19] px-6 py-2 text-xs font-bold uppercase shadow-[2px_2px_0px_0px_#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:scale-95">
                Cancel Search
              </button>
            </div>
          </div>

          {/* User Stats Sidebar */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#f7faf5] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] p-4 h-full">
              <div className="flex justify-between items-end mb-4 border-b-4 border-[#191d19] pb-2">
                <div>
                  <h3 className="text-xl font-bold uppercase text-[#004328]">Your Profile</h3>
                  <p className="text-xs font-bold text-[#707972]">
                    {user?.university?.name || 'University'} • Beta Squad
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xl font-mono text-[#feae2c]">GOLD TIER</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#ecefe9] border-2 border-[#191d19] p-2">
                  <p className="text-xs font-bold text-[#707972] uppercase">Global Rank</p>
                  <p className="text-xl font-mono text-[#191d19]">#1,248</p>
                </div>
                <div className="bg-[#ecefe9] border-2 border-[#191d19] p-2">
                  <p className="text-xs font-bold text-[#707972] uppercase">Win Rate</p>
                  <p className="text-xl font-mono text-[#191d19]">{winRate}%</p>
                </div>
                <div className="bg-[#ecefe9] border-2 border-[#191d19] p-2">
                  <p className="text-xs font-bold text-[#707972] uppercase">Current ELO</p>
                  <p className="text-xl font-mono text-[#004328]">{chessRating?.rating || 1000}</p>
                </div>
              </div>
              <div className="mt-4">
                <h4 className="text-xs font-bold text-[#707972] uppercase mb-2">Recent Match Trends</h4>
                <div className="flex gap-1">
                  {recentMatches.map((result, index) => (
                    <div
                      key={index}
                      className={`flex-1 h-12 flex items-center justify-center border border-[#191d19] text-sm font-mono ${
                        result === 'W'
                          ? 'bg-[#004328] text-white'
                          : result === 'L'
                          ? 'bg-[#ba1a1a] text-white'
                          : 'bg-[#e0e3de] text-[#707972]'
                      }`}
                    >
                      {result}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Public Lobby Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold uppercase">Public Rooms</h2>
              <span className="bg-[#feae2c] text-[#6b4500] px-2 py-0.5 border border-[#191d19] text-sm font-mono">12 ONLINE</span>
            </div>
            <div className="flex gap-2">
              <button className="bg-[#f7faf5] border-2 border-[#191d19] px-3 py-1 text-xs font-bold flex items-center gap-1 hover:bg-[#ecefe9] transition-all">
                <span className="material-symbols-outlined text-sm">filter_list</span>
                Filter
              </button>
              <button className="bg-[#f7faf5] border-2 border-[#191d19] px-3 py-1 text-xs font-bold flex items-center gap-1 hover:bg-[#ecefe9] transition-all">
                <span className="material-symbols-outlined text-sm">refresh</span>
                Refresh
              </button>
            </div>
          </div>

          {/* Scoreboard Room List */}
          <div className="bg-[#191d19] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] overflow-hidden">
            {/* Header Row */}
            <div className="grid grid-cols-12 gap-5 px-4 py-2 bg-[#004328] text-white text-xs font-bold uppercase border-b-2 border-[#191d19]">
              <div className="col-span-4">Room Name / Host</div>
              <div className="col-span-2 text-center">Avg. ELO</div>
              <div className="col-span-2 text-center">Ping</div>
              <div className="col-span-2 text-center">Players</div>
              <div className="col-span-2"></div>
            </div>

            {/* Room Items */}
            <div className="divide-y-2 divide-[#191d19]">
              {mockRooms.map((room) => (
                <div
                  key={room.id}
                  className={`grid grid-cols-12 gap-5 px-4 py-4 items-center group ${
                    room.is_full ? 'bg-[#f1f4ef] opacity-80' : 'bg-[#f7faf5] hover:bg-[#ecefe9] transition-colors'
                  }`}
                >
                  <div className="col-span-4 flex items-center gap-4">
                    <div className={`w-10 h-10 border-2 ${room.is_locked ? 'border-[#191d19] flex items-center justify-center bg-[#d8dbd6]' : 'border-[#191d19] overflow-hidden'} flex-shrink-0`}>
                      {room.is_locked ? (
                        <span className="material-symbols-outlined text-[#707972]">lock</span>
                      ) : (
                        <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
                          {room.host.username.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-lg font-bold">{room.name}</p>
                      <p className="text-xs text-[#707972] font-mono uppercase">Host: {room.host.username}</p>
                    </div>
                  </div>
                  <div className="col-span-2 text-center font-mono text-lg">
                    {room.is_locked ? '????' : room.average_elo.toLocaleString()}
                  </div>
                  <div className="col-span-2 text-center flex items-center justify-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${room.ping < 20 ? 'bg-[#004328]' : room.ping < 40 ? 'bg-[#feae2c]' : 'bg-[#ba1a1a]'}`}></span>
                    <span className="text-sm font-mono">{room.ping}ms</span>
                  </div>
                  <div className="col-span-2 text-center text-sm font-mono text-[#404942]">
                    {room.current_players} / {room.max_players}
                  </div>
                  <div className="col-span-2 text-right">
                    {room.is_full ? (
                      <button className="bg-[#d8dbd6] text-[#707972] border-2 border-[#bfc9c0] px-4 py-1 text-xs font-bold uppercase cursor-not-allowed">
                        Full
                      </button>
                    ) : (
                      <button className="bg-[#feae2c] text-[#6b4500] border-2 border-[#191d19] px-4 py-1 text-xs font-bold uppercase active:translate-x-[2px] active:translate-y-[2px] active:shadow-none shadow-[2px_2px_0px_0px_#191d19] group-hover:shadow-[4px_4px_0px_0px_#191d19] transition-all">
                        Join
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Navigation Bar (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center bg-[#f7faf5] py-2 px-4 border-t-4 border-[#191d19] z-50">
        <a className="flex flex-col items-center justify-center text-[#404942] py-1 px-3" href="/">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold uppercase">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] border-2 border-[#191d19] py-1 px-3 rounded-full" href="/lobby">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
            sports_esports
          </span>
          <span className="text-[10px] font-bold uppercase">Games</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] py-1 px-3" href="/leaderboard">
          <span className="material-symbols-outlined">leaderboard</span>
          <span className="text-[10px] font-bold uppercase">Ranking</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] py-1 px-3" href="#">
          <span className="material-symbols-outlined">event</span>
          <span className="text-[10px] font-bold uppercase">Events</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] py-1 px-3" href="/profile">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold uppercase">Profile</span>
        </a>
      </nav>
    </div>
  );
}
