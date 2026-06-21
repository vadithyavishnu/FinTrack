import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';

const TransactionsTable = ({ transactions = [], loading }) => {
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
            <th className="text-left py-3 px-4">Description</th>
            <th className="text-left py-3 px-4">Category</th>
            <th className="text-center py-3 px-4">Type</th>
            <th className="text-right py-3 px-4">Amount</th>
            <th className="text-right py-3 px-4 hidden md:table-cell">Date</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr><td colSpan={5} className="text-center text-gray-600 py-12 font-mono text-sm">No transactions found</td></tr>
          ) : transactions.map((t, i) => (
            <motion.tr
              key={t.id}
              className="table-row"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.04 }}
            >
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${t.type === 'income' ? 'bg-accent-green' : 'bg-accent-red'}`} />
                  <span className="text-gray-300">{t.description || '—'}</span>
                </div>
              </td>
              <td className="py-3 px-4">
                <span className="text-gray-500 text-xs capitalize">{t.category || '—'}</span>
              </td>
              <td className="py-3 px-4 text-center">
                <span className={t.type === 'income' ? 'badge-green' : 'badge-red'}>{t.type}</span>
              </td>
              <td className="py-3 px-4 text-right">
                <span className={`font-mono font-semibold ${t.type === 'income' ? 'text-accent-green' : 'text-accent-red'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
              </td>
              <td className="py-3 px-4 text-right hidden md:table-cell">
                <span className="text-gray-600 text-xs font-mono">{formatDate(t.date)}</span>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionsTable;
