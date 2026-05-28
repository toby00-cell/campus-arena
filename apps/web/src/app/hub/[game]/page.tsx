'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get, post } from '@/lib/api';

interface HubMatch {
  id: string;
  player_1_name: string;
  player_2_name: string;
  player_1_university: string;
  player_2_university: string;
  status: 'pending' | 'in_progress' | 'completed' | 'disputed';
  result_proof_required: boolean;
  my_submission?: {
    claimed_winner_id: string;
    screenshot_url?: string;
  };
  opponent_submission?: {
    claimed_winner_id: string;
  };
}

interface HubResult {
  id: string;
  winner_name: string;
  loser_name: string;
  winner_university: string;
  loser_university: string;
  score: string;
  completed_at: string;
}

interface HubLeaderboard {
  rank: number;
  username: string;
  university: string;
  wins: number;
  losses: number;
  rating: number;
}

export default function GameHubPage({ params }: { params: { game: string } }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submittingMatchId, setSubmittingMatchId] = useState<string | null>(null);

  const { data: matches } = useQuery({
    queryKey: ['hub-matches', params.game],
    queryFn: () => get<HubMatch[]>(`/api/v1/hub/${params.game}/matches`),
  });

  const { data: results } = useQuery({
    queryKey: ['hub-results', params.game],
    queryFn: () => get<HubResult[]>(`/api/v1/hub/${params.game}/results`),
  });

  const { data: leaderboard } = useQuery({
    queryKey: ['hub-leaderboard', params.game],
    queryFn: () => get<HubLeaderboard[]>(`/api/v1/hub/${params.game}/leaderboard`),
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmitResult = async (matchId: string, winnerId: string) => {
    setSubmittingMatchId(matchId);
    try {
      const formData = new FormData();
      formData.append('winner_id', winnerId);
      if (selectedFile) {
        formData.append('screenshot', selectedFile);
      }

      await post(`/api/v1/matches/${matchId}/submit-result`, formData);
      setSelectedFile(null);
      // Refetch matches
    } catch (error) {
      console.error('Failed to submit result:', error);
    } finally {
      setSubmittingMatchId(null);
    }
  };

  const getGameDisplayName = (game: string) => {
    const names: Record<string, string> = {
      cod: 'CoD Mobile',
      freefire: 'Free Fire',
      pubg: 'PUBG Mobile',
      eafc: 'EA FC',
      efootball: 'eFootball',
    };
    return names[game] || game.toUpperCase();
  };

  const getGameGradient = (game: string) => {
    const gradients: Record<string, string> = {
      cod: 'from-[#1a1a2e] to-[#16213e]',
      freefire: 'from-[#ff6b35] to-[#f7931e]',
      pubg: 'from-[#f7931e] to-[#ff6b35]',
      eafc: 'from-[#00ff87] to-[#60efff]',
      efootball: 'from-[#0066ff] to-[#00ccff]',
    };
    return gradients[game] || 'from-[#004328] to-[#0a5c3a]';
  };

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

      <main className="max-w-7xl mx-auto px-4 md:px-10 py-8">
        {/* Game Banner */}
        <section className="relative w-full h-[300px] md:h-[400px] overflow-hidden bg-[#191d19] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] flex items-end px-4 md:px-10 pb-12 mb-8">
          <div className={`absolute inset-0 bg-gradient-to-br ${getGameGradient(params.game)} opacity-80`}></div>
          <div className="z-10 w-full max-w-4xl">
            <div className="inline-flex items-center gap-2 bg-[#feae2c] text-[#6b4500] px-3 py-1 mb-4 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19]">
              <span className="material-symbols-outlined text-sm">local_fire_department</span>
              <span className="text-xs font-bold uppercase tracking-widest">External Game Hub</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white uppercase leading-none mb-2">{getGameDisplayName(params.game)} HUB</h1>
            <p className="text-[#e0e3de] text-lg max-w-xl">
              Coordinate matches, submit results, and climb the leaderboard. Both players must submit results for confirmation.
            </p>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold uppercase mb-6 flex items-center gap-3">
            <span className="material-symbols-outlined text-[#feae2c]">info</span>
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] p-6">
              <div className="w-12 h-12 bg-[#004328] text-white rounded-full flex items-center justify-center text-2xl font-bold border-2 border-[#191d19] mb-4">1</div>
              <h3 className="text-xl font-bold mb-2 uppercase">Find Opponent</h3>
              <p className="text-[#404942]">Match with players from other universities through the CampusArena lobby.</p>
            </div>
            <div className="bg-white border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] p-6">
              <div className="w-12 h-12 bg-[#feae2c] text-[#6b4500] rounded-full flex items-center justify-center text-2xl font-bold border-2 border-[#191d19] mb-4">2</div>
              <h3 className="text-xl font-bold mb-2 uppercase">Play In-Game</h3>
              <p className="text-[#404942]">Take your match to the external game platform and compete fairly.</p>
            </div>
            <div className="bg-white border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] p-6">
              <div className="w-12 h-12 bg-[#ba1a1a] text-white rounded-full flex items-center justify-center text-2xl font-bold border-2 border-[#191d19] mb-4">3</div>
              <h3 className="text-xl font-bold mb-2 uppercase">Submit Result</h3>
              <p className="text-[#404942]">Both players submit the result with proof. Auto-confirm if matching, admin resolves disputes.</p>
            </div>
          </div>
        </section>

        {/* Active Matches */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold uppercase mb-6 flex items-center gap-3">
            <span className="material-symbols-outlined text-[#feae2c]">sports_esports</span>
            Active Matches
          </h2>
          <div className="space-y-4">
            {matches?.map((match) => (
              <div key={match.id} className="bg-white border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-[#ecefe9] border-2 border-[#191d19] flex items-center justify-center text-xs font-bold">
                        {match.player_1_university}
                      </div>
                      <span className="font-bold">{match.player_1_name}</span>
                    </div>
                    <span className="text-2xl font-bold text-[#707972]">VS</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{match.player_2_name}</span>
                      <div className="w-10 h-10 bg-[#ecefe9] border-2 border-[#191d19] flex items-center justify-center text-xs font-bold">
                        {match.player_2_university}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {match.status === 'disputed' && (
                      <span className="bg-[#ba1a1a] text-white text-xs font-bold px-3 py-1 border-2 border-[#191d19]">DISPUTED</span>
                    )}
                    {match.my_submission && !match.opponent_submission && (
                      <span className="bg-[#feae2c] text-[#6b4500] text-xs font-bold px-3 py-1 border-2 border-[#191d19]">WAITING FOR OPPONENT</span>
                    )}
                    {match.my_submission && match.opponent_submission && (
                      <span className="bg-[#004328] text-white text-xs font-bold px-3 py-1 border-2 border-[#191d19]">PENDING CONFIRMATION</span>
                    )}
                  </div>
                </div>

                {match.result_proof_required && !match.my_submission && (
                  <div className="border-t-2 border-[#e0e3de] pt-4">
                    <p className="text-sm font-bold text-[#707972] mb-3 uppercase">Submit Result (Both players must submit)</p>
                    
                    {/* Screenshot Upload */}
                    <div
                      className={`border-2 border-dashed p-6 text-center mb-4 cursor-pointer transition-all ${
                        isDragging ? 'border-[#004328] bg-[#a8f3c5]' : 'border-[#707972] hover:border-[#004328]'
                      }`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        id={`screenshot-${match.id}`}
                      />
                      <label htmlFor={`screenshot-${match.id}`} className="cursor-pointer">
                        <span className="material-symbols-outlined text-4xl text-[#707972] mb-2">cloud_upload</span>
                        <p className="text-sm text-[#404942]">
                          {selectedFile ? selectedFile.name : 'Drag & drop screenshot or click to browse'}
                        </p>
                      </label>
                    </div>

                    {/* Winner Selection */}
                    <div className="flex gap-4">
                      <button
                        onClick={() => handleSubmitResult(match.id, match.player_1_name)}
                        disabled={submittingMatchId === match.id}
                        className="flex-1 bg-[#004328] text-white border-2 border-[#191d19] px-4 py-3 text-sm font-bold shadow-[4px_4px_0px_0px_#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {match.player_1_name} Won
                      </button>
                      <button
                        onClick={() => handleSubmitResult(match.id, match.player_2_name)}
                        disabled={submittingMatchId === match.id}
                        className="flex-1 bg-[#004328] text-white border-2 border-[#191d19] px-4 py-3 text-sm font-bold shadow-[4px_4px_0px_0px_#191d19] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {match.player_2_name} Won
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {(!matches || matches.length === 0) && (
              <div className="bg-[#ecefe9] border-4 border-[#191d19] p-8 text-center">
                <span className="material-symbols-outlined text-6xl text-[#707972] mb-4">sports_esports</span>
                <p className="text-xl font-bold text-[#191d19] mb-2">No Active Matches</p>
                <p className="text-[#404942]">Find opponents in the lobby to start playing!</p>
              </div>
            )}
          </div>
        </section>

        {/* Recent Results */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold uppercase mb-6 flex items-center gap-3">
            <span className="material-symbols-outlined text-[#feae2c]">history</span>
            Recent Results
          </h2>
          <div className="bg-white border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] overflow-hidden">
            {results?.map((result) => (
              <div key={result.id} className="flex items-center justify-between p-4 border-b-2 border-[#e0e3de] last:border-b-0">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#004328] text-white flex items-center justify-center text-xs font-bold border-2 border-[#191d19]">
                      {result.winner_university}
                    </div>
                    <span className="font-bold text-[#004328]">{result.winner_name}</span>
                  </div>
                  <span className="text-sm font-mono text-[#707972]">{result.score}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#404942]">{result.loser_name}</span>
                    <div className="w-8 h-8 bg-[#ecefe9] flex items-center justify-center text-xs font-bold border-2 border-[#191d19]">
                      {result.loser_university}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[#707972]">{new Date(result.completed_at).toLocaleDateString()}</span>
              </div>
            ))}
            {(!results || results.length === 0) && (
              <div className="p-8 text-center text-[#404942]">No recent results</div>
            )}
          </div>
        </section>

        {/* Hub Leaderboard */}
        <section>
          <h2 className="text-2xl font-bold uppercase mb-6 flex items-center gap-3">
            <span className="material-symbols-outlined text-[#feae2c]">leaderboard</span>
            Top 10 {getGameDisplayName(params.game)} Leaderboard
          </h2>
          <div className="bg-white border-4 border-[#191d19] shadow-[4px_4px_0px_0px_#191d19] overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-4 bg-[#004328] text-white text-xs font-bold uppercase border-b-4 border-[#191d19]">
              <div className="col-span-1">Rank</div>
              <div className="col-span-4">Player</div>
              <div className="col-span-3">University</div>
              <div className="col-span-2">W/L</div>
              <div className="col-span-2">Rating</div>
            </div>
            {leaderboard?.map((player) => (
              <div
                key={player.rank}
                className={`grid grid-cols-12 gap-4 p-4 border-b-2 border-[#e0e3de] last:border-b-0 ${
                  player.rank <= 3 ? 'bg-[#ffddb4]' : ''
                }`}
              >
                <div className="col-span-1 flex items-center">
                  {player.rank === 1 && <span className="text-2xl">🥇</span>}
                  {player.rank === 2 && <span className="text-2xl">🥈</span>}
                  {player.rank === 3 && <span className="text-2xl">🥉</span>}
                  {player.rank > 3 && <span className="font-mono font-bold">#{player.rank}</span>}
                </div>
                <div className="col-span-4 flex items-center font-bold">{player.username}</div>
                <div className="col-span-3 flex items-center text-sm">{player.university}</div>
                <div className="col-span-2 flex items-center font-mono text-sm">
                  <span className="text-[#004328]">{player.wins}</span>
                  <span className="mx-1 text-[#707972]">/</span>
                  <span className="text-[#ba1a1a]">{player.losses}</span>
                </div>
                <div className="col-span-2 flex items-center font-mono font-bold text-[#004328]">{player.rating}</div>
              </div>
            ))}
            {(!leaderboard || leaderboard.length === 0) && (
              <div className="p-8 text-center text-[#404942]">No leaderboard data</div>
            )}
          </div>
        </section>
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
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all" href="/tournaments">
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
