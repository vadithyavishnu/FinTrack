import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/layout/DashboardLayout';
import UsersTable from '../../components/tables/UsersTable';
import Modal from '../../components/common/Modal';
import { getAllUsers, createUser, updateUser, deleteUser } from '../../services/userService';
import { formatCurrency } from '../../utils/formatCurrency';

const defaultForm = { username: '', email: '', password: '', fullName: '', phone: '', address: '', monthlyRent: '', currentBill: '', maintenance: '' };

const ManageOwners = () => {
  const [owners, setOwners] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchOwners = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllUsers({ role: 'owner', search, page, limit: 10 });
      setOwners(res.data.users);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch { toast.error('Failed to load owners'); }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { fetchOwners(); }, [fetchOwners]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) { toast.error('Username, email and password are required'); return; }
    setSubmitting(true);
    try {
      await createUser({ ...form, role: 'owner' });
      toast.success('Owner created successfully');
      setShowCreate(false);
      setForm(defaultForm);
      fetchOwners();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create owner'); }
    finally { setSubmitting(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateUser(selected.id, form);
      toast.success('Owner updated');
      setShowEdit(false);
      fetchOwners();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await deleteUser(selected.id);
      toast.success('Owner deleted');
      setShowDelete(false);
      fetchOwners();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete'); }
    finally { setSubmitting(false); }
  };

  const openEdit = (u) => { setSelected(u); setForm({ username: u.username, email: u.email, password: '', fullName: u.fullName || '', phone: u.phone || '', address: u.address || '', monthlyRent: u.monthlyRent || '', currentBill: u.currentBill || '', maintenance: u.maintenance || '' }); setShowEdit(true); };
  const openDelete = (u) => { setSelected(u); setShowDelete(true); };

  const Field = ({ label, name, type = 'text', placeholder, required }) => (
    <div>
      <label className="label">{label}{required && <span className="text-accent-red ml-1">*</span>}</label>
      <input type={type} placeholder={placeholder} className="input-field" value={form[name]} onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))} required={required} />
    </div>
  );

  return (
    <DashboardLayout title="Manage Owners">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">Owners</h1>
          <p className="text-gray-500 text-sm mt-0.5">{total} owner{total !== 1 ? 's' : ''} registered</p>
        </div>
        <button onClick={() => { setForm(defaultForm); setShowCreate(true); }} className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add Owner
        </button>
      </div>

      {/* Search */}
      <div className="glass-card rounded-xl p-4 mb-4">
        <div className="relative">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input type="text" placeholder="Search owners by name, email, or username..." className="input-field pl-9" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-xl p-5">
        <UsersTable users={owners} loading={loading} onEdit={openEdit} onDelete={openDelete} />

        {/* Pagination */}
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
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Owner" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Username" name="username" placeholder="john_owner" required />
            <Field label="Email" name="email" type="email" placeholder="john@email.com" required />
            <Field label="Password" name="password" type="password" placeholder="••••••••" required />
            <Field label="Full Name" name="fullName" placeholder="John Doe" />
            <Field label="Phone" name="phone" placeholder="+91 9876543210" />
            <Field label="Monthly Rent (₹)" name="monthlyRent" type="number" placeholder="20000" />
          </div>
          <Field label="Address" name="address" placeholder="Shop/Apartment address" />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Creating...' : 'Create Owner'}</button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Owner" size="lg">
        <form onSubmit={handleEdit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Full Name" name="fullName" placeholder="John Doe" />
            <Field label="Email" name="email" type="email" placeholder="john@email.com" />
            <Field label="Phone" name="phone" placeholder="+91 9876543210" />
            <div>
              <label className="label">Status</label>
              <select className="input-field" value={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.value === 'true' }))}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>
          <Field label="Address" name="address" placeholder="Address" />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowEdit(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={showDelete} onClose={() => setShowDelete(false)} title="Confirm Delete" size="sm">
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-red-900/20 border border-red-500/30 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-accent-red" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h3 className="text-white font-semibold mb-2">Delete Owner?</h3>
          <p className="text-gray-500 text-sm mb-6">Are you sure you want to delete <span className="text-white font-medium">{selected?.fullName || selected?.username}</span>? This action cannot be undone.</p>
          <div className="flex gap-3">
            <button onClick={() => setShowDelete(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleDelete} disabled={submitting} className="btn-danger flex-1">{submitting ? 'Deleting...' : 'Delete'}</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageOwners;
