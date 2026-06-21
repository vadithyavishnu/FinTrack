import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PaymentsTable from '../../components/tables/PaymentsTable';
import Modal from '../../components/common/Modal';
import { getAllUsers } from '../../services/userService';
import { addPayment, addBulkPayments, getPayments } from '../../services/paymentService';
import { formatCurrency } from '../../utils/formatCurrency';

const now = new Date();
const defaultForm = { userId: '', amount: '', type: 'rent', status: 'paid', month: now.getMonth() + 1, year: now.getFullYear(), notes: '', reference: '' };

const AddPayment = () => {
  const [payments, setPayments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Bulk mode state
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [bulkForm, setBulkForm] = useState({ type: 'rent', status: 'paid', month: now.getMonth() + 1, year: now.getFullYear(), amount: '', notes: '' });

  const loadPayments = async () => {
    setLoading(true);
    try {
      const res = await getPayments({ page, limit: 10, month: filterMonth || undefined, year: filterYear || undefined, status: filterStatus || undefined });
      setPayments(res.data.payments);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch { toast.error('Failed to load payments'); }
    finally { setLoading(false); }
  };

  const loadCustomers = async () => {
    try {
      const res = await getAllUsers({ limit: 1000 });
      setCustomers(res.data.users);
    } catch {}
  };

  useEffect(() => { loadPayments(); }, [page, filterMonth, filterYear, filterStatus]);
  useEffect(() => { loadCustomers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.userId || !form.amount) { toast.error('Customer and amount are required'); return; }
    setSubmitting(true);
    try {
      await addPayment(form);
      toast.success('Payment recorded successfully!');
      setShowAdd(false);
      setForm(defaultForm);
      loadPayments();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to record payment'); }
    finally { setSubmitting(false); }
  };

  const toggleUser = (id) => {
    setSelectedUsers(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (selectedUsers.length === 0) { toast.error('Select at least one customer'); return; }
    if (!bulkForm.amount && !bulkForm.amount !== '') { toast.error('Amount is required'); return; }
    setSubmitting(true);
    try {
      const payments = selectedUsers.map(userId => ({
        userId, amount: bulkForm.amount, type: bulkForm.type,
        status: bulkForm.status, month: parseInt(bulkForm.month), year: parseInt(bulkForm.year),
        notes: bulkForm.notes,
      }));
      const res = await addBulkPayments({ payments });
      toast.success(`${res.data.count} payments recorded!`);
      setShowBulk(false);
      setSelectedUsers([]);
      setBulkForm({ type: 'rent', status: 'paid', month: now.getMonth() + 1, year: now.getFullYear(), amount: '', notes: '' });
      loadPayments();
    } catch (err) { toast.error(err.response?.data?.message || 'Bulk payment failed'); }
    finally { setSubmitting(false); }
  };

  const selectedCustomer = customers.find(c => c.id == form.userId);

  return (
    <DashboardLayout title="Payments">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">Payment Management</h1>
          <p className="text-gray-500 text-sm mt-0.5">{total} payment records</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setShowBulk(true); setSelectedUsers([]); }} className="btn-secondary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            Bulk Payment
          </button>
          <button onClick={() => { setForm(defaultForm); setShowAdd(true); }} className="btn-primary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Record Payment
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-xl p-4 mb-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="label">Month</label>
            <select className="input-field" value={filterMonth} onChange={e => { setFilterMonth(e.target.value); setPage(1); }}>
              <option value="">All Months</option>
              {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Year</label>
            <select className="input-field" value={filterYear} onChange={e => { setFilterYear(e.target.value); setPage(1); }}>
              <option value="">All Years</option>
              {[2022,2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input-field" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
              <option value="">All Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={() => { setFilterMonth(''); setFilterYear(''); setFilterStatus(''); setPage(1); }} className="btn-secondary w-full text-sm">Clear Filters</button>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-5">
        <PaymentsTable payments={payments} loading={loading} />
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

      {/* Add Payment Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Record Payment" size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Customer <span className="text-accent-red">*</span></label>
            <select className="input-field" value={form.userId} onChange={e => setForm(p => ({ ...p, userId: e.target.value }))}>
              <option value="">Select customer</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.fullName || c.username} — {c.username}</option>)}
            </select>
          </div>

          {selectedCustomer && (
            <motion.div className="p-3 rounded-lg bg-dark-700 border border-dark-400 text-xs" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
              <p className="text-gray-500 font-mono mb-2">Monthly Dues for {selectedCustomer.fullName || selectedCustomer.username}:</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center"><p className="text-gray-600">Rent</p><p className="text-white font-mono">{formatCurrency(selectedCustomer.monthlyRent)}</p></div>
                <div className="text-center"><p className="text-gray-600">Bill</p><p className="text-white font-mono">{formatCurrency(selectedCustomer.currentBill)}</p></div>
                <div className="text-center"><p className="text-gray-600">Maintenance</p><p className="text-white font-mono">{formatCurrency(selectedCustomer.maintenance)}</p></div>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Amount (₹) <span className="text-accent-red">*</span></label>
              <input type="number" placeholder="0" className="input-field" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input-field" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                <option value="rent">Rent</option>
                <option value="bill">Bill</option>
                <option value="maintenance">Maintenance</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input-field" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
              </select>
            </div>
            <div>
              <label className="label">Month</label>
              <select className="input-field" value={form.month} onChange={e => setForm(p => ({ ...p, month: e.target.value }))}>
                {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => <option key={i} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Year</label>
              <input type="number" className="input-field" value={form.year} onChange={e => setForm(p => ({ ...p, year: e.target.value }))} />
            </div>
            <div>
              <label className="label">Reference No.</label>
              <input type="text" placeholder="UPI/Cash/Ref" className="input-field" value={form.reference} onChange={e => setForm(p => ({ ...p, reference: e.target.value }))} />
            </div>
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea placeholder="Optional notes..." className="input-field h-20 resize-none" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Recording...' : 'Record Payment'}</button>
          </div>
        </form>
      </Modal>

      {/* Bulk Payment Modal */}
      <Modal isOpen={showBulk} onClose={() => setShowBulk(false)} title="Bulk Payment" size="lg">
        <form onSubmit={handleBulkSubmit} className="space-y-4">
          <div>
            <label className="label">Select Customers</label>
            <div className="max-h-48 overflow-y-auto grid grid-cols-2 gap-2 p-2 rounded-lg bg-dark-700 border border-dark-400">
              {customers.map(c => (
                <label key={c.id} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${selectedUsers.includes(c.id) ? 'bg-accent-green/10 border border-accent-green/30' : 'hover:bg-dark-600 border border-transparent'}`}>
                  <input type="checkbox" checked={selectedUsers.includes(c.id)} onChange={() => toggleUser(c.id)} className="accent-accent-green" />
                  <span className="text-white text-sm">{c.fullName || c.username}</span>
                </label>
              ))}
              {customers.length === 0 && <p className="text-gray-600 text-sm col-span-2 text-center py-4">No customers found</p>}
            </div>
            <p className="text-gray-600 text-xs mt-1 font-mono">{selectedUsers.length} customer(s) selected</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Amount (₹) <span className="text-accent-red">*</span></label>
              <input type="number" placeholder="0" className="input-field" value={bulkForm.amount} onChange={e => setBulkForm(p => ({ ...p, amount: e.target.value }))} />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input-field" value={bulkForm.type} onChange={e => setBulkForm(p => ({ ...p, type: e.target.value }))}>
                <option value="rent">Rent</option>
                <option value="bill">Bill</option>
                <option value="maintenance">Maintenance</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input-field" value={bulkForm.status} onChange={e => setBulkForm(p => ({ ...p, status: e.target.value }))}>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
              </select>
            </div>
            <div>
              <label className="label">Month</label>
              <select className="input-field" value={bulkForm.month} onChange={e => setBulkForm(p => ({ ...p, month: parseInt(e.target.value) }))}>
                {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => <option key={i} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Year</label>
              <input type="number" className="input-field" value={bulkForm.year} onChange={e => setBulkForm(p => ({ ...p, year: e.target.value }))} />
            </div>
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea placeholder="Optional notes for all payments..." className="input-field h-20 resize-none" value={bulkForm.notes} onChange={e => setBulkForm(p => ({ ...p, notes: e.target.value }))} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowBulk(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting || selectedUsers.length === 0} className="btn-primary">
              {submitting ? 'Recording...' : `Record ${selectedUsers.length} Payment(s)`}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default AddPayment;
