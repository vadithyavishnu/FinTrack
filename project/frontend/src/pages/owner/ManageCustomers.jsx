import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/layout/DashboardLayout';
import UsersTable from '../../components/tables/UsersTable';
import Modal from '../../components/common/Modal';
import PendingCard from '../../components/cards/PendingCard';
import { getAllUsers, createUser, updateUser } from '../../services/userService';
import { getViewerFinance } from '../../services/paymentService';

const defaultForm = { username: '', email: '', password: '', fullName: '', phone: '', address: '', monthlyRent: '', currentBill: '', maintenance: '' };

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showView, setShowView] = useState(false);
  const [selected, setSelected] = useState(null);
  const [viewData, setViewData] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllUsers({ search, page, limit: 10 });
      setCustomers(res.data.users);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch { toast.error('Failed to load customers'); }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) { toast.error('Username, email and password required'); return; }
    setSubmitting(true);
    try {
      await createUser({ ...form, role: 'viewer' });
      toast.success('Customer created');
      setShowCreate(false);
      setForm(defaultForm);
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateUser(selected.id, form);
      toast.success('Customer updated');
      setShowEdit(false);
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const openView = async (u) => {
    setSelected(u);
    setShowView(true);
    try {
      const res = await getViewerFinance(u.id);
      setViewData(res.data);
    } catch { setViewData(null); }
  };

  const openEdit = (u) => {
    setSelected(u);
    setForm({ username: u.username, email: u.email || '', password: '', fullName: u.fullName || '', phone: u.phone || '', address: u.address || '', monthlyRent: u.monthlyRent || '', currentBill: u.currentBill || '', maintenance: u.maintenance || '', isActive: u.isActive });
    setShowEdit(true);
  };

  const F = ({ label, name, type = 'text', placeholder }) => (
    <div>
      <label className="label">{label}</label>
      <input type={type} placeholder={placeholder} className="input-field" value={form[name] || ''} onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))} />
    </div>
  );

  return (
    <DashboardLayout title="Customers">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">My Customers</h1>
          <p className="text-gray-500 text-sm mt-0.5">{total} customer{total !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => { setForm(defaultForm); setShowCreate(true); }} className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add Customer
        </button>
      </div>

      <div className="glass-card rounded-xl p-4 mb-4">
        <div className="relative">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input type="text" placeholder="Search customers..." className="input-field pl-9" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="glass-card rounded-xl p-5">
        <UsersTable users={customers} loading={loading} onEdit={openEdit} onView={openView} />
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

      {/* Create Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Add Customer" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <F label="Username *" name="username" placeholder="customer1" />
            <F label="Email *" name="email" type="email" placeholder="email@example.com" />
            <F label="Password *" name="password" type="password" placeholder="••••••••" />
            <F label="Full Name" name="fullName" placeholder="Full Name" />
            <F label="Phone" name="phone" placeholder="+91 9876543210" />
            <F label="Monthly Rent (₹)" name="monthlyRent" type="number" placeholder="0" />
            <F label="Current Bill (₹)" name="currentBill" type="number" placeholder="0" />
            <F label="Maintenance (₹)" name="maintenance" type="number" placeholder="0" />
          </div>
          <F label="Address" name="address" placeholder="Full address" />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Creating...' : 'Create Customer'}</button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Customer" size="lg">
        <form onSubmit={handleEdit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <F label="Full Name" name="fullName" placeholder="Full Name" />
            <F label="Email" name="email" type="email" placeholder="Email" />
            <F label="Phone" name="phone" placeholder="Phone" />
            <F label="Monthly Rent (₹)" name="monthlyRent" type="number" placeholder="0" />
            <F label="Current Bill (₹)" name="currentBill" type="number" placeholder="0" />
            <F label="Maintenance (₹)" name="maintenance" type="number" placeholder="0" />
          </div>
          <F label="Address" name="address" placeholder="Address" />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowEdit(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>

      {/* View Finance Modal */}
      <Modal isOpen={showView} onClose={() => { setShowView(false); setViewData(null); }} title={`Finance — ${selected?.fullName || selected?.username}`} size="md">
        {viewData ? (
          <PendingCard finance={viewData.finance} />
        ) : (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-dark-400 border-t-accent-green rounded-full animate-spin" />
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default ManageCustomers;
