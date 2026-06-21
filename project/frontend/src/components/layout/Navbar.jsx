import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api';

const Navbar = ({ onMenuClick, title }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (user) {
      api.get('/notifications').then(res => {
        setNotifications(res.data.notifications || []);
        setUnread(res.data.notifications?.filter(n => !n.isRead).length || 0);
      }).catch(() => {});
    }
  }, [user]);

  const markAllRead = async () => {
    await api.put('/notifications/read-all').catch(() => {});
    setNotifications(n => n.map(x => ({ ...x, isRead: true })));
    setUnread(0);
  };

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <header className="h-16 glass border-b border-dark-400 flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden text-gray-400 hover:text-white p-2 rounded-lg hover:bg-dark-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <div>
          <h2 className="text-white font-semibold text-sm">{title}</h2>
          <p className="text-gray-600 text-xs font-mono">{dateStr} · {timeStr}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Live indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark-700 border border-dark-400">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-green pulse-dot"></span>
          <span className="text-gray-400 text-xs font-mono">LIVE</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => setShowNotif(!showNotif)} className="relative p-2 text-gray-400 hover:text-white hover:bg-dark-600 rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-accent-red rounded-full text-white text-xs flex items-center justify-center font-bold">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          {showNotif && (
            <motion.div
              className="absolute right-0 top-12 w-80 glass-card rounded-xl border border-dark-400 overflow-hidden z-50"
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-dark-400">
                <span className="text-white font-semibold text-sm">Notifications</span>
                {unread > 0 && <button onClick={markAllRead} className="text-accent-green text-xs hover:underline">Mark all read</button>}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-8">No notifications</p>
                ) : notifications.map(n => (
                  <div key={n.id} className={`px-4 py-3 border-b border-dark-400 ${!n.isRead ? 'bg-dark-600' : ''}`}>
                    <p className="text-white text-sm font-medium">{n.title}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-green to-accent-blue flex items-center justify-center text-dark-900 font-bold text-sm">
          {(user?.fullName || user?.username || 'U')[0].toUpperCase()}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
