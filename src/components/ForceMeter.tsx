/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';

interface ForceMeterProps {
  label: string;
  value: number; // 0 to 1
  color?: string;
  showDecimal?: boolean;
}

export const ForceMeter: React.FC<ForceMeterProps> = ({ label, value, color = '#00f2ff', showDecimal = true }) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex justify-between items-end">
        <span className="text-xs font-mono uppercase tracking-widest text-white/60">{label}</span>
        <span className="text-xl font-display font-bold text-white">
          {showDecimal ? (value * 10).toFixed(1) : Math.round(value * 100) + '%'}
        </span>
      </div>
      <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value * 100}%` }}
          transition={{ type: 'spring', stiffness: 50, damping: 20 }}
          className="h-full rounded-full"
          style={{ 
            backgroundColor: color,
            boxShadow: `0 0 10px ${color}`
          }}
        />
      </div>
    </div>
  );
};
