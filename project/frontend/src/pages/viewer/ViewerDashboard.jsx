import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PendingCard from '../../components/cards/PendingCard';
import { getMyFinance } from '../../services/paymentService';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';
import useAuth from '../../hooks/useAuth';

const ViewerDashboard = () => {
  const { user } = useAuth();
  const [financeData, setFinanceData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyFinance().then(r => setFinanceData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const finance = financeData?.finance;
  const recentPayments = financeData?.payments?.slice(0, 5) || [];

  return (
    <DashboardLayout title="My Dashboard">
      {/* Welcome */}
      <motion.div className="glass-card rounded-xl p-5 mb-6 border border-accent-green/10" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-white font-semibold text-lg">Hello, {user?.fullName || user?.username}! 👋</h2>
            <p className="text-gray-500 text-sm mt-0.5">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          {finance?.pending > 0 && (
            <motion.div
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-900/20 border border-red-500/30"
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <svg className="w-4 h-4 text-accent-red" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              <span className="text-accent-red text-xs font-mono font-semibold">Due: {formatCurrency(finance.pending)}</span>
            </motion.div>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Finance card */}
        <div>
          {loading ? (
            <div className="shimmer rounded-xl h-64" />
          ) : (
            <PendingCard finance={finance} />
          )}
        </div>

        {/* My dues breakdown */}
        <motion.div className="glass-card rounded-xl p-5 border border-dark-400" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <h3 className="section-title mb-4">Monthly Dues</h3>
          {loading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="shimmer h-14 rounded-lg" />)}</div>
          ) : (
            <div className="space-y-3">
              {[
                { label: 'Monthly Rent', amount: finance?.monthlyRent, left: finance?.rentLeft, icon: '🏠', color: 'border-blue-500/20 bg-blue-500/5' },
                { label: 'Current Bill', amount: finance?.currentBill, left: finance?.billLeft, icon: '⚡', color: 'border-yellow-500/20 bg-yellow-500/5' },
                { label: 'Maintenance', amount: finance?.maintenance, left: finance?.maintenanceLeft, icon: '🔧', color: 'border-orange-500/20 bg-orange-500/5' },
              ].map(({ label, amount, left, icon, color }) => amount > 0 && (
                <div key={label} className={`p-4 rounded-lg border ${color} flex items-center justify-between`}>
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{icon}</span>
                    <div>
                      <p className="text-white text-sm font-medium">{label}</p>
                      <p className="text-gray-500 text-xs">Total: {formatCurrency(amount)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-mono font-bold text-sm ${left > 0 ? 'text-accent-red' : 'text-accent-green'}`}>
                      {left > 0 ? `${formatCurrency(left)} left` : '✓ Cleared'}
                    </p>
                  </div>
                </div>
              ))}
              {!finance?.monthlyRent && !finance?.currentBill && !finance?.maintenance && (
                <p className="text-gray-600 text-sm text-center py-6 font-mono">No dues configured yet</p>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent payments */}
      {recentPayments.length > 0 && (
        <motion.div className="glass-card rounded-xl p-5 mt-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="section-title mb-4">Recent Payments</h3>
          <div className="space-y-2">
            {recentPayments.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-dark-700 border border-dark-400">
                <div className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${p.status === 'paid' ? 'bg-accent-green' : p.status === 'pending' ? 'bg-accent-red' : 'bg-yellow-400'}`} />
                  <div>
                    <p className="text-white text-sm capitalize">{p.type} payment</p>
                    <p className="text-gray-600 text-xs font-mono">{p.month}/{p.year} · {formatDate(p.paidOn)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-mono font-semibold text-sm ${p.status === 'paid' ? 'text-accent-green' : 'text-accent-red'}`}>{formatCurrency(p.amount)}</p>
                  <span className={p.status === 'paid' ? 'badge-green' : p.status === 'pending' ? 'badge-red' : 'badge-yellow'}>{p.status}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </DashboardLayout>
  );
};

export default ViewerDashboard;
