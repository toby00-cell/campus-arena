'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface Tournament {
  id: string;
  name: string;
  game_type: string;
  status: 'open' | 'in_progress' | 'completed';
  start_date: string;
  registration_deadline: string;
  prize_pool: number;
  current_players: number;
  max_players: number;
  description: string;
  banner_url: string | null;
  is_registered: boolean;
  university_name: string | null;
  scope: 'campus' | 'inter_university' | 'national';
}

export default function TournamentsPage() {
  const [selectedGame, setSelectedGame] = useState<string>('all');
  const [selectedScope, setSelectedScope] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: tournaments } = useQuery({
    queryKey: ['tournaments', selectedGame],
    queryFn: () => get<Tournament[]>(`/api/v1/tournaments?game=${selectedGame}`),
  });

  const mockTournaments: Tournament[] = [
    {
      id: '1',
      name: 'Lagos Inter-University Chess Open',
      game_type: 'chess',
      status: 'in_progress',
      start_date: new Date().toISOString(),
      registration_deadline: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      prize_pool: 500000,
      current_players: 128,
      max_players: 256,
      description: 'The ultimate cerebral showdown. Represent your institution in the most prestigious chess tournament of the semester. Grandmaster rules apply.',
      banner_url: null,
      is_registered: false,
      university_name: null,
      scope: 'inter_university',
    },
    {
      id: '2',
      name: 'Unilag Football Fever: e-Sports Edition',
      game_type: 'fifa',
      status: 'open',
      start_date: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      registration_deadline: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      prize_pool: 250000,
      current_players: 32,
      max_players: 32,
      description: 'Bring your A-game to the pitch. Only the best FIFA players on campus will survive the knockout stages. Jersey required for finals.',
      banner_url: null,
      is_registered: true,
      university_name: 'University of Lagos',
      scope: 'campus',
    },
    {
      id: '3',
      name: 'The Master Whot! Campus Series',
      game_type: 'whot',
      status: 'open',
      start_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      registration_deadline: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
      prize_pool: 100000,
      current_players: 12,
      max_players: 64,
      description: 'A battle of wits and speed. The classic Nigerian card game goes professional. Do you have the winning Whot card?',
      banner_url: null,
      is_registered: false,
      university_name: null,
      scope: 'national',
    },
  ];

  const filteredTournaments = mockTournaments.filter((t) => {
    if (selectedGame !== 'all' && t.game_type !== selectedGame) return false;
    if (selectedScope !== 'all' && t.scope !== selectedScope) return false;
    if (searchQuery && !t.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const getStatusBadge = (tournament: Tournament) => {
    if (tournament.status === 'in_progress') {
      return (
        <span className="bg-[#ba1a1a] text-white text-xs font-bold px-3 py-1 border-2 border-[#191d19] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
          LIVE
        </span>
      );
    }
    if (tournament.status === 'completed') {
      return (
        <span className="bg-[#707972] text-white text-xs font-bold px-3 py-1 border-2 border-[#191d19]">
          COMPLETED
        </span>
      );
    }
    const hoursUntilDeadline = Math.ceil((new Date(tournament.registration_deadline).getTime() - Date.now()) / (1000 * 60 * 60));
    if (hoursUntilDeadline <= 2) {
      return (
        <span className="bg-[#feae2c] text-[#6b4500] text-xs font-bold px-3 py-1 border-2 border-[#191d19]">
          DEADLINE IN {hoursUntilDeadline}H
        </span>
      );
    }
    return (
      <span className="bg-[#004328] text-white text-xs font-bold px-3 py-1 border-2 border-[#191d19]">
        OPEN
      </span>
    );
  };

  const getGameGradient = (gameType: string) => {
    switch (gameType) {
      case 'chess':
        return 'from-[#004328] to-[#0a5c3a]';
      case 'fifa':
        return 'from-[#004328] to-[#206b47]';
      case 'whot':
        return 'from-[#feae2c] to-[#835500]';
      default:
        return 'from-[#004328] to-[#0a5c3a]';
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-24">
      {/* TopAppBar */}
      <header className="sticky top-0 w-full bg-[#f7faf5] z-50 border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex justify-between items-center px-4 md:px-10 py-4">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[#004328] text-3xl">sports_esports</span>
          <h1 className="text-2xl font-bold tracking-tighter text-[#004328]">CAMPUSARENA</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="material-symbols-outlined text-[#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:scale-95">
            notifications
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-10 mt-8">
        {/* Tournament Hero Title */}
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-tight">Tournaments</h2>
          <div className="h-2 w-24 bg-[#feae2c] border-2 border-[#191d19] mt-2"></div>
        </div>

        {/* Filter Bar */}
        <section className="flex flex-wrap items-center gap-3 mb-6">
          <button
            onClick={() => setSelectedGame('all')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedGame === 'all' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            ALL GAMES
          </button>
          <button
            onClick={() => setSelectedGame('chess')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedGame === 'chess' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            CHESS
          </button>
          <button
            onClick={() => setSelectedGame('whot')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedGame === 'whot' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            WHOT!
          </button>
          <button
            onClick={() => setSelectedGame('ludo')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedGame === 'ludo' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            LUDO
          </button>
          <button
            onClick={() => setSelectedGame('cod')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedGame === 'cod' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            CoD
          </button>
          <button
            onClick={() => setSelectedGame('free_fire')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedGame === 'free_fire' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            FREE FIRE
          </button>
          <button
            onClick={() => setSelectedGame('fifa')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedGame === 'fifa' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            FIFA
          </button>
          <div className="ml-auto flex items-center gap-2 border-2 border-[#191d19] bg-[#f7faf5] px-4 py-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="material-symbols-outlined text-[#707972]">search</span>
            <input
              type="text"
              placeholder="Find tournament..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-base w-full md:w-48"
            />
          </div>
        </section>

        {/* Second Filter Bar */}
        <section className="flex flex-wrap items-center gap-3 mb-10">
          <button
            onClick={() => setSelectedScope('all')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedScope === 'all' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            ALL
          </button>
          <button
            onClick={() => setSelectedScope('campus')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedScope === 'campus' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            CAMPUS
          </button>
          <button
            onClick={() => setSelectedScope('inter_university')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedScope === 'inter_university' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            INTER-UNIVERSITY
          </button>
          <button
            onClick={() => setSelectedScope('national')}
            className={`text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all ${
              selectedScope === 'national' ? 'bg-[#004328] text-white' : 'bg-[#f7faf5] text-[#191d19] hover:bg-[#ecefe9]'
            }`}
          >
            NATIONAL
          </button>
        </section>

        {/* Tournament List */}
        <div className="grid grid-cols-1 gap-8 mb-12">
          {filteredTournaments.map((tournament) => (
            <article
              key={tournament.id}
              className={`group relative flex flex-col md:flex-row bg-white border-4 border-[#191d19] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer ${
                tournament.status === 'in_progress' ? 'animate-[pulse-glow_2s_infinite_ease-in-out]' : ''
              }`}
            >
              <div className="relative w-full md:w-1/3 h-64 md:h-auto overflow-hidden border-b-4 md:border-b-0 md:border-r-4 border-[#191d19]">
                <div className={`w-full h-full bg-gradient-to-br ${getGameGradient(tournament.game_type)} opacity-80`}></div>
                <div className="absolute top-4 left-4">{getStatusBadge(tournament)}</div>
              </div>
              <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-mono text-[#835500] bg-[#ffddb4] px-3 py-1 border-2 border-[#191d19] uppercase">
                      {tournament.game_type}
                    </span>
                    <div className="text-lg font-mono text-[#404942] flex items-center gap-2">
                      <span className="material-symbols-outlined">groups</span> {tournament.current_players} / {tournament.max_players}
                    </div>
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold mb-2 uppercase leading-none">{tournament.name}</h3>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-xs font-bold text-[#707972] uppercase">
                      {tournament.university_name || 'National'}
                    </span>
                    <span className="text-xs font-bold text-[#707972]">•</span>
                    <span className="text-xs font-bold text-[#707972] uppercase">
                      {tournament.scope.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-base text-[#404942] mb-6 line-clamp-2">{tournament.description}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t-2 border-[#e0e3de]">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-[#707972] mb-1 uppercase">Prize Pool</span>
                    <span className="text-xl font-mono text-[#89d2a7] bg-[#a8f3c5] px-4 py-1 border-2 border-[#191d19]">
                      ₦{tournament.prize_pool.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex gap-4">
                    {tournament.status === 'in_progress' ? (
                      <button className="bg-[#f7faf5] text-[#191d19] border-2 border-[#191d19] px-6 py-2 text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">visibility</span>
                        WATCH MATCH
                      </button>
                    ) : tournament.status === 'completed' ? (
                      <button className="bg-[#707972] text-white border-2 border-[#191d19] px-6 py-2 text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all">
                        VIEW RESULTS
                      </button>
                    ) : tournament.is_registered ? (
                      <button className="bg-[#004328] text-white border-2 border-[#191d19] px-8 py-2 text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all">
                        REGISTERED
                      </button>
                    ) : (
                      <button className="bg-[#feae2c] text-[#6b4500] border-2 border-[#191d19] px-8 py-2 text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all">
                        REGISTER
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Create Tournament FAB */}
      <button className="fixed bottom-24 right-4 bg-[#feae2c] text-[#6b4500] w-16 h-16 rounded-full border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-none transition-all z-40">
        <span className="material-symbols-outlined text-3xl">add</span>
      </button>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-4 pt-2 bg-[#e0e3de] border-t-4 border-[#191d19] shadow-[0px_-4px_0px_0px_rgba(0,0,0,1)] z-50">
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all" href="/">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all" href="/lobby">
          <span className="material-symbols-outlined">videogame_asset</span>
          <span className="text-[10px] font-bold">Games</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all" href="/leaderboard">
          <span className="material-symbols-outlined">leaderboard</span>
          <span className="text-[10px] font-bold">Ranking</span>
        </a>
        <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] border-2 border-[#191d19] rounded-xl py-1 px-3 scale-110 active:translate-y-1 transition-all" href="/tournaments">
          <span className="material-symbols-outlined">event</span>
          <span className="text-[10px] font-bold">Events</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all" href="/profile">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold">Profile</span>
        </a>
      </nav>
    </div>
  );
}
