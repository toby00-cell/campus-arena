'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';

const GAME_CONFIG: Record<string, any> = {
  chess: {
    name: 'Chess', emoji: '♟️',
    color: '#0A5C3A', hasTimeControl: true,
    timeControls: ['1+0','3+0','5+0','10+0','15+10','30+0'],
  },
  whot: {
    name: 'Whot!', emoji: '🃏',
    color: '#8B0000', hasTimeControl: false,
  },
  ludo: {
    name: 'Ludo', emoji: '🎲',
    color: '#835500', hasTimeControl: false,
  },
};

export default function FindMatchPage() {
  const params = useParams();
  const type = params.type as string;
  const router = useRouter();
  const socketRef = useRef<Socket | null>(null);
  const [status, setStatus] = useState<'idle'|'searching'|'found'>('idle');
  const [timeControl, setTimeControl] = useState('5+0');
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');

  const config = GAME_CONFIG[type] || GAME_CONFIG.chess;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (status === 'searching') {
      interval = setInterval(() => setElapsed(e => e + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const startSearch = () => {
    setError('');
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.push('/login');
      return;
    }

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
    const socket = io(wsUrl, {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to game server');
      socket.emit('join_queue', {
        game_type: type,
        time_control: config.hasTimeControl ? timeControl : null,
      });
      setStatus('searching');
    });

    socket.on('connect_error', (err) => {
      console.error('Connection error:', err.message);
      setError('Cannot connect to game server. Is the API running?');
      setStatus('idle');
    });

    socket.on('queue_joined', (data: any) => {
      console.log('Queue joined:', data);
    });

    socket.on('game_started', (data: any) => {
      console.log('Game started:', data);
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
    `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

  return (
    <div className="min-h-screen bg-[#F7FAF5] flex flex-col 
                    items-center justify-center p-6">
      <div className="text-6xl mb-4">{config.emoji}</div>
      <h1 className="text-3xl font-bold mb-2" 
          style={{ color: config.color }}>
        {config.name}
      </h1>

      {error && (
        <div className="bg-red-100 border-2 border-red-500 text-red-700 
                        px-4 py-2 mb-4 text-sm font-bold">
          {error}
        </div>
      )}

      {status === 'idle' && (
        <div className="w-full max-w-sm space-y-4 mt-6">
          {config.hasTimeControl && (
            <div>
              <p className="font-bold uppercase text-xs tracking-wider mb-2">
                Time Control
              </p>
              <div className="grid grid-cols-3 gap-2">
                {config.timeControls.map((tc: string) => (
                  <button key={tc}
                    onClick={() => setTimeControl(tc)}
                    className={`py-2 border-2 border-black font-bold text-sm
                      transition-all
                      ${timeControl === tc
                        ? 'text-white shadow-none translate-x-0.5 translate-y-0.5'
                        : 'bg-white text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                      }`}
                    style={timeControl === tc 
                      ? { backgroundColor: config.color } 
                      : {}}>
                    {tc}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button onClick={startSearch}
            className="w-full py-4 text-white font-bold text-lg 
                       border-4 border-black uppercase
                       shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
                       hover:translate-x-1 hover:translate-y-1 
                       hover:shadow-none transition-all"
            style={{ backgroundColor: config.color }}>
            FIND MATCH
          </button>

          <button onClick={() => router.back()}
            className="w-full py-3 bg-white text-black font-bold 
                       border-2 border-black uppercase
                       hover:bg-gray-100 transition-colors">
            BACK
          </button>
        </div>
      )}

      {status === 'searching' && (
        <div className="text-center mt-8 space-y-6">
          <div className="w-20 h-20 border-8 border-gray-200 rounded-full 
                          mx-auto animate-spin"
               style={{ borderTopColor: config.color }} />
          <div>
            <p className="text-xl font-bold">Finding opponent...</p>
            <p className="text-4xl font-mono mt-2" 
               style={{ color: config.color }}>
              {formatTime(elapsed)}
            </p>
          </div>
          <p className="text-sm text-gray-500">
            Searching for a {config.name} player near your rating
          </p>
          <button onClick={cancelSearch}
            className="py-2 px-8 bg-red-500 text-white font-bold 
                       border-2 border-black uppercase
                       hover:bg-red-600 transition-colors">
            CANCEL
          </button>
        </div>
      )}

      {status === 'found' && (
        <div className="text-center mt-8 space-y-4">
          <div className="text-5xl">🎮</div>
          <p className="text-2xl font-bold" style={{ color: config.color }}>
            Opponent found!
          </p>
          <p className="text-gray-500">Starting game...</p>
        </div>
      )}
    </div>
  );
}
