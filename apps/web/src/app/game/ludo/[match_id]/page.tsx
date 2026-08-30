'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LudoGamePage({ params }: { params: { match_id: string } }) {
  const router = useRouter();

  // Redirect if match_id is 'find'
  useEffect(() => {
    if (params.match_id === 'find') {
      router.push('/game/ludo/find');
    }
  }, [params.match_id, router]);

  if (params.match_id === 'find') {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F7FAF5] flex flex-col items-center justify-center p-6">
      <div className="text-center">
        <div className="text-8xl mb-4">🎲</div>
        <h1 className="text-4xl font-bold text-[#835500] mb-2">LUDO</h1>
        <p className="text-xl text-[#404942] mb-4">Coming Soon</p>
        <div className="bg-white border-4 border-[#191d19] p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] max-w-md mx-auto">
          <p className="text-sm text-[#404942] mb-2">Match ID:</p>
          <p className="font-mono text-lg text-[#191d19] mb-4">{params.match_id}</p>
          <p className="text-xs text-[#404942]">
            The Ludo game interface is being built. Check back soon to roll the dice and race to the finish!
          </p>
        </div>
        <button
          onClick={() => router.push('/')}
          className="mt-6 px-6 py-3 bg-[#835500] text-white font-bold border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all uppercase"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
