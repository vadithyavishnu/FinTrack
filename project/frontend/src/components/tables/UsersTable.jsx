import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';

const UsersTable = ({ users = [], onEdit, onDelete, onView, loading }) => {
  const roleBadgeClass = { admin: 'badge-blue', owner: 'badge-blue', viewer: 'badge-green' };

  if (loading) return (
    <div className="space-y-2">
      {[...Array(5)].map((_, i) => <div key={i} className="shimmer h-12 rounded-lg" />)}
    </div>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-500 text-xs font-mono uppercase tracking-wider border-b border-dark-400">
            <th className="text-left py-3 px-4">User</th>
            <th className="text-left py-3 px-4">Role</th>
            <th className="text-left py-3 px-4 hidden md:table-cell">Contact</th>
            <th className="text-right py-3 px-4 hidden lg:table-cell">Monthly Rent</th>
            <th className="text-center py-3 px-4">Status</th>
            <th className="text-right py-3 px-4 hidden md:table-cell">Joined</th>
            <th className="text-right py-3 px-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr><td colSpan={7} className="text-center text-gray-600 py-12 font-mono text-sm">No users found</td></tr>
          ) : users.map((user, i) => (
            <motion.tr
              key={user.id}
              className="table-row"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-green to-accent-blue flex items-center justify-center text-dark-900 font-bold text-xs flex-shrink-0">
                    {(user.fullName || user.username || 'U')[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-medium">{user.fullName || user.username}</p>
                    <p className="text-gray-600 text-xs">@{user.username}</p>
                  </div>
                </div>
              </td>
              <td className="py-3 px-4">
                <span className={roleBadgeClass[user.role] || 'badge-green'}>{user.role}</span>
              </td>
              <td className="py-3 px-4 hidden md:table-cell">
                <p className="text-gray-400 text-xs">{user.email}</p>
                {user.phone && <p className="text-gray-600 text-xs">{user.phone}</p>}
              </td>
              <td className="py-3 px-4 text-right hidden lg:table-cell">
                <span className="text-gray-300 font-mono text-xs">{formatCurrency(user.monthlyRent)}</span>
              </td>
              <td className="py-3 px-4 text-center">
                <span className={user.isActive ? 'badge-green' : 'badge-red'}>{user.isActive ? 'Active' : 'Inactive'}</span>
              </td>
              <td className="py-3 px-4 text-right hidden md:table-cell">
                <span className="text-gray-600 text-xs font-mono">{formatDate(user.createdAt)}</span>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center justify-end gap-1">
                  {onView && (
                    <button onClick={() => onView(user)} className="p-1.5 text-gray-500 hover:text-accent-blue hover:bg-blue-900/20 rounded-lg transition-colors" title="View">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                    </button>
                  )}
                  {onEdit && (
                    <button onClick={() => onEdit(user)} className="p-1.5 text-gray-500 hover:text-accent-gold hover:bg-yellow-900/20 rounded-lg transition-colors" title="Edit">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                  )}
                  {onDelete && (
                    <button onClick={() => onDelete(user)} className="p-1.5 text-gray-500 hover:text-accent-red hover:bg-red-900/20 rounded-lg transition-colors" title="Delete">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  )}
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UsersTable;
