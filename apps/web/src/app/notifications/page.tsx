'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, del, patch } from '@/lib/api';

interface Notification {
  id: string;
  type: 'match_result' | 'tournament_start' | 'rank_change' | 'achievement' | 'dispute_resolved' | 'challenge_received' | 'tournament' | 'system';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  action_url: string | null;
  data?: {
    result?: 'win' | 'loss' | 'draw';
    rating_change?: number;
    new_rank?: number;
    old_rating?: number;
  };
}

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'challenge_received',
      title: 'CHALLENGE',
      message: 'User123 challenged you to a Chess match!',
      is_read: false,
      created_at: '2m ago',
      action_url: null,
    },
    {
      id: '2',
      type: 'rank_change',
      title: 'RANK UPDATE',
      message: 'You climbed to #12 in UNILAG rankings',
      is_read: false,
      created_at: '45m ago',
      action_url: null,
      data: { new_rank: 12, old_rating: 1850, rating_change: 42 },
    },
    {
      id: '3',
      type: 'tournament',
      title: 'TOURNAMENT',
      message: 'Quarter-finals for FIFA Weekly are now live',
      is_read: true,
      created_at: '1d ago',
      action_url: '/tournaments/1',
    },
    {
      id: '4',
      type: 'system',
      title: 'SYSTEM',
      message: 'Verification successful! You are now a certified Pro Gamer.',
      is_read: true,
      created_at: '1d ago',
      action_url: null,
    },
  ]);

  const clearAllMutation = useMutation({
    mutationFn: () => del('/api/v1/notifications/clear'),
    onSuccess: () => {
      setNotifications([]);
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => patch(`/api/v1/users/me/notifications/${id}/read`, {}),
    onSuccess: (data, id) => {
      setNotifications(notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleClearAll = () => {
    clearAllMutation.mutate();
  };

  const handleMarkAsRead = (id: string) => {
    if (!notifications.find((n) => n.id === id)?.is_read) {
      markAsReadMutation.mutate(id);
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'match_result':
        return { icon: 'emoji_events', filled: true, color: 'text-[#feae2c]' };
      case 'tournament_start':
        return { icon: 'flag', filled: false, color: 'text-[#004328]' };
      case 'rank_change':
        return { icon: 'trending_up', filled: true, color: 'text-[#feae2c]' };
      case 'achievement':
        return { icon: 'star', filled: true, color: 'text-[#feae2c]' };
      case 'dispute_resolved':
        return { icon: 'gavel', filled: false, color: 'text-[#ba1a1a]' };
      case 'challenge_received':
        return { icon: 'swords', filled: true, color: 'text-[#004328]' };
      case 'tournament':
        return { icon: 'trophy', filled: false, color: 'text-[#404942]' };
      case 'system':
        return { icon: 'verified', filled: false, color: 'text-[#404942]' };
      default:
        return { icon: 'notifications', filled: false, color: 'text-[#404942]' };
    }
  };

  const getNotificationStyle = (notification: Notification) => {
    if (!notification.is_read) {
      if (notification.type === 'challenge_received') {
        return 'bg-[#0a5c3a] text-[#89d2a7]';
      }
      if (notification.type === 'rank_change') {
        return 'bg-[#feae2c] text-[#6b4500]';
      }
      if (notification.type === 'match_result') {
        return notification.data?.result === 'win' ? 'bg-[#feae2c] text-[#6b4500]' : 'bg-[#ba1a1a] text-white';
      }
    }
    return 'bg-[#e6e9e4]';
  };

  const todayNotifications = notifications.filter((n) => n.created_at.includes('m') || n.created_at.includes('h'));
  const yesterdayNotifications = notifications.filter((n) => n.created_at.includes('d'));

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-24">
      {/* TopAppBar */}
      <header className="sticky top-0 w-full bg-[#f7faf5] border-b-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-50 flex justify-between items-center px-4 md:px-10 py-4">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[#004328]" style={{ fontSize: '28px' }}>
            sports_esports
          </span>
          <h1 className="text-2xl font-bold tracking-tighter text-[#004328] uppercase">NOTIFICATIONS</h1>
        </div>
        <button
          onClick={handleClearAll}
          className="flex items-center gap-2 bg-[#feae2c] border-2 border-[#191d19] py-2 px-4 rounded-xl text-xs font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:scale-95"
        >
          CLEAR ALL
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            delete_sweep
          </span>
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-4 md:px-0 py-8 space-y-6">
        {/* Section: Today */}
        {todayNotifications.length > 0 && (
          <div>
            <h2 className="text-xs font-bold mb-4 text-[#404942] flex items-center gap-2">
              <span className="w-8 h-[2px] bg-[#707972]"></span>
              TODAY
            </h2>
            <div className="space-y-4">
              {todayNotifications.map((notification) => {
                const icon = getNotificationIcon(notification.type);
                const style = getNotificationStyle(notification);
                const isUnread = !notification.is_read;

                return (
                  <div
                    key={notification.id}
                    onClick={() => handleMarkAsRead(notification.id)}
                    className={`border-3 border-[#191d19] ${style} p-4 flex gap-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer relative`}
                  >
                    <div className="bg-[#f7faf5] w-14 h-14 flex items-center justify-center shrink-0 border-2 border-[#191d19] rounded-lg">
                      <span
                        className={`material-symbols-outlined ${icon.color}`}
                        style={{ fontVariationSettings: icon.filled ? 'FILL 1' : 'FILL 0', fontSize: '32px' }}
                      >
                        {icon.icon}
                      </span>
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-bold">
                          {notification.type === 'challenge_received' && 'CHALLENGE'}
                          {notification.type === 'rank_change' && 'RANK UPDATE'}
                          {notification.type === 'match_result' && 'MATCH RESULT'}
                          {notification.type === 'tournament_start' && 'TOURNAMENT START'}
                          {notification.type === 'achievement' && 'ACHIEVEMENT'}
                          {notification.type === 'dispute_resolved' && 'DISPUTE RESOLVED'}
                          {notification.type === 'tournament' && 'TOURNAMENT'}
                          {notification.type === 'system' && 'SYSTEM'}
                        </span>
                        <span className="text-sm font-mono opacity-80">{notification.created_at}</span>
                      </div>
                      <p className="text-lg font-bold leading-tight">{notification.message}</p>
                      {notification.data?.rating_change && (
                        <p className="text-sm font-mono mt-1">
                          {notification.data.rating_change > 0 ? '+' : ''}{notification.data.rating_change} ELO
                        </p>
                      )}
                      {notification.type === 'challenge_received' && (
                        <div className="mt-3 flex gap-2">
                          <button className="bg-[#feae2c] text-[#6b4500] border-2 border-[#191d19] px-4 py-1 rounded text-[10px] font-bold">
                            ACCEPT
                          </button>
                          <button className="bg-[#f7faf5] text-[#191d19] border-2 border-[#191d19] px-4 py-1 rounded text-[10px] font-bold">
                            DECLINE
                          </button>
                        </div>
                      )}
                    </div>
                    {isUnread && (
                      <div className={`w-3 h-3 rounded-full mt-1 ${notification.type === 'challenge_received' ? 'bg-[#feae2c]' : 'bg-[#004328]'}`}></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Section: Yesterday */}
        {yesterdayNotifications.length > 0 && (
          <div>
            <h2 className="text-xs font-bold mb-4 text-[#404942] flex items-center gap-2">
              <span className="w-8 h-[2px] bg-[#707972]"></span>
              YESTERDAY
            </h2>
            <div className="space-y-4">
              {yesterdayNotifications.map((notification) => {
                const icon = getNotificationIcon(notification.type);

                return (
                  <div
                    key={notification.id}
                    className="border-3 border-[#191d19] bg-[#e6e9e4] p-4 flex gap-4 hover:bg-[#e0e3de] transition-all cursor-pointer opacity-80"
                  >
                    <div className="bg-[#f1f4ef] w-14 h-14 flex items-center justify-center shrink-0 border-2 border-[#191d19] rounded-lg">
                      <span className="material-symbols-outlined text-[#404942]" style={{ fontSize: '32px' }}>
                        {icon.icon}
                      </span>
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-bold text-[#404942]">
                          {notification.type === 'tournament' && 'TOURNAMENT'}
                          {notification.type === 'system' && 'SYSTEM'}
                        </span>
                        <span className="text-sm font-mono text-[#707972]">{notification.created_at}</span>
                      </div>
                      <p className="text-lg text-[#191d19]">{notification.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Section: Promotion/Ad (Bento style) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          <div className="border-3 border-[#191d19] bg-[#803b3b] text-[#3c070b] p-6 relative overflow-hidden h-48 flex flex-col justify-end shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="absolute inset-0 bg-gradient-to-br from-[#632526] to-[#803b3b] opacity-80"></div>
            <div className="relative z-10">
              <span className="bg-[#3c070b] text-[#ffaeab] text-[10px] font-bold px-2 py-1 mb-2 inline-block rounded">
                SPONSORED
              </span>
              <h3 className="text-xl font-bold text-white">ASUS ROG Nigerian University Tour Starts Oct 5!</h3>
            </div>
          </div>
          <div className="border-3 border-[#191d19] bg-[#004328] p-6 flex flex-col justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-start">
              <span className="material-symbols-outlined text-[#89d2a7]" style={{ fontSize: '48px' }}>
                bolt
              </span>
              <div className="text-right">
                <p className="text-xl font-mono text-white">500 XP</p>
                <p className="text-xs font-bold text-[#8dd6ab]">STREAK BONUS</p>
              </div>
            </div>
            <p className="text-base text-[#8dd6ab]">
              Maintain your 7-day login streak to unlock the "Campus Legend" avatar frame.
            </p>
          </div>
        </div>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full bg-[#e0e3de] flex justify-around items-center px-4 pb-4 pt-2 border-t-4 border-[#191d19] shadow-[0px_-4px_0px_0px_rgba(0,0,0,1)] z-50">
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all active:translate-y-1" href="/">
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>
            home
          </span>
          <span className="text-[10px] font-bold mt-1">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all active:translate-y-1" href="/lobby">
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>
            videogame_asset
          </span>
          <span className="text-[10px] font-bold mt-1">Games</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all active:translate-y-1" href="/leaderboard">
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>
            leaderboard
          </span>
          <span className="text-[10px] font-bold mt-1">Ranking</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#404942] opacity-70 hover:text-[#004328] transition-all active:translate-y-1" href="#">
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>
            event
          </span>
          <span className="text-[10px] font-bold mt-1">Events</span>
        </a>
        <a className="flex flex-col items-center justify-center bg-[#feae2c] text-[#291800] border-2 border-[#191d19] rounded-xl py-1 px-3 scale-110 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" href="/profile">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: 'FILL 1', fontSize: '24px' }}>
            person
          </span>
          <span className="text-[10px] font-bold mt-1">Profile</span>
        </a>
      </nav>
    </div>
  );
}
