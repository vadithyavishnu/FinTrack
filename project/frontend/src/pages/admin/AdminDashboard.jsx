import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatsCard from '../../components/cards/StatsCard';
import BalanceChart from '../../components/charts/BalanceChart';
import ProfitLossChart from '../../components/charts/ProfitLossChart';
import IncomeChart from '../../components/charts/IncomeChart';
import ExpenseChart from '../../components/charts/ExpenseChart';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { motion } from 'framer-motion';

const icons = {
  income: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 11l5-5m0 0l5 5m-5-5v12"/></svg>,
  expense: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 13l-5 5m0 0l-5-5m5 5V6"/></svg>,
  profit: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>,
  users: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>,
  pending: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>,
  owners: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>,
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, analyticsRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/analytics'),
        ]);
        setStats(statsRes.data.stats);
        setAnalytics(analyticsRes.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const s = stats || {};
  const monthlyData = analytics?.monthlyData || [];

  return (
    <DashboardLayout title="Admin Dashboard">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <StatsCard title="Monthly Income" value={loading ? '...' : formatCurrency(s.monthlyIncome)} icon={icons.income} color="green" index={0} />
        <StatsCard title="Monthly Expense" value={loading ? '...' : formatCurrency(s.monthlyExpense)} icon={icons.expense} color="red" index={1} />
        <StatsCard title="Net Profit" value={loading ? '...' : formatCurrency(s.monthlyProfit)} icon={icons.profit} color={s.monthlyProfit >= 0 ? 'green' : 'red'} index={2} />
        <StatsCard title="Total Customers" value={loading ? '...' : s.totalCustomers || 0} icon={icons.users} color="blue" index={3} />
        <StatsCard title="Total Owners" value={loading ? '...' : s.totalOwners || 0} icon={icons.owners} color="purple" index={4} />
        <StatsCard title="Pending Dues" value={loading ? '...' : s.pendingPayments || 0} subtitle="This month" icon={icons.pending} color="gold" index={5} />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="section-title mb-1">Income Trend</h3>
          <p className="text-gray-600 text-xs font-mono mb-4">Last 12 months</p>
          <IncomeChart data={monthlyData} />
        </motion.div>
        <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <h3 className="section-title mb-1">Expense Trend</h3>
          <p className="text-gray-600 text-xs font-mono mb-4">Last 12 months</p>
          <ExpenseChart data={monthlyData} />
        </motion.div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3 className="section-title mb-1">Balance Overview</h3>
          <p className="text-gray-600 text-xs font-mono mb-4">Income vs Expense</p>
          <BalanceChart data={monthlyData} />
        </motion.div>
        <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <div className="flex items-center justify-between mb-1">
            <h3 className="section-title">Profit / Loss</h3>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1 text-accent-green"><span className="w-2 h-2 rounded-full bg-accent-green" /> Profit</span>
              <span className="flex items-center gap-1 text-accent-red"><span className="w-2 h-2 rounded-full bg-accent-red" /> Loss</span>
            </div>
          </div>
          <p className="text-gray-600 text-xs font-mono mb-4">Net P&amp;L per month</p>
          <ProfitLossChart data={monthlyData} />
        </motion.div>
      </div>

      {/* Summary */}
      {analytics?.summary && (
        <motion.div className="glass-card rounded-xl p-5 mt-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <h3 className="section-title mb-4">All-Time Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Income', val: formatCurrency(analytics.summary.totalIncome), color: 'text-accent-green' },
              { label: 'Total Expense', val: formatCurrency(analytics.summary.totalExpense), color: 'text-accent-red' },
              { label: 'Net Profit', val: formatCurrency(analytics.summary.profit), color: analytics.summary.profit >= 0 ? 'text-accent-green' : 'text-accent-red' },
              { label: 'Users', val: analytics.summary.totalUsers, color: 'text-blue-400' },
               { label: 'Pending Dues', val: analytics.summary.pendingPayments, color: 'text-yellow-400' },
              { label: 'Pending Amount', val: formatCurrency(analytics.summary.pendingAmount), color: 'text-yellow-400' },
            ].map(({ label, val, color }) => (
              <div key={label} className="text-center p-3 bg-dark-700 rounded-lg border border-dark-400">
                <p className="text-gray-600 text-xs font-mono mb-1">{label}</p>
                <p className={`text-lg font-bold font-display ${color}`}>{val}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
