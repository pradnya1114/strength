/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Score } from '../types';
import { ForceMeter } from '../components/ForceMeter';
import { Trophy, RefreshCcw, Download, Trash2, Calendar, Clock as ClockIcon } from 'lucide-react';
import { getLeaderboard, saveScore } from '../utils/storage';
import { exportToExcel } from '../utils/excel';
import confetti from 'canvas-confetti';
import { useAudio } from '../hooks/useAudio';

interface ResultPageProps {
  score: Score;
  onReplay: () => void;
  onResetLeaderboard: () => void;
}

export const ResultPage: React.FC<ResultPageProps> = ({ score, onReplay, onResetLeaderboard }) => {
  const [leaderboard, setLeaderboard] = useState<Score[]>([]);
  const { playScore } = useAudio();
  const hasSaved = useRef(false);

  useEffect(() => {
    if (hasSaved.current) return;
    hasSaved.current = true;

    saveScore(score);
    setLeaderboard(getLeaderboard());
    playScore();
    
    if (score.force > 7) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00f2ff', '#00a2ff', '#ffffff']
      });
    }
  }, []);

  return (
    <div className="h-screen w-full flex p-8 gap-8">
      {/* Left side: Your Score */}
      <motion.div 
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="flex-1 flex flex-col gap-8 ml-[120px]"
      >
        <div className="glass-morphism p-8 flex-1 flex flex-col gap-8 border-cyber-blue/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Trophy size={200} />
          </div>

          <div className="pt-12">
             <h2 className="text-cyber-blue font-mono text-sm tracking-widest uppercase mb-1">Elite Performance Result</h2>
             <h1 className="text-5xl font-display font-black italic uppercase ">{score.playerName}</h1>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-10">
            <div className="flex flex-col items-center">
              <span className="text-white/40 font-mono text-xs uppercase tracking-widest mb-2">Total Force Index</span>
              <motion.div 
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="text-[120px] font-display font-black leading-none text-cyber-blue neon-glow italic"
              >
                {(score.force * 10).toFixed(1)}
              </motion.div>
              <span className="text-white/20 font-display text-xl uppercase tracking-widest">Point Scale Score</span>
            </div>

            <div className="grid grid-cols-1 gap-6">
               <ForceMeter label="Speed / Velocity" value={score.speed} color="#00a2ff" showDecimal={false} />
               <ForceMeter label="Impact Power" value={score.power} color="#ff0055" showDecimal={false} />
               <ForceMeter label="Detection Confidence" value={score.confidence} color="#00f2ff" showDecimal={false} />
            </div>
          </div>

          <div className="flex items-center gap-8 pt-8 border-t border-white/10">
             <div className="flex items-center gap-2 text-white/40">
                <Calendar size={0} />
                <span className="text-xs font-mono"></span>
             </div>
             <div className="flex items-center gap-2 text-white/40">
                <ClockIcon size={0} />
                <span className="text-xs font-mono"></span>
             </div>
          </div>
        </div>

        <div className="flex gap-4">
           <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onReplay}
            className="w-full bg-white/5 border border-white/20 text-white font-display font-bold py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-white/10 transition-all"
           >
             <RefreshCcw size={20} />
             RETRY CHALLENGE
           </motion.button>
        </div>
      </motion.div>

      {/* Right side: Leaderboard */}
      <motion.div 
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="flex-1 glass-morphism flex flex-col overflow-hidden"
      >
        <div className="p-12 border-b border-white/10 flex justify-between items-center bg-white/5">
           <div className="flex items-center gap-4">
              <Trophy className="text-yellow-500" size={24} />
              <h3 className="text-xl font-display font-bold uppercase">Hall of Fame</h3>
           </div>
           <button 
             onClick={onResetLeaderboard}
             className="text-white/20 hover:text-red-500 transition-colors"
             title="Reset Leaderboard [2]"
           >
             <Trash2 size={0} />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 ">
           <div className="flex flex-col gap-2">
              {leaderboard.length === 0 ? (
                <div className="text-center py-20 text-white/20 font-mono text-sm">NO DATA DETECTED</div>
              ) : (
                leaderboard.slice(0, 10).map((entry, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={idx}
                    className={`flex items-center justify-between p-4 rounded-xl border ${idx === 0 ? 'bg-cyber-blue/10 border-cyber-blue/30' : 'bg-white/5 border-white/5'}`}
                  >
                    <div className="flex items-center gap-4">
                       <span className={`w-8 h-8 flex items-center justify-center rounded-lg font-mono font-bold ${idx < 3 ? 'bg-cyber-blue text-navy' : 'bg-white/10 text-white/40'}`}>
                         {idx + 1}
                       </span>
                       <div className="flex flex-col">
                          <span className="font-display font-bold uppercase truncate max-w-[150px]">{entry.playerName}</span>
                          <span className="text-[10px] font-mono text-white/30">{entry.date}</span>
                       </div>
                    </div>
                    <div className="flex flex-col items-end">
                       <span className={`text-xl font-display font-black italic ${idx === 0 ? 'text-cyber-blue' : 'text-white'}`}>
                         {(entry.force * 10).toFixed(1)}
                       </span>
                       <span className="text-[10px] font-mono text-white/30 uppercase tracking-tighter">FORCE SCALE</span>
                    </div>
                  </motion.div>
                ))
              )}
           </div>
        </div>
      </motion.div>
    </div>
  );
};
