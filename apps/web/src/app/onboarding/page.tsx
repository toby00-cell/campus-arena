'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedUniversity, setSelectedUniversity] = useState<string | null>(null);

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      router.push('/');
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      router.push('/');
    }
  };

  const handleSkip = () => {
    router.push('/');
  };

  const renderStep1 = () => (
    <>
      {/* Progress Indicator */}
      <div className="w-full max-w-xs flex justify-between gap-2 mb-6">
        <div className="h-3 flex-grow bg-[#feae2c] border-2 border-[#191d19] rounded-full"></div>
        <div className="h-3 flex-grow bg-[#e0e3de] border-2 border-[#191d19] rounded-full"></div>
        <div className="h-3 flex-grow bg-[#e0e3de] border-2 border-[#191d19] rounded-full"></div>
        <div className="h-3 flex-grow bg-[#e0e3de] border-2 border-[#191d19] rounded-full"></div>
      </div>

      {/* Illustration Section */}
      <div className="relative w-full aspect-square max-h-[360px] mb-6 bg-[#f1f4ef] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#004328] to-[#0a5c3a]">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        <div className="relative z-10 p-8 flex flex-col items-center">
          <div className="relative">
            <div className="w-64 h-64 bg-gradient-to-br from-[#004328] to-[#0a5c3a] border-4 border-[#191d19] rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] grayscale opacity-40"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-[120px] text-[#ffddb4] drop-shadow-[4px_4px_0px_rgba(0,0,0,1)]" style={{ fontVariationSettings: 'FILL 1' }}>
                sports_esports
              </span>
            </div>
          </div>
        </div>
        <div className="absolute top-4 right-4 bg-[#feae2c] text-[#291800] px-3 py-1 border-2 border-[#191d19] text-xs font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rotate-12">
          STEP 1 / 4
        </div>
      </div>

      {/* Text Content */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl text-[#004328] uppercase tracking-tight">
          Represent Your <span className="text-[#feae2c]">Campus</span>
        </h2>
        <p className="text-lg text-[#404942] max-w-md mx-auto">
          Compete for your university and climb the national leaderboard. Earn prestige, glory, and academic honors in the arena.
        </p>
      </section>

      {/* Selection Placeholder */}
      <div className="w-full mt-6 grid grid-cols-1 gap-2">
        <div className="bg-[#ecefe9] border-2 border-[#191d19] p-4 flex items-center gap-4 hover:bg-[#8dd6ab] transition-colors cursor-pointer group active:translate-y-1">
          <div className="w-12 h-12 bg-[#191d19] flex items-center justify-center text-[#8dd6ab]">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1' }}>
              search
            </span>
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-[#004328] uppercase">Search Institution</p>
            <p className="text-xl font-mono">Select University</p>
          </div>
          <div className="ml-auto">
            <span className="material-symbols-outlined">chevron_right</span>
          </div>
        </div>
      </div>
    </>
  );

  const renderStep2 = () => (
    <>
      {/* Step Indicator */}
      <div className="flex gap-2 mb-4">
        <div className="w-8 h-2 bg-[#404942] rounded-full"></div>
        <div className="w-12 h-2 bg-[#004328] rounded-full"></div>
        <div className="w-8 h-2 bg-[#404942] opacity-30 rounded-full"></div>
        <div className="w-8 h-2 bg-[#404942] opacity-30 rounded-full"></div>
      </div>

      {/* Scoreboard Illustration Module */}
      <div className="w-full border-2 border-[#191d19] bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-2 mb-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#004328 1px, transparent 1px)', backgroundSize: '10px 10px' }}></div>
        <div className="relative z-10">
          <div className="bg-[#004328] text-white text-xs font-bold py-1 px-4 mb-2 inline-block border-2 border-[#191d19]" style={{ clipPath: 'polygon(0 0, 100% 0, 95% 100%, 5% 100%)' }}>
            LIVE UNIVERSITY RANKINGS
          </div>

          {/* Scoreboard Rows */}
          <div className="space-y-2">
            {/* Row 1: UNILAG */}
            <div className="flex items-center justify-between bg-[#ecefe9] p-2 border-2 border-[#191d19]">
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 rounded-full border-4 border-[#F5A623] overflow-hidden bg-white">
                  <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">UNI</div>
                </div>
                <div>
                  <p className="text-xl uppercase tracking-tight">UNILAG</p>
                  <p className="text-[10px] font-bold text-[#404942]">UNIVERSITY OF LAGOS</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-mono text-[#004328]">2,840</p>
                <div className="flex items-center justify-end text-[#004328] gap-1">
                  <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
                  <span className="text-sm font-mono">RANK #1</span>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="flex justify-center -my-2 relative z-20">
              <div className="bg-[#feae2c] text-[#291800] border-2 border-[#191d19] px-4 py-1 text-xs font-bold skew-x-[-10deg]">
                VS
              </div>
            </div>

            {/* Row 2: OAU */}
            <div className="flex items-center justify-between bg-[#ecefe9] p-2 border-2 border-[#191d19]">
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 rounded-full border-4 border-[#C0C0C0] overflow-hidden bg-white">
                  <div className="w-full h-full bg-[#d8dbd6] flex items-center justify-center text-xs font-bold">OAU</div>
                </div>
                <div>
                  <p className="text-xl uppercase tracking-tight">OAU</p>
                  <p className="text-[10px] font-bold text-[#404942]">OBAFEMI AWOLOWO UNIVERSITY</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-mono text-[#feae2c]">2,615</p>
                <div className="flex items-center justify-end text-[#404942] gap-1">
                  <span className="material-symbols-outlined text-[14px]">remove</span>
                  <span className="text-sm font-mono">RANK #2</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pulse Indicator */}
          <div className="mt-4 flex items-center gap-2 justify-center">
            <div className="w-2 h-2 bg-[#ba1a1a] rounded-full animate-pulse"></div>
            <span className="text-xs font-bold text-[#404942]">LIVE POINTS TALLYING...</span>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="text-center space-y-4">
        <h1 className="text-2xl md:text-3xl uppercase tracking-tighter text-[#191d19]">
          Dominate <span className="text-[#004328] underline decoration-4 underline-offset-4 decoration-[#feae2c]">the Boards</span>
        </h1>
        <p className="text-lg text-[#404942] px-2">
          From Chess to Whot!, prove your skill and earn ranking points for your department and faculty.
        </p>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] flex flex-col items-center">
      {/* Top Navigation Bar */}
      <header className="w-full bg-[#004328] flex justify-between items-center px-4 py-2 sticky top-0 z-50 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-b-4 border-[#191d19]">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-[#feae2c] border-2 border-[#191d19] flex items-center justify-center overflow-hidden">
            <span className="material-symbols-outlined text-[#291800]">school</span>
          </div>
          <h1 className="text-xl text-white tracking-tighter uppercase">CampusArena</h1>
        </div>
        <button
          onClick={handleSkip}
          className="text-xs font-bold text-white bg-[#feae2c] px-4 py-2 border-2 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none transition-all"
        >
          SKIP
        </button>
      </header>

      {/* Main Canvas */}
      <main className="flex-grow w-full max-w-2xl mx-auto px-4 flex flex-col items-center justify-center py-6 text-center">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && (
          <div className="text-center">
            <div className="flex gap-2 mb-4">
              <div className="w-8 h-2 bg-[#404942] rounded-full"></div>
              <div className="w-8 h-2 bg-[#404942] rounded-full"></div>
              <div className="w-12 h-2 bg-[#004328] rounded-full"></div>
              <div className="w-8 h-2 bg-[#404942] opacity-30 rounded-full"></div>
            </div>
            <h2 className="text-2xl md:text-3xl text-[#004328] uppercase tracking-tight mb-4">
              Choose Your <span className="text-[#feae2c]">Games</span>
            </h2>
            <p className="text-lg text-[#404942] max-w-md mx-auto mb-6">
              Select the games you want to compete in. You can always add more later.
            </p>
            <div className="grid grid-cols-2 gap-4 w-full max-w-md mx-auto">
              {['Chess', 'FIFA', 'Whot!', 'Draughts'].map((game) => (
                <button
                  key={game}
                  className="bg-white border-2 border-[#191d19] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-[#8dd6ab] transition-colors text-xl font-bold"
                >
                  {game}
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="text-center">
            <div className="flex gap-2 mb-4">
              <div className="w-8 h-2 bg-[#404942] rounded-full"></div>
              <div className="w-8 h-2 bg-[#404942] rounded-full"></div>
              <div className="w-8 h-2 bg-[#404942] rounded-full"></div>
              <div className="w-12 h-2 bg-[#004328] rounded-full"></div>
            </div>
            <div className="w-32 h-32 mx-auto mb-6 bg-[#feae2c] border-4 border-[#191d19] rounded-full flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <span className="material-symbols-outlined text-6xl text-[#291800]" style={{ fontVariationSettings: 'FILL 1' }}>
                check_circle
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl text-[#004328] uppercase tracking-tight mb-4">
              You're All Set!
            </h2>
            <p className="text-lg text-[#404942] max-w-md mx-auto mb-6">
              Your campus profile is ready. Start competing and climb the leaderboard!
            </p>
          </div>
        )}
      </main>

      {/* Navigation Footer */}
      <footer className="w-full p-4 bg-white border-t-4 border-[#191d19] sticky bottom-0 z-50">
        <div className="max-w-2xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          <button
            onClick={handleBack}
            className="w-full md:w-auto text-xs font-bold text-[#404942] py-2 px-8 hover:text-[#004328] transition-colors"
          >
            {step === 1 ? "I'LL DO THIS LATER" : 'BACK'}
          </button>
          <button
            onClick={handleNext}
            className="w-full md:w-64 bg-[#feae2c] text-[#291800] text-xl font-bold py-4 px-8 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all flex items-center justify-center gap-2 group"
          >
            {step === 4 ? 'GET STARTED' : 'NEXT STEP'}
            <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
          </button>
        </div>
      </footer>

      {/* Atmospheric Background Elements */}
      <div className="fixed top-20 -left-10 w-40 h-40 bg-[#8dd6ab]/20 rounded-full blur-[80px] -z-10"></div>
      <div className="fixed bottom-20 -right-10 w-40 h-40 bg-[#feae2c]/20 rounded-full blur-[80px] -z-10"></div>
    </div>
  );
}
