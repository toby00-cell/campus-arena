'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface Tournament {
  id: string;
  name: string;
  game_type: string;
  format: string;
  organizer: string;
  status: 'draft' | 'published' | 'registration' | 'check_in' | 'live' | 'done';
  prize_pool: number;
  region: string;
  max_players: number;
  start_date: string;
  end_date: string;
  description: string;
  banner_url: string | null;
  is_registered: boolean;
  is_checked_in: boolean;
}

interface Match {
  id: string;
  tournament_id: string;
  round: string;
  player_1_id: string;
  player_2_id: string;
  player_1_name: string;
  player_2_name: string;
  player_1_university: string;
  player_2_university: string;
  player_1_score: number | null;
  player_2_score: number | null;
  scheduled_time: string;
  is_live: boolean;
}

interface Participant {
  id: string;
  university_id: string;
  university_name: string;
  university_short_name: string;
  players_count: number;
}

export default function TournamentDetailsPage({ params }: { params: { id: string } }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'bracket' | 'results'>('overview');

  const { data: tournament } = useQuery({
    queryKey: ['tournament', params.id],
    queryFn: () => get<Tournament>(`/api/v1/tournaments/${params.id}`),
  });

  const { data: matches } = useQuery({
    queryKey: ['tournament-matches', params.id],
    queryFn: () => get<Match[]>(`/api/v1/tournaments/${params.id}/matches`),
    enabled: !!tournament,
  });

  const { data: participants } = useQuery({
    queryKey: ['tournament-participants', params.id],
    queryFn: () => get<Participant[]>(`/api/v1/tournaments/${params.id}/participants`),
    enabled: !!tournament,
  });

  const mockMatches: Match[] = [
    {
      id: '1',
      tournament_id: params.id,
      round: 'QUARTER-FINALS',
      player_1_id: '1',
      player_2_id: '2',
      player_1_name: 'UNILAG AKOKA',
      player_2_name: 'LASU OJO',
      player_1_university: 'UNILAG',
      player_2_university: 'LASU',
      player_1_score: null,
      player_2_score: null,
      scheduled_time: '14:00 GMT+1',
      is_live: false,
    },
    {
      id: '2',
      tournament_id: params.id,
      round: 'QUARTER-FINALS',
      player_1_id: '3',
      player_2_id: '4',
      player_1_name: 'BABCOCK',
      player_2_name: 'CALEB UNI',
      player_1_university: 'BABCOCK',
      player_2_university: 'CALEB',
      player_1_score: 2,
      player_2_score: 1,
      scheduled_time: '15:00 GMT+1',
      is_live: true,
    },
  ];

  const mockParticipants: Participant[] = [
    {
      id: '1',
      university_id: '1',
      university_name: 'University of Lagos',
      university_short_name: 'UNILAG',
      players_count: 6,
    },
    {
      id: '2',
      university_id: '2',
      university_name: 'Lagos State University',
      university_short_name: 'LASU',
      players_count: 4,
    },
    {
      id: '3',
      university_id: '3',
      university_name: 'Pan-Atlantic University',
      university_short_name: 'PAU',
      players_count: 8,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-32">
      {/* TopAppBar */}
      <header className="sticky top-0 w-full bg-[#f7faf5] z-50 border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex justify-between items-center px-4 md:px-10 py-4">
        <div className="flex items-center gap-4">
          <button className="flex items-center justify-center w-10 h-10 border-2 border-[#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:scale-95 bg-[#ecefe9] shadow-[4px_4px_0px_0px_#191d19]">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tighter text-[#004328]">CAMPUSARENA</h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="material-symbols-outlined text-[#004328] hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
            notifications
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-10 py-4 space-y-4 mb-20">
        {/* Status Timeline */}
        <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-4">
          <div className="flex items-center justify-between">
            {['draft', 'published', 'registration', 'check_in', 'live', 'done'].map((step, index) => (
              <div key={step} className="flex items-center flex-1">
                <div
                  className={`w-8 h-8 rounded-full border-2 border-[#191d19] flex items-center justify-center text-xs font-bold ${
                    tournament?.status === step || (index < ['draft', 'published', 'registration', 'check_in', 'live', 'done'].indexOf(tournament?.status || 'draft'))
                      ? 'bg-[#004328] text-white'
                      : 'bg-[#e0e3de] text-[#404942]'
                  }`}
                >
                  {index + 1}
                </div>
                <span className="text-xs font-bold ml-2 capitalize hidden md:block">{step.replace('_', ' ')}</span>
                {index < 5 && <div className="flex-1 h-1 bg-[#e0e3de] mx-2"></div>}
              </div>
            ))}
          </div>
        </div>

        {/* Hero Section */}
        <section className="relative w-full aspect-[21/9] md:aspect-[3/1] border-4 border-[#191d19] bg-[#191d19] overflow-hidden shadow-[4px_4px_0px_0px_#191d19] mt-4">
          <div className="w-full h-full bg-gradient-to-br from-[#004328] to-[#0a5c3a] opacity-80"></div>
          <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-8 bg-gradient-to-t from-[#191d19] to-transparent">
            <div className="space-y-2">
              <span className="inline-block bg-[#feae2c] text-[#6b4500] text-xs font-bold px-3 py-1 border-2 border-[#191d19] uppercase italic">
                {tournament?.status === 'live' ? 'Live Now' : 'Upcoming'}
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-white uppercase leading-tight">
                {tournament?.name || 'LAGOS VARSITY BATTLE: FIFA 24'}
              </h2>
              <div className="flex flex-wrap gap-4 mt-4">
                {tournament?.status === 'live' && (
                  <button className="bg-[#feae2c] text-[#291800] text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:scale-95 flex items-center gap-2">
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
                      play_circle
                    </span>
                    WATCH LIVE
                  </button>
                )}
                {tournament?.status === 'registration' && !tournament?.is_registered && (
                  <button className="bg-[#004328] text-white text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:scale-95 flex items-center gap-2">
                    <span className="material-symbols-outlined">stadium</span>
                    REGISTER NOW
                  </button>
                )}
                {tournament?.status === 'registration' && tournament?.is_registered && (
                  <button className="bg-[#707972] text-white text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:scale-95 flex items-center gap-2">
                    <span className="material-symbols-outlined">check_circle</span>
                    REGISTERED
                  </button>
                )}
                {tournament?.status === 'check_in' && tournament?.is_registered && !tournament?.is_checked_in && (
                  <button className="bg-[#feae2c] text-[#291800] text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:scale-95 flex items-center gap-2">
                    <span className="material-symbols-outlined">fact_check</span>
                    CHECK IN
                  </button>
                )}
                {tournament?.is_registered && (
                  <button className="bg-[#ba1a1a] text-white text-xs font-bold px-6 py-3 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:scale-95 flex items-center gap-2">
                    <span className="material-symbols-outlined">exit_to_app</span>
                    WITHDRAW
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Tabs Navigation */}
        <div className="flex gap-2 border-b-4 border-[#191d19]">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 text-xs font-bold border-2 border-b-0 transition-all ${
              activeTab === 'overview'
                ? 'bg-[#004328] text-white border-[#191d19]'
                : 'bg-[#f7faf5] text-[#191d19] border-[#e0e3de] hover:bg-[#ecefe9]'
            }`}
          >
            OVERVIEW
          </button>
          <button
            onClick={() => setActiveTab('bracket')}
            className={`px-6 py-3 text-xs font-bold border-2 border-b-0 transition-all ${
              activeTab === 'bracket'
                ? 'bg-[#004328] text-white border-[#191d19]'
                : 'bg-[#f7faf5] text-[#191d19] border-[#e0e3de] hover:bg-[#ecefe9]'
            }`}
          >
            BRACKET
          </button>
          <button
            onClick={() => setActiveTab('results')}
            className={`px-6 py-3 text-xs font-bold border-2 border-b-0 transition-all ${
              activeTab === 'results'
                ? 'bg-[#004328] text-white border-[#191d19]'
                : 'bg-[#f7faf5] text-[#191d19] border-[#e0e3de] hover:bg-[#ecefe9]'
            }`}
          >
            RESULTS
          </button>
        </div>

        {/* Main Content Grid */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Overview & Schedule */}
            <div className="lg:col-span-8 space-y-5">
              {/* Overview Section */}
            <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-[4px_4px_0px_0px_#191d19] overflow-hidden">
              <div className="bg-[#004328] text-white p-4 border-b-4 border-[#191d19] flex justify-between items-center">
                <h3 className="text-xl font-bold uppercase">Tournament Overview</h3>
                <span className="material-symbols-outlined">info</span>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 border-2 border-[#191d19] bg-[#f1f4ef]">
                  <p className="text-xs font-bold text-[#707972] mb-1 uppercase">Format</p>
                  <p className="text-xl font-bold text-[#004328]">{tournament?.format || 'Single Elimination'}</p>
                </div>
                <div className="p-4 border-2 border-[#191d19] bg-[#feae2c]">
                  <p className="text-xs font-bold text-[#6b4500] mb-1 uppercase">Prize Pool</p>
                  <p className="text-xl font-bold text-[#6b4500]">
                    ₦{tournament?.prize_pool?.toLocaleString() || '500,000.00'}
                  </p>
                </div>
                <div className="p-4 border-2 border-[#191d19] bg-[#f1f4ef]">
                  <p className="text-xs font-bold text-[#707972] mb-1 uppercase">Region</p>
                  <p className="text-xl font-bold text-[#004328]">{tournament?.region || 'South-West Nigeria'}</p>
                </div>
                <div className="p-4 border-2 border-[#191d19] bg-[#f1f4ef]">
                  <p className="text-xs font-bold text-[#707972] mb-1 uppercase">Max Players</p>
                  <p className="text-xl font-bold text-[#004328]">{tournament?.max_players || 128} Entries</p>
                </div>
              </div>
              <div className="px-6 pb-6">
                <p className="text-base text-[#404942]">
                  {tournament?.description ||
                    'The Lagos Varsity Battle is the premiere FIFA 24 event for university students across Lagos State. Witness top-tier tactical play as students represent their home institutions in a quest for the ultimate campus glory. All matches are played on PS5.'}
                </p>
              </div>
            </div>

            {/* Schedule Section (Scoreboard Style) */}
            <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-[4px_4px_0px_0px_#191d19] overflow-hidden">
              <div className="bg-[#191d19] text-[#f7faf5] p-4 flex justify-between items-center">
                <h3 className="text-xl font-bold uppercase">Match Schedule</h3>
                <span className="material-symbols-outlined text-[#feae2c]">event</span>
              </div>
              <div className="divide-y-2 divide-[#191d19]">
                {/* Round Row */}
                <div className="p-4 bg-[#e0e3de] text-xs font-bold flex justify-between">
                  <span>QUARTER-FINALS</span>
                  <span>OCT 24, 2023</span>
                </div>
                {/* Match Items */}
                {mockMatches.map((match) => (
                  <div
                    key={match.id}
                    className={`p-4 flex items-center justify-between ${match.is_live ? 'bg-[#0a5c3a] text-[#89d2a7] relative' : 'hover:bg-[#8dd6ab] transition-colors'}`}
                  >
                    {match.is_live && (
                      <div className="absolute top-2 left-1/2 -translate-x-1/2">
                        <span className="text-[8px] font-bold px-2 py-0.5 bg-[#ba1a1a] text-white animate-pulse border border-[#191d19]">
                          LIVE NOW
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-4 w-1/3">
                      <div className="w-10 h-10 border-2 border-[#191d19] bg-[#e0e3de] overflow-hidden">
                        <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
                          {match.player_1_university}
                        </div>
                      </div>
                      <span className="text-sm font-mono hidden md:block">{match.player_1_name}</span>
                      <span className="text-sm font-mono md:hidden">{match.player_1_university}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      {match.is_live ? (
                        <div className="flex items-center gap-3">
                          <span className="text-2xl font-mono font-bold">{match.player_1_score}</span>
                          <span className="text-sm font-mono opacity-50">-</span>
                          <span className="text-2xl font-mono font-bold">{match.player_2_score}</span>
                        </div>
                      ) : (
                        <>
                          <div className="bg-[#191d19] text-[#f7faf5] text-xl font-mono px-3 py-1 border-2 border-[#191d19]">
                            VS
                          </div>
                          <span className="text-[10px] font-bold mt-1">{match.scheduled_time}</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-4 w-1/3 justify-end">
                      <span className="text-sm font-mono hidden md:block">{match.player_2_name}</span>
                      <span className="text-sm font-mono md:hidden">{match.player_2_university}</span>
                      <div className="w-10 h-10 border-2 border-[#191d19] bg-[#e0e3de] overflow-hidden">
                        <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
                          {match.player_2_university}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Participating Unis & Rules */}
          <div className="lg:col-span-4 space-y-5">
            {/* Participating Universities */}
            <div className="border-4 border-[#191d19] bg-[#f7faf5] shadow-[4px_4px_0px_0px_#191d19]">
              <div className="bg-[#feae2c] text-[#291800] p-4 border-b-4 border-[#191d19]">
                <h3 className="text-xl font-bold uppercase">PARTICIPANTS</h3>
              </div>
              <div className="p-4 space-y-4">
                {mockParticipants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex items-center gap-4 p-2 border-2 border-[#191d19] bg-[#ecefe9] hover:bg-[#8dd6ab] transition-all cursor-pointer"
                  >
                    <div className="w-12 h-12 border-2 border-[#191d19] bg-white p-1">
                      <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">
                        {participant.university_short_name}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase">{participant.university_name}</p>
                      <p className="text-sm font-mono text-[#004328]">{participant.players_count} Players Entered</p>
                    </div>
                  </div>
                ))}
                <button className="w-full py-3 border-2 border-dashed border-[#191d19] text-xs font-bold text-[#404942] hover:bg-[#e0e3de] transition-all uppercase">
                  View All 16 Universities
                </button>
              </div>
            </div>

            {/* Live Stream Card */}
            <div className="border-4 border-[#191d19] bg-[#191d19] text-[#f7faf5] shadow-[4px_4px_0px_0px_#191d19] overflow-hidden group">
              <div className="relative h-48">
                <div className="w-full h-full bg-gradient-to-br from-[#004328] to-[#632526] opacity-80"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <button className="w-16 h-16 rounded-full bg-[#feae2c] text-[#291800] flex items-center justify-center shadow-[4px_4px_0px_0px_#191d19] group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: 'FILL 1' }}>
                      play_arrow
                    </span>
                  </button>
                </div>
              </div>
              <div className="p-4 bg-[#803b3b]">
                <h4 className="text-xs font-bold uppercase">Official Broadcast</h4>
                <p className="text-sm font-mono">Main Stage: Finals</p>
              </div>
            </div>
          </div>
        </div>
        )}
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-4 pt-2 bg-[#e0e3de] border-t-4 border-[#191d19] shadow-[0px_-4px_0px_0px_rgba(0,0,0,1)] z-50">
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all" href="/">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] border-2 border-[#191d19] rounded-xl py-1 px-3 scale-110 transition-all" href="/lobby">
          <span className="material-symbols-outlined">videogame_asset</span>
          <span className="text-[10px] font-bold">Games</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all" href="/leaderboard">
          <span className="material-symbols-outlined">leaderboard</span>
          <span className="text-[10px] font-bold">Ranking</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all" href="#">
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
