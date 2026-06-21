import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency, formatDate, getMonthName } from '../../utils/formatCurrency';

const PaymentsTable = ({ payments = [], loading }) => {
  const statusBadge = { paid: 'badge-green', pending: 'badge-red', partial: 'badge-yellow' };
  const typeBadge = { rent: 'badge-blue', bill: 'badge-gold', maintenance: 'badge-yellow', other: 'badge-blue' };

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
            <th className="text-left py-3 px-4">Customer</th>
            <th className="text-left py-3 px-4">Type</th>
            <th className="text-right py-3 px-4">Amount</th>
            <th className="text-center py-3 px-4">Period</th>
            <th className="text-center py-3 px-4">Status</th>
            <th className="text-right py-3 px-4 hidden md:table-cell">Paid On</th>
          </tr>
        </thead>
        <tbody>
          {payments.length === 0 ? (
            <tr><td colSpan={6} className="text-center text-gray-600 py-12 font-mono text-sm">No payments found</td></tr>
          ) : payments.map((p, i) => (
            <motion.tr
              key={p.id}
              className="table-row"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-dark-600 border border-dark-400 flex items-center justify-center text-gray-400 text-xs">
                    {(p.payer?.fullName || p.payer?.username || '?')[0].toUpperCase()}
                  </div>
                  <span className="text-gray-300">{p.payer?.fullName || p.payer?.username || `User #${p.userId}`}</span>
                </div>
              </td>
              <td className="py-3 px-4">
                <span className={typeBadge[p.type] || 'badge-blue'}>{p.type}</span>
              </td>
              <td className="py-3 px-4 text-right">
                <span className="text-white font-mono font-semibold">{formatCurrency(p.amount)}</span>
              </td>
              <td className="py-3 px-4 text-center">
                <span className="text-gray-400 font-mono text-xs">{getMonthName(p.month)} {p.year}</span>
              </td>
              <td className="py-3 px-4 text-center">
                <span className={statusBadge[p.status] || 'badge-yellow'}>{p.status}</span>
              </td>
              <td className="py-3 px-4 text-right hidden md:table-cell">
                <span className="text-gray-600 text-xs font-mono">{p.paidOn ? formatDate(p.paidOn) : '—'}</span>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentsTable;
