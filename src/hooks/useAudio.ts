/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useRef } from 'react';

export const useAudio = () => {
  const audioCtx = useRef<AudioContext | null>(null);

  const initAudio = useCallback(() => {
    if (!audioCtx.current) {
      audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  const playTone = useCallback((freq: number, type: OscillatorType, duration: number, volume: number = 0.1) => {
    initAudio();
    if (!audioCtx.current) return;

    const osc = audioCtx.current.createOscillator();
    const gain = audioCtx.current.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.current.currentTime);
    
    gain.gain.setValueAtTime(volume, audioCtx.current.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.current.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.current.destination);

    osc.start();
    osc.stop(audioCtx.current.currentTime + duration);
  }, [initAudio]);

  const playCountdown = () => playTone(440, 'sine', 0.2);
  const playStart = () => playTone(880, 'sine', 0.5);
  const playPunch = () => playTone(150, 'square', 0.3, 0.2);
  const playScore = () => playTone(660, 'triangle', 0.8, 0.15);
  const playClick = () => playTone(1000, 'sine', 0.05, 0.05);

  return { playCountdown, playStart, playPunch, playScore, playClick };
};
