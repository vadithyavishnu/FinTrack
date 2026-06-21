import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import TransactionsTable from '../../components/tables/TransactionsTable';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { downloadFromAPI } from '../../utils/csvExport';

const FinanceOverview = () => {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadTransactions = useCallback(async (p) => {
    try {
      const res = await api.get('/transactions', { params: { page: p, limit: 10 } });
      return res.data;
    } catch {
      return { transactions: [], total: 0, pages: 1 };
    }
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [txRes, statsRes, txList] = await Promise.all([
        api.get('/analytics').then(r => r.data),
        api.get('/analytics/dashboard').then(r => r.data.stats),
        loadTransactions(1),
      ]);
      setSummary({ ...txRes.summary, ...statsRes });
      setTransactions(txList.transactions);
      setTotal(txList.total);
      setPages(txList.pages);
      setPage(1);
    } catch {}
    finally { setLoading(false); }
  };

  const goToPage = async (p) => {
    const data = await loadTransactions(p);
    setTransactions(data.transactions);
    setTotal(data.total);
    setPages(data.pages);
    setPage(p);
  };

  useEffect(() => { loadData(); }, []);

  const cards = summary ? [
    { label: 'Total Income', value: formatCurrency(summary.totalIncome), color: 'text-accent-green', border: 'border-green-500/20', bg: 'from-green-500/5' },
    { label: 'Total Expense', value: formatCurrency(summary.totalExpense), color: 'text-accent-red', border: 'border-red-500/20', bg: 'from-red-500/5' },
    { label: 'Net Balance', value: formatCurrency(summary.profit), color: (summary.profit||0) >= 0 ? 'text-accent-green' : 'text-accent-red', border: 'border-blue-500/20', bg: 'from-blue-500/5' },
    { label: 'Pending Amount', value: formatCurrency(summary.pendingAmount), color: 'text-yellow-400', border: 'border-yellow-500/20', bg: 'from-yellow-500/5' },
    { label: 'Monthly Income', value: formatCurrency(summary.monthlyIncome), color: 'text-accent-green', border: 'border-green-500/20', bg: 'from-green-500/5' },
    { label: 'Monthly Expense', value: formatCurrency(summary.monthlyExpense), color: 'text-accent-red', border: 'border-red-500/20', bg: 'from-red-500/5' },
  ] : [];

  return (
    <DashboardLayout title="Finance Overview">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">Finance Overview</h1>
          <p className="text-gray-500 text-sm mt-0.5">Complete financial summary</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => downloadFromAPI(api.get('/export/transactions', { responseType: 'blob' }), 'transactions.csv')} className="btn-secondary text-xs flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Export CSV
          </button>
          <button onClick={() => downloadFromAPI(api.get('/export/payments', { responseType: 'blob' }), 'payments.csv')} className="btn-secondary text-xs flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Payments CSV
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {loading ? [...Array(6)].map((_, i) => <div key={i} className="shimmer h-24 rounded-xl" />) :
          cards.map((c, i) => (
            <motion.div key={c.label} className={`glass-card rounded-xl p-5 border ${c.border} bg-gradient-to-br ${c.bg} to-transparent`} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <p className="text-gray-500 text-xs font-mono uppercase tracking-wide mb-2">{c.label}</p>
              <p className={`text-2xl font-bold font-display ${c.color}`}>{c.value}</p>
            </motion.div>
          ))
        }
      </div>

      {/* Transactions table */}
      <motion.div className="glass-card rounded-xl p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Transactions</h3>
          <span className="text-gray-600 text-xs font-mono">{total} records</span>
        </div>
        <TransactionsTable transactions={transactions} loading={loading} />
        {pages > 1 && (
          <div className="flex justify-center items-center gap-3 mt-5">
            <button disabled={page <= 1} onClick={() => goToPage(page - 1)} className="btn-ghost text-xs px-4 py-2 disabled:opacity-30">Previous</button>
            <span className="text-gray-500 text-xs font-mono">Page {page} of {pages}</span>
            <button disabled={page >= pages} onClick={() => goToPage(page + 1)} className="btn-ghost text-xs px-4 py-2 disabled:opacity-30">Next</button>
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  );
};

export default FinanceOverview;
