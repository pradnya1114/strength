/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface CountdownProps {
  count: number | string;
}

export const Countdown: React.FC<CountdownProps> = ({ count }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={count}
        initial={{ scale: 2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <h1 className="text-[200px] font-display font-black text-cyber-blue italic neon-glow">
          {count}
        </h1>
      </motion.div>
    </AnimatePresence>
  );
};
