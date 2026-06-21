import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../utils/formatCurrency';
import { calculatePending, getPendingColor } from '../../utils/calculatePending';

const PendingCard = ({ finance, userName }) => {
  const { percent, status } = calculatePending(finance);
  const color = getPendingColor(status);

  const statusLabels = { clear: 'All Clear', low: 'Minor Pending', medium: 'Partial Due', high: 'Overdue' };

  return (
    <motion.div
      className="glass-card rounded-xl p-5 border border-dark-400"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">Payment Status</p>
          {userName && <p className="text-white font-semibold mt-0.5">{userName}</p>}
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded-full border" style={{ color, borderColor: color + '40', backgroundColor: color + '15' }}>
          {statusLabels[status]}
        </span>
      </div>

      {/* Progress ring */}
      <div className="flex items-center gap-5 mb-4">
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="32" fill="none" stroke="#1A2235" strokeWidth="8" />
            <motion.circle
              cx="40" cy="40" r="32" fill="none"
              stroke={color} strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 32}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 32 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 32 * (1 - percent / 100) }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white text-sm font-bold font-mono">{percent}%</span>
          </div>
        </div>

        <div className="space-y-2 flex-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Total Due</span>
            <span className="text-white font-mono">{formatCurrency(finance?.totalDue)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Collected</span>
            <span className="text-accent-green font-mono">{formatCurrency(finance?.totalCollected)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Pending</span>
            <span style={{ color }} className="font-mono font-semibold">{formatCurrency(finance?.pending)}</span>
          </div>
        </div>
      </div>

      {/* Breakdown */}
      <div className="space-y-2 pt-3 border-t border-dark-400">
        {[
          { label: 'Rent Left', val: finance?.rentLeft, total: finance?.monthlyRent },
          { label: 'Bill Left', val: finance?.billLeft, total: finance?.currentBill },
          { label: 'Maintenance Left', val: finance?.maintenanceLeft, total: finance?.maintenance },
        ].map(({ label, val, total }) => total > 0 && (
          <div key={label} className="flex items-center gap-2">
            <span className="text-gray-600 text-xs w-28 flex-shrink-0">{label}</span>
            <div className="flex-1 h-1.5 bg-dark-500 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: val > 0 ? '#FF4C4C' : '#00C896' }}
                initial={{ width: 0 }}
                animate={{ width: `${total > 0 ? Math.max(0, (val / total) * 100) : 0}%` }}
                transition={{ duration: 0.8, delay: 0.3 }}
              />
            </div>
            <span className="text-xs font-mono text-gray-400 w-20 text-right">{formatCurrency(val)}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default PendingCard;
