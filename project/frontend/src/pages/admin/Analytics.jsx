import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import IncomeChart from '../../components/charts/IncomeChart';
import ExpenseChart from '../../components/charts/ExpenseChart';
import BalanceChart from '../../components/charts/BalanceChart';
import ProfitLossChart from '../../components/charts/ProfitLossChart';
import CategoryDonut from '../../components/charts/CategoryDonut';
import YearOverYearChart from '../../components/charts/YearOverYearChart';
import PendingTrendChart from '../../components/charts/PendingTrendChart';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { downloadFromAPI } from '../../utils/csvExport';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    api.get('/analytics').then(res => { setData(res.data); }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const monthly = data?.monthlyData || [];
  const s = data?.summary || {};
  const expenseByCategory = data?.expenseByCategory || [];
  const yoyData = data?.yoyData || [];
  const pendingTrend = data?.pendingTrend || [];

  const summaryCards = [
    { label: 'Total Income', value: formatCurrency(s.totalIncome), color: 'text-accent-green', borderColor: 'border-green-500/20' },
    { label: 'Total Expense', value: formatCurrency(s.totalExpense), color: 'text-accent-red', borderColor: 'border-red-500/20' },
    { label: 'Net Profit', value: formatCurrency(s.profit), color: s.profit >= 0 ? 'text-accent-green' : 'text-accent-red', borderColor: 'border-blue-500/20' },
    { label: 'Total Users', value: s.totalUsers || 0, color: 'text-blue-400', borderColor: 'border-blue-500/20' },
    { label: 'Pending Count', value: s.pendingPayments || 0, color: 'text-yellow-400', borderColor: 'border-yellow-500/20' },
    { label: 'Pending Amount', value: formatCurrency(s.pendingAmount), color: 'text-yellow-400', borderColor: 'border-yellow-500/20' },
  ];

  const tabs = ['overview', 'categories', 'comparison', 'pending'];

  return (
    <DashboardLayout title="Analytics">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">System Analytics</h1>
          <p className="text-gray-500 text-sm mt-0.5">Full system financial overview</p>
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

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
        {summaryCards.map((c, i) => (
          <motion.div key={c.label} className={`glass-card rounded-xl p-4 border ${c.borderColor}`} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <p className="text-gray-600 text-xs font-mono mb-1">{c.label}</p>
            <p className={`text-xl font-bold font-display ${c.color}`}>{loading ? '...' : c.value}</p>
          </motion.div>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h3 className="section-title mb-1">Monthly Income</h3>
              <p className="text-gray-600 text-xs font-mono mb-4">Last 12 months collection</p>
              <IncomeChart data={monthly} />
            </motion.div>
            <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              <h3 className="section-title mb-1">Monthly Expenses</h3>
              <p className="text-gray-600 text-xs font-mono mb-4">Last 12 months spending</p>
              <ExpenseChart data={monthly} />
            </motion.div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <h3 className="section-title mb-1">Income vs Expense</h3>
              <p className="text-gray-600 text-xs font-mono mb-4">Comparative analysis</p>
              <BalanceChart data={monthly} />
            </motion.div>
            <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
              <h3 className="section-title mb-1">Profit / Loss Curve</h3>
              <p className="text-gray-600 text-xs font-mono mb-4">Net P&L trend</p>
              <ProfitLossChart data={monthly} />
            </motion.div>
          </div>
        </>
      )}

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="section-title mb-1">Expense by Category</h3>
            <p className="text-gray-600 text-xs font-mono mb-4">Where money is spent</p>
            <CategoryDonut data={expenseByCategory} />
          </motion.div>
        </div>
      )}

      {activeTab === 'comparison' && (
        <div className="grid grid-cols-1 gap-4">
          <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="section-title mb-1">Year-over-Year Income</h3>
            <p className="text-gray-600 text-xs font-mono mb-4">Current year vs last year comparison</p>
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

export default Analytics;
