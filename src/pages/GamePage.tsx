/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CameraView } from '../components/CameraView';
import { ForceMeter } from '../components/ForceMeter';
import { Waveform } from '../components/Waveform';
import { Countdown } from '../components/Countdown';
import { usePoseDetection } from '../hooks/usePoseDetection';
import { useAudio } from '../hooks/useAudio';
import { Score } from '../types';
import { Activity, User, Clock, AlertTriangle } from 'lucide-react';

interface GamePageProps {
  playerName: string;
  onComplete: (score: Score) => void;
}

export const GamePage: React.FC<GamePageProps> = ({ playerName, onComplete }) => {
  const { detector, isLoading } = usePoseDetection();
  const { playCountdown, playStart, playPunch } = useAudio();
  
  const [gameState, setGameState] = useState<'LOADING' | 'COUNTDOWN' | 'CAPTURING' | 'ANALYZING'>('LOADING');
  const [countdown, setCountdown] = useState<number | string>(3);
  const [timer, setTimer] = useState(5);
  const [isPunchDetected, setIsPunchDetected] = useState(false);
  const [metrics, setMetrics] = useState({ speed: 0, acceleration: 0, extension: 0, confidence: 0 });

  useEffect(() => {
    if (!isLoading && gameState === 'LOADING') {
      startCountdown();
    }
  }, [isLoading, gameState]);

  const startCountdown = () => {
    setGameState('COUNTDOWN');
    let count = 3;
    const interval = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        playCountdown();
      } else {
        clearInterval(interval);
        setCountdown('PUNCH!');
        playStart();
        setTimeout(() => {
          setGameState('CAPTURING');
          startTimer();
        }, 1000);
      }
    }, 1000);
    playCountdown();
  };

  const startTimer = () => {
    let t = 5;
    const interval = setInterval(() => {
      t -= 1;
      setTimer(t);
      if (t <= 0) {
        clearInterval(interval);
        // If no punch detected by the end of 5s, analyze what we have or fail
        setGameState('ANALYZING');
      }
    }, 1000);
  };

  const handlePunch = useCallback((m: any) => {
    if (isPunchDetected) return;
    setIsPunchDetected(true);
    setMetrics(m);
    playPunch();
    
    // Smooth delay before completing
    setTimeout(() => {
      const now = new Date();
      const finalForce = (m.speed * 0.4 + m.acceleration * 0.3 + m.extension * 0.2 + m.confidence * 0.1);
      
      onComplete({
        playerName,
        force: finalForce,
        confidence: m.confidence,
        speed: m.speed,
        power: (m.speed + m.acceleration) / 2,
        date: now.toLocaleDateString(),
        time: now.toLocaleTimeString()
      });
    }, 1500);
  }, [isPunchDetected, playerName, onComplete, playPunch]);

  return (
    <div className="h-screen w-full flex flex-col p-6 gap-6">
      {/* Header */}
      <header className="flex justify-between items-center glass-morphism px-8 py-4">
        <div className="flex items-center gap-4 pl-32">
           <div className="w-10 h-10 rounded-full bg-cyber-blue/20 flex items-center justify-center">
             <User className="text-cyber-blue" size={20} />
           </div>
           <div>
             <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Active Participant</p>
             <h2 className="text-xl font-display font-bold uppercase">{playerName}</h2>
           </div>
        </div>
        
        <div className="flex items-center gap-12">
          <div className="flex flex-col items-end">
             <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Time Remaining</p>
             <div className="flex items-center gap-2">
               <Clock size={16} className={timer <= 2 ? 'text-red-500 animate-pulse' : 'text-cyber-blue'} />
               <span className={`text-2xl font-mono font-bold ${timer <= 2 ? 'text-red-500' : ''}`}>
                 00:0{timer}
               </span>
             </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex flex-col items-end">
             <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">System Status</p>
             <div className="flex items-center gap-2">
               <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
               <span className="text-sm font-mono uppercase tracking-widest">
                 {isLoading ? 'INIT MODEL' : 'AI STANDBY'}
               </span>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Left: Camera Feed */}
        <div className="flex-[3] relative">
          <CameraView 
            detector={detector} 
            isCapturing={gameState === 'CAPTURING'} 
            onPunchDetected={handlePunch}
          />
          
          <AnimatePresence>
            {gameState === 'COUNTDOWN' && <Countdown count={countdown} />}
            {gameState === 'CAPTURING' && !isPunchDetected && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="absolute top-8 left-1/2 -translate-x-1/2 bg-red-500/20 border border-red-500/50 px-6 py-2 rounded-full flex items-center gap-3 backdrop-blur-md"
              >
                <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                <span className="text-red-500 font-mono font-bold uppercase tracking-widest">Punch Now!</span>
              </motion.div>
            )}
            {isPunchDetected && (
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                className="absolute inset-0 bg-cyber-blue/10 flex items-center justify-center"
              >
                <div className="text-center">
                  <motion.h1 
                    animate={{ scale: [1, 1.2, 1] }} 
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="text-7xl font-display font-black text-cyber-blue italic neon-glow"
                  >
                    PUNCH DETECTED
                  </motion.h1>
                  <p className="font-mono text-white/60 tracking-widest mt-4">CALCULATING FORCE VECTORS...</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: AI Panel */}
        <div className="flex-[2] glass-morphism flex flex-col p-8 gap-8">
           <div className="flex items-center gap-3">
             <Activity className="text-cyber-blue" />
             <h3 className="text-xl font-display font-bold uppercase">AI Analytics Panel</h3>
           </div>

           <Waveform active={gameState === 'CAPTURING'} intensity={isPunchDetected ? metrics.speed * 2 : metrics.speed} />

           <div className="flex flex-col gap-6">
              <ForceMeter label="Confidence Index" value={metrics.confidence} showDecimal={false} color="#00f2ff" />
              <ForceMeter label="Velocity / Speed" value={metrics.speed} color="#00a2ff" />
              <ForceMeter label="Strike Power" value={metrics.speed * 0.8 + metrics.acceleration * 0.2} color="#ff0055" />
              
              <div className="mt-4 p-6 bg-white/5 border border-white/10 rounded-2xl flex flex-col gap-4">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Real-time Force Meter</span>
                    <span className="text-2xl font-display font-black text-cyber-blue neon-glow italic">
                      {((metrics.speed * 0.4 + metrics.acceleration * 0.3 + metrics.extension * 0.2 + metrics.confidence * 0.1) * 10).toFixed(1)} <span className="text-sm">/ 10.0</span>
                    </span>
                 </div>
                 <div className="flex items-center gap-2">
                    <AlertTriangle size={14} className="text-yellow-500" />
                    <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Keep your body visible for better accuracy</span>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Footer Instruction */}
      <footer className="text-center">
        <p className="text-xs font-mono text-white/20 uppercase tracking-[0.5em]">
          Powered by MINTLABS
        </p>
      </footer>
    </div>
  );
};
