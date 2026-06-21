import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import IncomeChart from '../../components/charts/IncomeChart';
import ExpenseChart from '../../components/charts/ExpenseChart';
import BalanceChart from '../../components/charts/BalanceChart';
import ProfitLossChart from '../../components/charts/ProfitLossChart';
import CategoryDonut from '../../components/charts/CategoryDonut';
import YearOverYearChart from '../../components/charts/YearOverYearChart';
import PendingTrendChart from '../../components/charts/PendingTrendChart';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { downloadFromAPI } from '../../utils/csvExport';

const OwnerAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    api.get('/analytics').then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const monthly = data?.monthlyData || [];
  const s = data?.summary || {};
  const expenseByCategory = data?.expenseByCategory || [];
  const yoyData = data?.yoyData || [];
  const pendingTrend = data?.pendingTrend || [];

  const summaryCards = [
    { label: 'Total Income', val: formatCurrency(s.totalIncome), c: 'text-accent-green' },
    { label: 'Total Expense', val: formatCurrency(s.totalExpense), c: 'text-accent-red' },
    { label: 'Net Profit', val: formatCurrency(s.profit), c: (s.profit||0) >= 0 ? 'text-accent-green' : 'text-accent-red' },
    { label: 'Pending', val: formatCurrency(s.pendingAmount), c: 'text-yellow-400' },
  ];

  const tabs = ['overview', 'categories', 'comparison', 'pending'];

  return (
    <DashboardLayout title="Analytics">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">My Analytics</h1>
          <p className="text-gray-500 text-sm mt-0.5">Your financial performance overview</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => downloadFromAPI(api.get('/export/transactions', { responseType: 'blob' }), 'transactions.csv')} className="btn-secondary text-xs flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-lg bg-dark-700 w-fit">
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} className={`px-4 py-1.5 rounded-md text-xs font-mono capitalize transition-colors ${activeTab === t ? 'bg-dark-500 text-white' : 'text-gray-500 hover:text-white'}`}>{t}</button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {summaryCards.map((item, i) => (
          <motion.div key={item.label} className="glass-card rounded-xl p-4" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <p className="text-gray-600 text-xs font-mono mb-1">{item.label}</p>
            <p className={`text-xl font-bold font-display ${item.c}`}>{loading ? '...' : item.val}</p>
          </motion.div>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h3 className="section-title mb-1">Income Trend</h3>
            <p className="text-gray-600 text-xs font-mono mb-4">Monthly income collection</p>
            <IncomeChart data={monthly} />
          </motion.div>
          <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <h3 className="section-title mb-1">Expense Trend</h3>
            <p className="text-gray-600 text-xs font-mono mb-4">Monthly spending</p>
            <ExpenseChart data={monthly} />
          </motion.div>
          <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <h3 className="section-title mb-1">Balance Comparison</h3>
            <p className="text-gray-600 text-xs font-mono mb-4">Income vs Expense overlay</p>
            <BalanceChart data={monthly} />
          </motion.div>
          <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
            <h3 className="section-title mb-1">Profit / Loss</h3>
            <p className="text-gray-600 text-xs font-mono mb-4">Monthly P&L curve</p>
            <ProfitLossChart data={monthly} />
          </motion.div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="section-title mb-1">Expense by Category</h3>
            <p className="text-gray-600 text-xs font-mono mb-4">Where your money goes</p>
            <CategoryDonut data={expenseByCategory} />
          </motion.div>
        </div>
      )}

      {activeTab === 'comparison' && (
        <div className="grid grid-cols-1 gap-4">
          <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="section-title mb-1">Year-over-Year Income</h3>
            <p className="text-gray-600 text-xs font-mono mb-4">Comparing this year vs last year</p>
            <YearOverYearChart data={yoyData} />
          </motion.div>
        </div>
      )}

      {activeTab === 'pending' && (
        <div className="grid grid-cols-1 gap-4">
          <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="section-title mb-1">Pending Amount by Customer</h3>
            <p className="text-gray-600 text-xs font-mono mb-4">Who consistently pays late</p>
            <PendingTrendChart data={pendingTrend} />
          </motion.div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default OwnerAnalytics;
