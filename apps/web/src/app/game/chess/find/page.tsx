'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';

const TIME_CONTROLS = [
  { label: '5 min', value: '5+0', desc: 'Blitz' },
  { label: '10 min', value: '10+0', desc: 'Rapid' },
  { label: '15 min', value: '15+0', desc: 'Rapid' },
  { label: '20 min', value: '20+0', desc: 'Rapid' },
  { label: '30 min', value: '30+0', desc: 'Classical' },
];

export default function ChessFindPage() {
  const type = 'chess';
  const router = useRouter();
  const socketRef = useRef<Socket | null>(null);
  const [status, setStatus] = useState<'idle' | 'searching' | 'found'>('idle');
  const [timeControl, setTimeControl] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (status === 'searching') {
      interval = setInterval(() => setElapsed(e => e + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  useEffect(() => {
    return () => { socketRef.current?.disconnect(); };
  }, []);

  const startSearch = () => {
    if (!timeControl) {
      setError('Please select a time control first');
      return;
    }
    setError('');
    const token = localStorage.getItem('access_token');
    if (!token) { router.push('/login'); return; }

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
    const socket = io(wsUrl, {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_queue', { game_type: type, time_control: timeControl });
      setStatus('searching');
    });

    socket.on('connect_error', (err) => {
      setError('Cannot connect to game server. Is the API running?');
      setStatus('idle');
    });

    socket.on('game_started', (data: any) => {
      setStatus('found');
      socket.disconnect();
      router.push(`/game/${type}/${data.match_id}`);
    });

    socket.on('error', (err: any) => {
      setError(err.message || 'An error occurred');
      setStatus('idle');
    });
  };

  const cancelSearch = () => {
    socketRef.current?.emit('leave_queue');
    socketRef.current?.disconnect();
    setStatus('idle');
    setElapsed(0);
  };

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="min-h-screen bg-[#F7FAF5] flex flex-col items-center justify-center p-6">
      <div className="text-6xl mb-4">♟️</div>
      <h1 className="text-3xl font-bold mb-1 text-[#0A5C3A]">Chess</h1>
      <p className="text-sm text-gray-500 mb-6">Select a time control to start</p>

      {error && (
        <div className="bg-red-100 border-2 border-red-500 text-red-700 px-4 py-2 mb-4 text-sm font-bold w-full max-w-sm text-center">
          {error}
        </div>
      )}

      {status === 'idle' && (
        <div className="w-full max-w-sm space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {TIME_CONTROLS.map((tc) => (
              <button
                key={tc.value}
                onClick={() => { setTimeControl(tc.value); setError(''); }}
                className={`flex justify-between items-center px-4 py-3 border-2 font-bold text-sm transition-all
                  ${timeControl === tc.value
                    ? 'bg-[#0A5C3A] text-white border-black shadow-none translate-x-0.5 translate-y-0.5'
                    : 'bg-white text-black border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none'
                  }`}
              >
                <span className="text-lg">{tc.label}</span>
                <span className={`text-xs px-2 py-0.5 rounded ${timeControl === tc.value ? 'bg-white text-[#0A5C3A]' : 'bg-gray-100 text-gray-500'}`}>
                  {tc.desc}
                </span>
              </button>
            ))}
          </div>

          <button
            onClick={startSearch}
            disabled={!timeControl}
            className={`w-full py-4 font-bold text-lg border-4 border-black uppercase transition-all
              ${timeControl
                ? 'bg-[#0A5C3A] text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none cursor-pointer'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed border-gray-400'
              }`}
          >
            {timeControl ? `FIND MATCH — ${TIME_CONTROLS.find(t => t.value === timeControl)?.label}` : 'SELECT TIME FIRST'}
          </button>

          <button
            onClick={() => router.back()}
            className="w-full py-3 bg-white text-black font-bold border-2 border-black uppercase hover:bg-gray-100 transition-colors"
          >
            BACK
          </button>
        </div>
      )}

      {status === 'searching' && (
        <div className="text-center mt-8 space-y-6">
          <div className="w-20 h-20 border-8 border-gray-200 rounded-full mx-auto animate-spin"
            style={{ borderTopColor: '#0A5C3A' }} />
          <div>
            <p className="text-xl font-bold">Finding opponent...</p>
            <p className="text-sm text-gray-500 mt-1">
              {TIME_CONTROLS.find(t => t.value === timeControl)?.label} · {TIME_CONTROLS.find(t => t.value === timeControl)?.desc}
            </p>
            <p className="text-4xl font-mono mt-2 text-[#0A5C3A]">{formatTime(elapsed)}</p>
          </div>
          <button onClick={cancelSearch}
            className="py-2 px-8 bg-red-500 text-white font-bold border-2 border-black uppercase hover:bg-red-600">
            CANCEL
          </button>
        </div>
      )}

      {status === 'found' && (
        <div className="text-center mt-8 space-y-4">
          <div className="text-5xl">🎮</div>
          <p className="text-2xl font-bold text-[#0A5C3A]">Opponent found!</p>
          <p className="text-gray-500">Starting game...</p>
        </div>
      )}
    </div>
  );
}
