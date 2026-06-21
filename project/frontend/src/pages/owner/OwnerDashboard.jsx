import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatsCard from '../../components/cards/StatsCard';
import BalanceChart from '../../components/charts/BalanceChart';
import ProfitLossChart from '../../components/charts/ProfitLossChart';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import useAuth from '../../hooks/useAuth';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recentPayments, setRecentPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, analyticsRes, paymentsRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/analytics'),
          api.get('/payments?limit=5'),
        ]);
        setStats(statsRes.data.stats);
        setAnalytics(analyticsRes.data);
        setRecentPayments(paymentsRes.data.payments || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const s = stats || {};
  const monthly = analytics?.monthlyData || [];

  const statCards = [
    { title: 'Monthly Income', value: formatCurrency(s.monthlyIncome), color: 'green', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 11l5-5m0 0l5 5m-5-5v12"/></svg> },
    { title: 'Monthly Expense', value: formatCurrency(s.monthlyExpense), color: 'red', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 13l-5 5m0 0l-5-5m5 5V6"/></svg> },
    { title: 'Net Profit', value: formatCurrency(s.monthlyProfit), color: (s.monthlyProfit || 0) >= 0 ? 'green' : 'red', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg> },
    { title: 'My Customers', value: s.totalCustomers || 0, color: 'blue', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg> },
  ];

  return (
    <DashboardLayout title="Owner Dashboard">
      {/* Welcome */}
      <motion.div className="glass-card rounded-xl p-5 mb-6 border border-accent-green/10" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-white font-semibold text-lg">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.fullName || user?.username}! 👋</h2>
            <p className="text-gray-500 text-sm mt-0.5">Here's your financial summary for {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-green/10 border border-accent-green/20">
            <span className="w-2 h-2 rounded-full bg-accent-green pulse-dot" />
            <span className="text-accent-green text-xs font-mono">Live Data</span>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((c, i) => (
          <StatsCard key={c.title} title={c.title} value={loading ? '...' : c.value} icon={c.icon} color={c.color} index={i} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="section-title mb-1">Balance Overview</h3>
          <p className="text-gray-600 text-xs font-mono mb-4">Income vs Expense trend</p>
          <BalanceChart data={monthly} />
        </motion.div>
        <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <h3 className="section-title mb-1">Profit / Loss</h3>
          <p className="text-gray-600 text-xs font-mono mb-4">Monthly net P&L</p>
          <ProfitLossChart data={monthly} />
        </motion.div>
      </div>

      {/* Recent Payments */}
      <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h3 className="section-title mb-4">Recent Payments</h3>
        {recentPayments.length === 0 ? (
          <p className="text-gray-600 text-sm text-center py-8 font-mono">No payments recorded yet</p>
        ) : (
          <div className="space-y-2">
            {recentPayments.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-dark-700 border border-dark-400">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-dark-600 border border-dark-400 flex items-center justify-center text-gray-400 text-xs">
                    {(p.payer?.fullName || p.payer?.username || '?')[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{p.payer?.fullName || p.payer?.username || `User #${p.userId}`}</p>
                    <p className="text-gray-600 text-xs capitalize">{p.type} · {p.month}/{p.year}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-accent-green font-mono font-semibold text-sm">{formatCurrency(p.amount)}</p>
                  <span className={p.status === 'paid' ? 'badge-green' : p.status === 'pending' ? 'badge-red' : 'badge-yellow'}>{p.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  );
};

export default OwnerDashboard;
