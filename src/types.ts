/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Score {
  playerName: string;
  force: number;
  confidence: number;
  speed: number;
  power: number;
  date: string;
  time: string;
}

export interface GameState {
  playerName: string;
  phase: 'START' | 'RULES' | 'GAME' | 'RESULT';
  currentScore: Score | null;
}

export type Point = { x: number; y: number; z?: number; score?: number };
