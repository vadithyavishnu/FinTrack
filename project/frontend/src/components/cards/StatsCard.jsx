import React from 'react';
import { motion } from 'framer-motion';

const StatsCard = ({ title, value, subtitle, icon, color = 'green', trend, index = 0 }) => {
  const colors = {
    green: { bg: 'from-green-500/10 to-transparent', border: 'border-green-500/20', text: 'text-accent-green', glow: 'shadow-green-500/10' },
    red: { bg: 'from-red-500/10 to-transparent', border: 'border-red-500/20', text: 'text-accent-red', glow: 'shadow-red-500/10' },
    blue: { bg: 'from-blue-500/10 to-transparent', border: 'border-blue-500/20', text: 'text-blue-400', glow: 'shadow-blue-500/10' },
    gold: { bg: 'from-yellow-500/10 to-transparent', border: 'border-yellow-500/20', text: 'text-yellow-400', glow: 'shadow-yellow-500/10' },
    purple: { bg: 'from-purple-500/10 to-transparent', border: 'border-purple-500/20', text: 'text-purple-400', glow: 'shadow-purple-500/10' },
  };
  const c = colors[color] || colors.green;

  return (
    <motion.div
      className={`stat-card border ${c.border} shadow-lg ${c.glow}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
    >
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${c.bg} rounded-xl pointer-events-none`} />

      <div className="relative flex items-start justify-between">
        <div className="flex-1">
          <p className="text-gray-500 text-xs font-mono uppercase tracking-widest mb-2">{title}</p>
          <p className={`text-2xl font-bold font-display ${c.text} count-up`}>{value}</p>
          {subtitle && <p className="text-gray-500 text-xs mt-1.5">{subtitle}</p>}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
              <span>{trend >= 0 ? '↑' : '↓'}</span>
              <span>{Math.abs(trend)}% vs last month</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={`w-10 h-10 rounded-lg bg-dark-700 border ${c.border} flex items-center justify-center ${c.text} flex-shrink-0`}>
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatsCard;
