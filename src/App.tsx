/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { StartPage } from './pages/StartPage';
import { RulesPage } from './pages/RulesPage';
import { GamePage } from './pages/GamePage';
import { ResultPage } from './pages/ResultPage';
import { GameState, Score } from './types';
import { clearLeaderboard, getLeaderboard } from './utils/storage';
import { exportToExcel } from './utils/excel';
import { useAudio } from './hooks/useAudio';

export default function App() {
  const [state, setState] = useState<GameState>({
    playerName: '',
    phase: 'START',
    currentScore: null
  });

  const { playClick } = useAudio();

  const handleStart = (name: string) => {
    playClick();
    setState(prev => ({ ...prev, playerName: name, phase: 'RULES' }));
  };

  const handleBeginGame = () => {
    playClick();
    setState(prev => ({ ...prev, phase: 'GAME' }));
  };

  const handleGameComplete = (score: Score) => {
    setState(prev => ({ ...prev, currentScore: score, phase: 'RESULT' }));
  };

  const handleReplay = () => {
    playClick();
    setState({
      playerName: '',
      phase: 'START',
      currentScore: null
    });
  };

  const handleReset = () => {
    if (window.confirm("ARE YOU SURE YOU WANT TO RESET THE LEADERBOARD? ALL DATA WILL BE LOST.")) {
      clearLeaderboard();
      window.location.reload();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1') {
        const scores = getLeaderboard();
        if (scores.length > 0) exportToExcel(scores);
      } else if (e.key === '2') {
        handleReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-screen w-screen bg-navy text-white selection:bg-cyber-blue selection:text-navy relative">
      {/* Global Logo */}
      <div className="logo-container -mt-4">
        <img 
          src="./logo.png" 
          alt="AI Strength Finder Logo" 
          className="h-24 w-24  object-contain  "
          onError={(e) => (e.currentTarget.style.display = 'none')} // Hide if not found yet
        />
        <div className="flex flex-col">
          <span className="text-xl font-display font-black italic tracking-tighter leading-none"></span>
          <span className="text-[8px] font-mono tracking-[0.4em] text-cyber-blue leading-none"></span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {state.phase === 'START' && (
          <motion.div
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full"
          >
            <StartPage onStart={handleStart} />
          </motion.div>
        )}

        {state.phase === 'RULES' && (
          <motion.div
            key="rules"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="h-full w-full"
          >
            <RulesPage playerName={state.playerName} onStart={handleBeginGame} />
          </motion.div>
        )}

        {state.phase === 'GAME' && (
          <motion.div
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full"
          >
            <GamePage playerName={state.playerName} onComplete={handleGameComplete} />
          </motion.div>
        )}

        {state.phase === 'RESULT' && state.currentScore && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="h-full w-full"
          >
            <ResultPage 
              score={state.currentScore} 
              onReplay={handleReplay} 
              onResetLeaderboard={handleReset}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

