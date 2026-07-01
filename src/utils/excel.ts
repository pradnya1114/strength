/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import { Score } from '../types';

export const exportToExcel = (scores: Score[]) => {
  const worksheet = XLSX.utils.json_to_sheet(scores);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Strength Scores");
  XLSX.writeFile(workbook, "strength_scores.xlsx");
};
