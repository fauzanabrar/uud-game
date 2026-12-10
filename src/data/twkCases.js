import { TWK_CASES_0_2 } from './cases/cases_0_2.js';
import { TWK_CASES_3_5 } from './cases/cases_3_5.js';
import { TWK_CASES_6_9 } from './cases/cases_6_9.js';
import { TWK_CASES_10_12 } from './cases/cases_10_12.js';
import { TWK_CASES_13_16 } from './cases/cases_13_16.js';

/**
 * Daftar seluruh 114 studi kasus TWK CPNS UUD NRI 1945.
 * Untuk menambah/mengedit kasus, buka file bab terkait di `src/data/cases/`.
 */
export const TWK_CASES = [
  ...TWK_CASES_0_2,
  ...TWK_CASES_3_5,
  ...TWK_CASES_6_9,
  ...TWK_CASES_10_12,
  ...TWK_CASES_13_16
];

const CASES_BY_ID = new Map(TWK_CASES.map((c) => [c.id, c]));
const CASES_BY_ZONE = new Map();
TWK_CASES.forEach((c) => {
  let list = CASES_BY_ZONE.get(c.zoneId);
  if (!list) {
    list = [];
    CASES_BY_ZONE.set(c.zoneId, list);
  }
  list.push(c);
});

export function getTwkCasesByZone(zoneId) {
  return CASES_BY_ZONE.get(zoneId) || [];
}

export function getTwkCaseById(caseId) {
  return CASES_BY_ID.get(caseId) || null;
}
