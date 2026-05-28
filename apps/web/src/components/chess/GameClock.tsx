'use client';

import { useEffect, useState } from 'react';

interface GameClockProps {
  timeMs: number;
  isActive: boolean;
  playerName?: string;
  isMyClock?: boolean;
}

export default function GameClock({ timeMs, isActive, playerName, isMyClock }: GameClockProps) {
  const [displayTime, setDisplayTime] = useState(timeMs);

  useEffect(() => {
    setDisplayTime(timeMs);
  }, [timeMs]);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setDisplayTime((prev) => Math.max(0, prev - 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive]);

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const isLowTime = displayTime < 30000;
  const isCriticalTime = displayTime < 10000;

  return (
    <div
      className={`px-4 py-2 rounded border-2 border-[#191d19] font-mono text-lg md:text-xl font-bold transition-all ${
        isMyClock
          ? 'bg-[#feae2c] text-[#291800]'
          : 'bg-[#191d19] text-white'
      } ${isActive && isCriticalTime ? 'animate-pulse bg-[#ba1a1a] text-white' : ''} ${
        isActive && isLowTime && !isCriticalTime ? 'bg-[#ba1a1a] text-white' : ''
      }`}
    >
      {formatTime(displayTime)}
    </div>
  );
}
