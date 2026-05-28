'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface Tournament {
  id: string;
  name: string;
  game_type: string;
  prize_pool: number;
  participant_count: number;
  status: string;
}

interface BracketMatch {
  id: string;
  tournament_id: string;
  round: string;
  match_number: number;
  player_1_id: string;
  player_2_id: string;
  player_1_name: string;
  player_2_name: string;
  player_1_university: string;
  player_2_university: string;
  player_1_score: number | null;
  player_2_score: number | null;
  winner_id: string | null;
  status: 'upcoming' | 'live' | 'completed';
  scheduled_time: string | null;
}

export default function TournamentBracketPage({ params }: { params: { id: string } }) {
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

  const { data: tournament } = useQuery({
    queryKey: ['tournament', params.id],
    queryFn: () => get<Tournament>(`/api/v1/tournaments/${params.id}`),
  });

  const { data: bracketMatches, refetch } = useQuery({
    queryKey: ['bracket', params.id],
    queryFn: () => get<BracketMatch[]>(`/api/v1/tournaments/${params.id}/bracket`),
    enabled: !!tournament,
  });

  // Auto-refresh every 30 seconds when tournament is in_progress
  useEffect(() => {
    if (tournament?.status === 'in_progress') {
      const interval = setInterval(() => {
        refetch();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [tournament?.status, refetch]);

  const mockMatches: BracketMatch[] = [
    // Quarter Finals
    {
      id: '1',
      tournament_id: params.id,
      round: 'quarter',
      match_number: 1,
      player_1_id: '1',
      player_2_id: '2',
      player_1_name: 'UI SPARTANS',
      player_2_name: 'UNILAG MARINES',
      player_1_university: 'UIS',
      player_2_university: 'ULM',
      player_1_score: 2,
      player_2_score: 1,
      winner_id: '1',
      status: 'completed',
      scheduled_time: null,
    },
    {
      id: '2',
      tournament_id: params.id,
      round: 'quarter',
      match_number: 2,
      player_1_id: '3',
      player_2_id: '4',
      player_1_name: 'OAU GIANTS',
      player_2_name: 'UNN LIONS',
      player_1_university: 'OAU',
      player_2_university: 'UNN',
      player_1_score: 0,
      player_2_score: 2,
      winner_id: '4',
      status: 'completed',
      scheduled_time: null,
    },
    {
      id: '3',
      tournament_id: params.id,
      round: 'quarter',
      match_number: 3,
      player_1_id: '5',
      player_2_id: '6',
      player_1_name: 'LASU BLAZERS',
      player_2_name: 'ABU KINGS',
      player_1_university: 'LSB',
      player_2_university: 'ABU',
      player_1_score: 2,
      player_2_score: 0,
      winner_id: '5',
      status: 'completed',
      scheduled_time: null,
    },
    {
      id: '4',
      tournament_id: params.id,
      round: 'quarter',
      match_number: 4,
      player_1_id: '7',
      player_2_id: '8',
      player_1_name: 'COVENANT HAWKS',
      player_2_name: 'FUTA TIGERS',
      player_1_university: 'COV',
      player_2_university: 'FTA',
      player_1_score: 1,
      player_2_score: 2,
      winner_id: '8',
      status: 'completed',
      scheduled_time: null,
    },
    // Semi Finals
    {
      id: '5',
      tournament_id: params.id,
      round: 'semi',
      match_number: 1,
      player_1_id: '1',
      player_2_id: '4',
      player_1_name: 'UI SPARTANS',
      player_2_name: 'UNN LIONS',
      player_1_university: 'UIS',
      player_2_university: 'UNN',
      player_1_score: 8,
      player_2_score: 6,
      winner_id: null,
      status: 'live',
      scheduled_time: null,
    },
    {
      id: '6',
      tournament_id: params.id,
      round: 'semi',
      match_number: 2,
      player_1_id: '5',
      player_2_id: '8',
      player_1_name: 'LASU BLAZERS',
      player_2_name: 'FUTA TIGERS',
      player_1_university: 'LSB',
      player_2_university: 'FTA',
      player_1_score: null,
      player_2_score: null,
      winner_id: null,
      status: 'upcoming',
      scheduled_time: '16:30',
    },
  ];

  const quarterFinals = mockMatches.filter((m) => m.round === 'quarter');
  const semiFinals = mockMatches.filter((m) => m.round === 'semi');

  const showToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 3000);
  };

  const renderMatch = (match: BracketMatch, isLive = false) => {
    const isWinner = (playerId: string) => match.winner_id === playerId;

    return (
      <div
        key={match.id}
        className={`group cursor-pointer border-2 border-[#191d19] p-2 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] hover:translate-y-[-4px] transition-transform ${
          isLive ? 'bg-[#0a5c3a] border-4 scale-105 animate-[pulse-ring_2s_cubic-bezier(0.4,0,0.6,1)_infinite] z-10 relative' : 'bg-[#f7faf5]'
        }`}
      >
        <div className={`flex items-center justify-between p-2 border-b-2 mb-2 ${isLive ? 'bg-white/10 border-white/20' : 'bg-[#f1f4ef] border-[#191d19]'}`}>
          <span className="text-sm font-mono text-[#707972]">
            {isLive ? 'LIVE NOW • MAP 2' : match.status === 'upcoming' ? `UPCOMING • ${match.scheduled_time}` : `MATCH #${match.match_number.toString().padStart(2, '0')}`}
          </span>
          {isLive ? (
            <span className="text-xs font-bold text-[#feae2c]">ROUND 14/25</span>
          ) : match.status === 'completed' ? (
            <span className="text-xs font-bold text-[#004328]">COMPLETED</span>
          ) : (
            <span className="material-symbols-outlined text-[#004328]">notifications_active</span>
          )}
        </div>
        <div className="space-y-1">
          <div
            className={`flex items-center justify-between p-2 border-2 border-[#191d19] ${
              isWinner(match.player_1_id)
                ? isLive
                  ? 'bg-white text-[#004328]'
                  : 'bg-[#0a5c3a] text-white'
                : 'bg-[#f7faf5] text-[#191d19] opacity-60'
            }`}
          >
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 border flex items-center justify-center text-[10px] font-bold ${
                  isLive ? 'border-2 border-[#004328] bg-[#004328] text-white' : 'border-[#191d19]'
                }`}
              >
                {match.player_1_university}
              </div>
              <span className="text-base font-bold">{match.player_1_name}</span>
            </div>
            <span className="text-xl font-mono">{match.player_1_score ?? '-'}</span>
          </div>
          <div
            className={`flex items-center justify-between p-2 border-2 border-[#191d19] ${
              isWinner(match.player_2_id)
                ? isLive
                  ? 'bg-white text-[#004328]'
                  : 'bg-[#0a5c3a] text-white'
                : 'bg-[#f7faf5] text-[#191d19] opacity-60'
            }`}
          >
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 border flex items-center justify-center text-[10px] font-bold ${
                  isLive ? 'border-2 border-[#004328] bg-[#004328] text-white' : 'border-[#191d19]'
                }`}
              >
                {match.player_2_university}
              </div>
              <span className="text-base font-bold">{match.player_2_name}</span>
            </div>
            <span className="text-xl font-mono">{match.player_2_score ?? '-'}</span>
          </div>
        </div>
        {isLive && (
          <div className="mt-2 text-center">
            <button className="w-full py-2 bg-[#feae2c] text-[#6b4500] text-xs font-bold border-2 border-[#191d19] active:translate-x-[2px] active:translate-y-[2px]">
              WATCH STREAM
            </button>
          </div>
        )}
        {match.status === 'completed' && (
          <div className="mt-2 text-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-[10px] font-bold text-[#004328] underline">VIEW RESULTS</span>
          </div>
        )}
        {match.status === 'upcoming' && (
          <div className="mt-2 text-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-[10px] font-bold text-[#004328] underline uppercase">SET REMINDER</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] overflow-x-hidden">
      {/* Top Navigation Bar */}
      <header className="w-full top-0 sticky z-50 bg-[#f7faf5] border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] flex justify-between items-center px-4 md:px-10 py-2">
        <div className="flex items-center gap-2">
          <button className="flex items-center justify-center w-10 h-10 border-2 border-[#191d19] bg-[#ecefe9] hover:bg-[#0a5c3a] hover:text-[#89d2a7] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-xl font-bold uppercase tracking-tighter text-[#004328] hidden md:block">
            {tournament?.name || 'VALORANT VARSITY OPEN'} - BRACKET
          </h1>
          <h1 className="text-xl font-bold uppercase tracking-tighter text-[#004328] md:hidden">BRACKET</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 text-[#404942] hover:bg-[#0a5c3a] transition-all">
            <span className="material-symbols-outlined">notifications</span>
          </button>
        </div>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto px-4 md:px-10 pt-4 pb-20">
        {/* Tournament Header Card */}
        <section className="mb-6 p-4 bg-[#feae2c] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-[#6b4500] bg-white/20 px-2 py-1 inline-block w-max mb-1">CURRENT TOURNAMENT</span>
            <h2 className="text-2xl md:text-3xl font-bold uppercase text-[#6b4500]">NIGERIAN VARSITY SERIES</h2>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1 text-[#6b4500]">
                <span className="material-symbols-outlined text-[18px]">groups</span>
                <span className="text-sm font-mono">16 Universities</span>
              </div>
              <div className="w-1 h-1 bg-[#6b4500] rounded-full"></div>
              <div className="flex items-center gap-1 text-[#6b4500]">
                <span className="material-symbols-outlined text-[18px]">emoji_events</span>
                <span className="text-sm font-mono">₦2,500,000 Prize Pool</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="bg-[#191d19] text-white p-3 border-2 border-[#191d19]">
              <span className="block text-[10px] font-bold">NEXT MATCH</span>
              <span className="block text-xl font-mono">14:00 GMT+1</span>
            </div>
            <div className="bg-[#004328] text-white p-3 border-2 border-[#191d19] animate-[pulse-ring_2s_cubic-bezier(0.4,0,0.6,1)_infinite]">
              <span className="block text-[10px] font-bold">LIVE NOW</span>
              <span className="block text-xl font-mono">SF: MATCH A</span>
            </div>
          </div>
        </section>

        {/* Bracket Container */}
        <div className="w-full overflow-x-auto pb-6">
          <div className="min-w-[1000px] grid grid-cols-3 gap-5 relative py-4">
            {/* Column 1: Quarter Finals */}
            <div className="flex flex-col justify-around gap-8">
              <h3 className="text-xs font-bold text-[#707972] text-center border-b-2 border-[#707972] pb-2 mb-4">QUARTER-FINALS</h3>
              {quarterFinals.map((match) => (
                <div key={match.id} className="relative">
                  {renderMatch(match)}
                </div>
              ))}
            </div>

            {/* Column 2: Semi Finals */}
            <div className="flex flex-col justify-around gap-4">
              <h3 className="text-xs font-bold text-[#707972] text-center border-b-2 border-[#707972] pb-2 mb-4">SEMI-FINALS</h3>
              {semiFinals.map((match, index) => (
                <div key={match.id} className="relative">
                  {/* Connector */}
                  <div className="absolute -left-12 top-[-20%] h-[140%] w-12 border-y-2 border-r-2 border-[#191d19] pointer-events-none hidden md:block"></div>
                  {renderMatch(match, match.status === 'live')}
                </div>
              ))}
            </div>

            {/* Column 3: Grand Finals */}
            <div className="flex flex-col justify-center">
              <h3 className="text-xs font-bold text-[#feae2c] text-center border-b-2 border-[#feae2c] pb-2 mb-4">GRAND FINALS</h3>
              <div className="relative">
                {/* Connector */}
                <div className="absolute -left-12 top-[50%] w-12 border-t-2 border-[#191d19] pointer-events-none hidden md:block"></div>
                <div className="bg-[#191d19] p-1 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(25,29,25,1)]">
                  <div className="bg-[#feae2c] p-4 border-2 border-[#191d19] flex flex-col items-center gap-4">
                    <span className="text-xs font-bold text-[#6b4500] bg-white/30 px-3 py-1">SUNDAY 20:00 GMT+1</span>
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-24 h-24 bg-white/20 rounded-full border-4 border-dashed border-white/50 flex items-center justify-center">
                        <span className="material-symbols-outlined text-4xl text-white/50" style={{ fontVariationSettings: 'FILL 1' }}>
                          emoji_events
                        </span>
                      </div>
                      <h4 className="text-2xl font-bold text-[#6b4500] text-center leading-tight">TO BE DETERMINED</h4>
                    </div>
                    <button className="w-full py-3 bg-[#191d19] text-white text-sm font-bold border-2 border-[#191d19] active:translate-x-[2px] active:translate-y-[2px]">
                      PREDICT WINNER
                    </button>
                  </div>
                </div>
                {/* Trophy Decoration */}
                <div className="absolute -top-16 left-1/2 -translate-x-1/2 flex flex-col items-center">
                  <div className="w-12 h-12 bg-[#feae2c] flex items-center justify-center rounded-full border-2 border-[#191d19] mb-1">
                    <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: 'FILL 1' }}>
                      stars
                    </span>
                  </div>
                  <span className="text-[10px] font-bold bg-[#feae2c] text-white px-2">LEGENDARY TIER</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Actions & Info */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)]">
            <h4 className="text-xl font-bold mb-2 uppercase border-b-2 border-[#191d19] pb-2">TOURNAMENT RULES</h4>
            <ul className="space-y-4 text-base text-[#404942]">
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[#004328] shrink-0">check_circle</span>
                <span>Best of 3 (Bo3) matches for Quarter & Semi-Finals.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[#004328] shrink-0">check_circle</span>
                <span>Best of 5 (Bo5) for Grand Finals.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[#004328] shrink-0">check_circle</span>
                <span>Official Valorant Masters Map Pool.</span>
              </li>
            </ul>
          </div>
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(25,29,25,1)] overflow-hidden relative">
            <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#004328] to-[#632526] opacity-20"></div>
            <div className="relative z-10 flex flex-col h-full justify-between">
              <h4 className="text-xl font-bold mb-2 uppercase border-b-2 border-[#191d19] pb-2">STADIUM VIEW</h4>
              <p className="text-base text-[#404942] mb-4">Watch the finals live at the UNILAG Indoor Sports Hall.</p>
              <button className="w-full bg-[#004328] text-white py-3 text-sm font-bold border-2 border-[#191d19] active:translate-x-[2px] active:translate-y-[2px]">
                GET TICKETS
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Toast Notification */}
      <div
        className={`fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#191d19] text-white px-4 py-2 border-2 border-[#8dd6ab] z-[100] transition-all flex items-center gap-2 ${
          toast.show ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
        }`}
      >
        <span className="material-symbols-outlined text-[#8dd6ab]">check_circle</span>
        <span className="text-xs font-bold">{toast.message}</span>
      </div>

      {/* Bottom Navigation Bar (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center bg-[#f7faf5] py-2 px-4 border-t-4 border-[#191d19] z-50">
        <div className="flex flex-col items-center justify-center text-[#404942] py-1 px-3">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-bold">Home</span>
        </div>
        <div className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] border-2 border-[#191d19] py-1 px-3 rounded-full active:scale-95 transition-transform">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
            sports_esports
          </span>
          <span className="text-[10px] font-bold">Games</span>
        </div>
        <div className="flex flex-col items-center justify-center text-[#404942] py-1 px-3">
          <span className="material-symbols-outlined">leaderboard</span>
          <span className="text-[10px] font-bold">Ranking</span>
        </div>
        <div className="flex flex-col items-center justify-center text-[#404942] py-1 px-3">
          <span className="material-symbols-outlined">event</span>
          <span className="text-[10px] font-bold">Events</span>
        </div>
        <div className="flex flex-col items-center justify-center text-[#404942] py-1 px-3">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold">Profile</span>
        </div>
      </nav>
    </div>
  );
}
