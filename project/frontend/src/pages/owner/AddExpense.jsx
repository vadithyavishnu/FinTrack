import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/common/Modal';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';

const defaultForm = { title: '', amount: '', category: 'other', date: new Date().toISOString().split('T')[0], description: '' };

const categories = ['maintenance', 'utilities', 'repairs', 'salary', 'purchase', 'other'];
const catColors = { maintenance: 'text-yellow-400', utilities: 'text-blue-400', repairs: 'text-orange-400', salary: 'text-purple-400', purchase: 'text-cyan-400', other: 'text-gray-400' };

const AddExpense = () => {
  const [expenses, setExpenses] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [filterCat, setFilterCat] = useState('');

  const loadExpenses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/expenses', { params: { page, limit: 10, category: filterCat || undefined } });
      setExpenses(res.data.expenses);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch { toast.error('Failed to load expenses'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadExpenses(); }, [page, filterCat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.amount) { toast.error('Title and amount required'); return; }
    setSubmitting(true);
    try {
      await api.post('/expenses', form);
      toast.success('Expense added');
      setShowAdd(false);
      setForm(defaultForm);
      loadExpenses();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      toast.success('Expense deleted');
      loadExpenses();
    } catch { toast.error('Failed to delete'); }
  };

  const totalAmount = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);

  return (
    <DashboardLayout title="Expenses">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">Expense Tracker</h1>
          <p className="text-gray-500 text-sm mt-0.5">{total} expense records</p>
        </div>
        <button onClick={() => { setForm(defaultForm); setShowAdd(true); }} className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add Expense
        </button>
      </div>

      {/* Summary + Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div className="glass-card rounded-xl p-4 border border-red-500/10">
          <p className="text-gray-500 text-xs font-mono mb-1">Total on this page</p>
          <p className="text-accent-red text-2xl font-bold font-display">{formatCurrency(totalAmount)}</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <label className="label">Filter by Category</label>
          <select className="input-field" value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
      </div>

      {/* Expenses list */}
      <div className="glass-card rounded-xl p-5">
        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="shimmer h-16 rounded-lg" />)}</div>
        ) : expenses.length === 0 ? (
          <p className="text-gray-600 text-sm text-center py-12 font-mono">No expenses recorded yet</p>
        ) : (
          <div className="space-y-2">
            {expenses.map((exp, i) => (
              <motion.div key={exp.id} className="flex items-center gap-4 p-4 rounded-lg bg-dark-700 border border-dark-400 hover:border-accent-red/20 transition-colors" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                <div className="w-10 h-10 rounded-lg bg-red-900/20 border border-red-500/20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-accent-red" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 13l-5 5m0 0l-5-5m5 5V6"/></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{exp.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs font-mono capitalize ${catColors[exp.category] || 'text-gray-500'}`}>{exp.category}</span>
                    <span className="text-gray-700">·</span>
                    <span className="text-gray-600 text-xs font-mono">{formatDate(exp.date)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-accent-red font-mono font-bold">{formatCurrency(exp.amount)}</p>
                  <button onClick={() => handleDelete(exp.id)} className="text-gray-600 hover:text-accent-red text-xs mt-1 transition-colors">Delete</button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-400">
            <span className="text-gray-500 text-xs font-mono">Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">← Prev</button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Expense" size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title <span className="text-accent-red">*</span></label>
            <input type="text" placeholder="Electricity bill, Repair work..." className="input-field" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Amount (₹) <span className="text-accent-red">*</span></label>
              <input type="number" placeholder="0" className="input-field" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input-field" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Date</label>
              <input type="date" className="input-field" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea placeholder="Optional details..." className="input-field h-20 resize-none" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Adding...' : 'Add Expense'}</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default AddExpense;
