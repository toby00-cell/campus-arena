'use client';

import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface NotificationCount {
  unread_count: number;
}

export default function BottomNav() {
  const pathname = usePathname();

  const { data: notificationData } = useQuery<NotificationCount>({
    queryKey: ['notification-count'],
    queryFn: () => get<NotificationCount>('/api/v1/users/me/notifications/count'),
  });

  const unreadCount = notificationData?.unread_count || 0;

  const navItems = [
    { path: '/', label: 'Home', icon: 'home' },
    { path: '/lobby', label: 'Games', icon: 'videogame_asset' },
    { path: '/leaderboard', label: 'Ranking', icon: 'leaderboard' },
    { path: '/tournaments', label: 'Events', icon: 'event' },
    { path: '/profile', label: 'Profile', icon: 'person' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full bg-[#e0e3de] flex justify-around items-center px-4 pb-4 pt-2 border-t-4 border-[#191d19] shadow-[0px_-4px_0px_0px_rgba(0,0,0,1)] z-50">
      {navItems.map((item) => (
        <a
          key={item.path}
          href={item.path}
          className={`flex flex-col items-center justify-center relative transition-all active:translate-y-1 ${
            isActive(item.path)
              ? 'bg-[#feae2c] text-[#291800] border-2 border-[#191d19] rounded-xl py-1 px-3 scale-110 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              : 'text-[#404942] opacity-70 hover:text-[#004328]'
          }`}
        >
          <span
            className="material-symbols-outlined"
            style={{
              fontVariationSettings: isActive(item.path) ? 'FILL 1' : 'FILL 0',
              fontSize: '24px',
            }}
          >
            {item.icon}
          </span>
          <span className="text-[10px] font-bold mt-1">{item.label}</span>
          {item.path === '/profile' && unreadCount > 0 && (
            <div className="absolute top-0 right-0 w-4 h-4 bg-[#ba1a1a] text-white text-[8px] font-bold rounded-full flex items-center justify-center border border-[#191d19]">
              {unreadCount > 9 ? '9+' : unreadCount}
            </div>
          )}
        </a>
      ))}
    </nav>
  );
}
