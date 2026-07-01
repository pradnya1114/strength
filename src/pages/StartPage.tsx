/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Waveform } from '../components/Waveform';
import { Zap } from 'lucide-react';

interface StartPageProps {
  onStart: (name: string) => void;
}

export const StartPage: React.FC<StartPageProps> = ({ onStart }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) onStart(name.trim());
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center p-8 relative">
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         {[...Array(20)].map((_, i) => (
           <motion.div
             key={i}
             className="absolute w-1 h-1 bg-cyber-blue rounded-full"
             initial={{ 
               x: Math.random() * window.innerWidth, 
               y: Math.random() * window.innerHeight,
               opacity: 0.1
             }}
             animate={{ 
               y: [null, -20, 0],
               opacity: [0.1, 0.5, 0.1]
             }}
             transition={{ 
               duration: 2 + Math.random() * 3, 
               repeat: Infinity,
               delay: Math.random() * 2
             }}
           />
         ))}
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-morphism p-12 max-w-2xl w-full flex flex-col items-center gap-8 relative z-10"
      >
        <div className="flex flex-col items-center gap-2">
           <motion.div
             animate={{ rotate: [0, 10, -10, 0] }}
             transition={{ duration: 4, repeat: Infinity }}
             className="text-cyber-blue"
           >
             <Zap size={48} fill="currentColor" />
           </motion.div>
           <h1 className="text-5xl font-display font-black tracking-tighter italic neon-glow">
             AI STRENGTH FINDER
           </h1>
           <p className="text-white/40 font-mono text-sm tracking-[0.2em]">CHALLENGE YOUR LIMITS</p>
        </div>

        <Waveform active={false} intensity={0.2} />

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono uppercase tracking-widest text-white/60 ml-1">
              Enter Participant Name
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="PLAYER ONE"
              className="w-full bg-white/5 border-b-2 border-white/20 px-4 py-4 text-2xl font-display focus:outline-none focus:border-cyber-blue transition-colors placeholder:text-white/10 uppercase"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!name.trim()}
            className="w-full bg-cyber-blue text-navy font-display font-black text-xl py-4 rounded-xl shadow-lg shadow-cyber-blue/20 disabled:opacity-50 disabled:grayscale transition-all cursor-pointer"
          >
            INITIALIZE CHALLENGE
          </motion.button>
        </form>
      </motion.div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-20 text-[10px] font-mono tracking-widest uppercase">
        POWERED BY MINTLABS
      </div>
    </div>
  );
};
