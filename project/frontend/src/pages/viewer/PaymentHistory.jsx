import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PaymentsTable from '../../components/tables/PaymentsTable';
import { getPayments } from '../../services/paymentService';
import { formatCurrency } from '../../utils/formatCurrency';
import { downloadCSV } from '../../utils/csvExport';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMonth, setFilterMonth] = useState('');

  const totals = {
    paid: payments.filter(p => p.status === 'paid').reduce((s, p) => s + parseFloat(p.amount), 0),
    pending: payments.filter(p => p.status === 'pending').reduce((s, p) => s + parseFloat(p.amount), 0),
  };

  useEffect(() => {
    setLoading(true);
    getPayments({ page, limit: 10, status: filterStatus || undefined, month: filterMonth || undefined })
      .then(r => {
        setPayments(r.data.payments);
        setTotal(r.data.total);
        setPages(r.data.pages);
      })
      .catch(() => toast.error('Failed to load payments'))
      .finally(() => setLoading(false));
  }, [page, filterStatus, filterMonth]);

  const handleExportCSV = () => {
    const data = payments.map(p => ({
      ID: p.id,
      Amount: p.amount,
      Type: p.type,
      Status: p.status,
      Month: p.month,
      Year: p.year,
      'Paid On': p.paidOn ? new Date(p.paidOn).toLocaleDateString() : '',
      Reference: p.reference || '',
    }));
    downloadCSV(data, 'payments.csv');
  };

  return (
    <DashboardLayout title="Payment History">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">Payment History</h1>
          <p className="text-gray-500 text-sm mt-0.5">All your payment records</p>
        </div>
        <button onClick={handleExportCSV} className="btn-secondary text-xs flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          Export CSV
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <motion.div className="glass-card rounded-xl p-4 border border-green-500/20" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-gray-500 text-xs font-mono mb-1">Total Paid</p>
          <p className="text-accent-green text-xl font-bold font-display">{formatCurrency(totals.paid)}</p>
        </motion.div>
        <motion.div className="glass-card rounded-xl p-4 border border-red-500/20" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <p className="text-gray-500 text-xs font-mono mb-1">Total Pending</p>
          <p className="text-accent-red text-xl font-bold font-display">{formatCurrency(totals.pending)}</p>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-xl p-4 mb-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="label">Status</label>
            <select className="input-field" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
              <option value="">All</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
            </select>
          </div>
          <div>
            <label className="label">Month</label>
            <select className="input-field" value={filterMonth} onChange={e => { setFilterMonth(e.target.value); setPage(1); }}>
              <option value="">All Months</option>
              {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
                <option key={i} value={i+1}>{m}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={() => { setFilterStatus(''); setFilterMonth(''); setPage(1); }} className="btn-secondary w-full text-sm">Clear</button>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-5">
        <PaymentsTable payments={payments} loading={loading} />
        {pages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-400">
            <span className="text-gray-500 text-xs font-mono">Page {page} of {pages} · {total} records</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">← Prev</button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PaymentHistory;
