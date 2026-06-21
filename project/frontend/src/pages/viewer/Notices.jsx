import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import { formatDate } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

const iconMap = {
  info: { icon: 'i', color: 'border-blue-500/20 bg-blue-500/5', badge: 'badge-blue' },
  warning: { icon: '!', color: 'border-yellow-500/20 bg-yellow-500/5', badge: 'badge-yellow' },
  success: { icon: '✓', color: 'border-green-500/20 bg-green-500/5', badge: 'badge-green' },
  due: { icon: '$', color: 'border-red-500/20 bg-red-500/5', badge: 'badge-red' },
};

const Notices = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPrefs, setShowPrefs] = useState(false);
  const [prefs, setPrefs] = useState(null);
  const [prefLoading, setPrefLoading] = useState(false);

  useEffect(() => {
    api.get('/notifications').then(r => {
      setNotifications(r.data.notifications || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`).catch(() => {});
    setNotifications(n => n.map(x => x.id === id ? { ...x, isRead: true } : x));
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all').catch(() => {});
    setNotifications(n => n.map(x => ({ ...x, isRead: true })));
  };

  const loadPrefs = async () => {
    try {
      const res = await api.get('/notifications/preferences');
      setPrefs(res.data.preferences);
    } catch {}
  };

  const openPrefs = () => {
    loadPrefs();
    setShowPrefs(true);
  };

  const savePrefs = async () => {
    setPrefLoading(true);
    try {
      const res = await api.put('/notifications/preferences', prefs);
      setPrefs(res.data.preferences);
      toast.success('Preferences saved');
      setShowPrefs(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setPrefLoading(false);
    }
  };

  const unread = notifications.filter(n => !n.isRead).length;

  return (
    <DashboardLayout title="Notices">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Notices & Alerts</h1>
          <p className="text-gray-500 text-sm mt-0.5">{unread} unread notification{unread !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={openPrefs} className="btn-secondary text-sm">Notification Settings</button>
          {unread > 0 && (
            <button onClick={markAllRead} className="btn-secondary text-sm">Mark all read</button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="shimmer h-20 rounded-xl" />)}</div>
      ) : notifications.length === 0 ? (
        <motion.div className="glass-card rounded-xl p-16 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="text-5xl mb-4">🔔</div>
          <p className="text-gray-500 font-mono text-sm">No notifications yet</p>
          <p className="text-gray-700 text-xs mt-1">You'll receive alerts about payments and updates here</p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n, i) => {
            const style = iconMap[n.type] || iconMap.info;
            return (
              <motion.div
                key={n.id}
                className={`glass-card rounded-xl p-5 border ${style.color} ${!n.isRead ? 'ring-1 ring-accent-green/20' : 'opacity-70'} cursor-pointer`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => !n.isRead && markRead(n.id)}
              >
                <div className="flex items-start gap-4">
                  <span className="text-2xl flex-shrink-0 mt-0.5">{style.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-white font-semibold">{n.title}</p>
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-accent-green flex-shrink-0" />}
                    </div>
                    <p className="text-gray-400 text-sm">{n.message}</p>
                    <p className="text-gray-600 text-xs font-mono mt-2">{formatDate(n.createdAt)}</p>
                  </div>
                  <span className={style.badge}>{n.type}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Notification Preferences Modal */}
      <Modal isOpen={showPrefs} onClose={() => setShowPrefs(false)} title="Notification Settings" size="md">
        {prefs ? (
          <div className="space-y-4">
            <p className="text-gray-400 text-sm">Choose how you want to receive notifications</p>

            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 rounded-lg bg-dark-700 border border-dark-400">
                <div>
                  <p className="text-white text-sm">Email Notifications</p>
                  <p className="text-gray-600 text-xs">Receive notifications via email</p>
                </div>
                <input type="checkbox" className="accent-accent-green w-5 h-5" checked={prefs.emailEnabled} onChange={e => setPrefs(p => ({ ...p, emailEnabled: e.target.checked }))} />
              </label>

              {prefs.emailEnabled && (
                <div>
                  <label className="label">Email Address</label>
                  <input type="email" className="input-field" value={prefs.email || ''} onChange={e => setPrefs(p => ({ ...p, email: e.target.value }))} placeholder="your@email.com" />
                </div>
              )}

              <label className="flex items-center justify-between p-3 rounded-lg bg-dark-700 border border-dark-400">
                <div>
                  <p className="text-white text-sm">Due Date Reminders</p>
                  <p className="text-gray-600 text-xs">Get reminded about pending payments</p>
                </div>
                <input type="checkbox" className="accent-accent-green w-5 h-5" checked={prefs.dueReminders} onChange={e => setPrefs(p => ({ ...p, dueReminders: e.target.checked }))} />
              </label>

              <label className="flex items-center justify-between p-3 rounded-lg bg-dark-700 border border-dark-400">
                <div>
                  <p className="text-white text-sm">Payment Confirmations</p>
                  <p className="text-gray-600 text-xs">Get notified when a payment is recorded</p>
                </div>
                <input type="checkbox" className="accent-accent-green w-5 h-5" checked={prefs.paymentConfirmations} onChange={e => setPrefs(p => ({ ...p, paymentConfirmations: e.target.checked }))} />
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowPrefs(false)} className="btn-secondary">Cancel</button>
              <button type="button" onClick={savePrefs} disabled={prefLoading} className="btn-primary">{prefLoading ? 'Saving...' : 'Save Preferences'}</button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-dark-400 border-t-accent-green rounded-full animate-spin" />
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default Notices;
