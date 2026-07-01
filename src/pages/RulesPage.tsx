/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

interface RulesPageProps {
  playerName: string;
  onStart: () => void;
}

export const RulesPage: React.FC<RulesPageProps> = ({ playerName, onStart }) => {
  const rules = [
    "Stand approximately 1.5 meters from the camera",
    "Ensure your full upper body is visible",
    "Perform ONE maximum-effort right-hand punch",
    "AI measures velocity, extension, and acceleration",
    "You have a 5-second window to strike",
    "Higher speed and accuracy = Elite Score"
  ];

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center p-8 bg-navy">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-morphism p-10 max-w-3xl w-full flex flex-col gap-8 border-cyan-500/30"
      >
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-cyber-blue font-mono text-sm tracking-widest uppercase mb-1">Welcome, </h2>
            <h1 className="text-4xl font-display font-black italic uppercase ">{playerName}</h1>
          </div>
          <div className="bg-white/10 p-3 rounded-full">
            <ShieldCheck className="text-cyber-blue" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {rules.map((rule, idx) => (
            <motion.div 
              key={idx}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5"
            >
              <CheckCircle2 className="text-cyber-blue flex-shrink-0" size={20} />
              <span className="text-lg text-white/80">{rule}</span>
            </motion.div>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onStart}
          className="w-full bg-transparent border-2 border-cyber-blue text-cyber-blue font-display font-black text-xl py-4 rounded-xl hover:bg-cyber-blue hover:text-navy transition-all flex items-center justify-center gap-3"
        >
          <Zap size={24} />
          BEGIN SCANNING
        </motion.button>
      </motion.div>
    </div>
  );
};
