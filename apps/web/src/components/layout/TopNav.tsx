'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';

interface NotificationCount {
  unread_count: number;
}

interface User {
  id: string;
  username: string;
  university_name?: string;
  university_short_name?: string;
  avatar_url?: string;
}

export default function TopNav() {
  const { data: notificationData } = useQuery<NotificationCount>({
    queryKey: ['notification-count'],
    queryFn: () => get<NotificationCount>('/api/v1/users/me/notifications/count'),
  });

  const { data: user } = useQuery<User>({
    queryKey: ['user'],
    queryFn: () => get<User>('/api/v1/users/me'),
  });

  const unreadCount = notificationData?.unread_count || 0;

  return (
    <header className="sticky top-0 w-full bg-[#f7faf5] z-50 border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex justify-between items-center px-4 md:px-10 py-4">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold tracking-tighter text-[#004328]">CAMPUSARENA</h1>
      </div>
      <div className="flex items-center gap-4">
        {/* University Badge */}
        {user?.university_short_name && (
          <a
            href={`/university/${user.university_name?.toLowerCase().replace(/\s+/g, '-')}`}
            className="hidden md:flex items-center gap-2 bg-[#ecefe9] border-2 border-[#191d19] px-4 py-2 hover:bg-[#e0e3de] transition-all"
          >
            <div className="w-8 h-8 bg-[#004328] text-white flex items-center justify-center text-xs font-bold border border-[#191d19]">
              {user.university_short_name}
            </div>
            <span className="text-sm font-bold">{user.university_name}</span>
          </a>
        )}
        
        {/* Notification Bell */}
        <a
          href="/notifications"
          className="relative flex items-center justify-center w-10 h-10 border-2 border-[#191d19] hover:bg-[#ecefe9] transition-all"
        >
          <span className="material-symbols-outlined text-[#004328]">notifications</span>
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#ba1a1a] text-white text-[10px] font-bold rounded-full flex items-center justify-center border border-[#191d19]">
              {unreadCount > 9 ? '9+' : unreadCount}
            </div>
          )}
        </a>

        {/* User Avatar */}
        <a
          href="/profile"
          className="w-10 h-10 border-2 border-[#191d19] bg-[#ecefe9] overflow-hidden hover:bg-[#e0e3de] transition-all"
        >
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#004328] font-bold">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
          )}
        </a>
      </div>
    </header>
  );
}
