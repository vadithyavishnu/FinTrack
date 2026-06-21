import React from 'react';
import { motion } from 'framer-motion';

const Loader = ({ size = 'md', text = 'Loading...' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <motion.div
        className={`${sizes[size]} border-2 border-dark-400 border-t-accent-green rounded-full`}
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
      />
      {text && <span className="text-gray-500 text-sm font-mono">{text}</span>}
    </div>
  );
};

export const PageLoader = () => (
  <div className="min-h-screen bg-dark-900 flex items-center justify-center">
    <div className="text-center">
      <motion.div
        className="w-16 h-16 border-2 border-dark-400 border-t-accent-green rounded-full mx-auto mb-4"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
      />
      <p className="text-gray-500 font-mono text-sm">Initializing FinanceOS...</p>
    </div>
  </div>
);

export default Loader;
