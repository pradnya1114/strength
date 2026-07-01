/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Score } from '../types';

const LEADERBOARD_KEY = 'ai_strength_leaderboard';

export const getLeaderboard = (): Score[] => {
  const data = localStorage.getItem(LEADERBOARD_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data).sort((a: Score, b: Score) => b.force - a.force).slice(0, 20);
  } catch (e) {
    return [];
  }
};

export const saveScore = (score: Score) => {
  const scores = getLeaderboard();
  scores.push(score);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(scores));
};

export const clearLeaderboard = () => {
  localStorage.removeItem(LEADERBOARD_KEY);
};
