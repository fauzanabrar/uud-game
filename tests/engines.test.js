import test from 'node:test';
import assert from 'node:assert/strict';

import {
  clearStoreCache,
  exportProgressJSON,
  getLocusRecord,
  getLocusStatus,
  getTwkStats,
  getZoneStats,
  importProgressJSON,
  markExplored,
  recordPatrolResult,
  recordTwkAnswer,
  recordTwkSessionComplete,
  shouldRemindBackup,
  snoozeBackupReminder
} from '../src/engine/storage.js';
import {
  buildExploreCloze,
  buildIdentificationQuiz,
  buildPatrolCloze,
  tokenizeVerbatim
} from '../src/engine/cloze.js';
import { buildCatQuestion, buildCatSession } from '../src/engine/twkCat.js';
import { ZONES, ALL_LOCI } from '../src/data/zones/index.js';
import { TWK_CASES } from '../src/data/twkCases.js';
import { shuffleArray } from '../src/utils/array.js';
import { formatDurationClock, formatTtsRate, lerpAngleShortest, normalizeAngle } from '../src/utils/math.js';

function installMockStorage() {
  const map = new Map();
  globalThis.localStorage = {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
    clear() {
      map.clear();
    }
  };
  clearStoreCache();
}

test('Storage: SRS progression, status due/fresh, dan backup export/import', () => {
  installMockStorage();
  const t0 = 1_700_000_000_000;
  const dayMs = 24 * 60 * 60 * 1000;

  assert.equal(getLocusStatus('pembukaan_a1', t0), 'new');
  const rec1 = markExplored('pembukaan_a1', t0);
  assert.equal(rec1.level, 1);
  assert.equal(getLocusStatus('pembukaan_a1', t0), 'fresh');
  assert.equal(getLocusStatus('pembukaan_a1', t0 + dayMs), 'due');

  const rec2 = recordPatrolResult('pembukaan_a1', true, t0 + dayMs);
  assert.equal(rec2.level, 2);
  assert.equal(rec2.streak, 2);

  const recErr = recordPatrolResult('pembukaan_a1', false, t0 + dayMs);
  assert.equal(recErr.level, 1);
  assert.equal(recErr.streak, 0);
  assert.equal(getLocusStatus('pembukaan_a1', t0 + dayMs), 'due');

  const zStats = getZoneStats(ZONES[0], t0 + dayMs);
  assert.equal(zStats.total, 4);
  assert.equal(zStats.learned, 1);
  assert.equal(zStats.due, 1);
  assert.equal(zStats.newCount, 3);

  const json = exportProgressJSON(t0);
  globalThis.localStorage.clear();
  clearStoreCache();
  assert.equal(getLocusStatus('pembukaan_a1', t0), 'new');

  const imported = importProgressJSON(json);
  assert.equal(imported.count, 1);
  assert.equal(getLocusRecord('pembukaan_a1').level, 1);
});

test('Storage: TWK stats, mistake drill, dan pengingat backup', () => {
  installMockStorage();
  const t0 = 1_700_000_000_000;

  recordTwkAnswer('twk_01', false);
  recordTwkAnswer('twk_02', true);
  assert.deepEqual(getTwkStats().missedCaseIds, ['twk_01']);

  recordTwkAnswer('twk_01', true);
  assert.deepEqual(getTwkStats().missedCaseIds, []);

  recordTwkSessionComplete(87);
  assert.equal(getTwkStats().bestCatAccuracy, 87);

  for (let i = 0; i < 25; i++) {
    recordTwkAnswer('twk_02', true);
  }
  assert.equal(shouldRemindBackup(t0), true);
  snoozeBackupReminder(3, t0);
  assert.equal(shouldRemindBackup(t0 + 1000), false);
});

test('Cloze Engine: tokenisasi, mode eksplorasi, dan kuis patroli 2 langkah', () => {
  const locus = ZONES[0].loci[0];
  const tokens = tokenizeVerbatim(locus.verbatim);
  assert.equal(tokens.map((t) => t.raw).join(''), locus.verbatim);

  const full = buildExploreCloze(locus.verbatim, 'full');
  assert.ok(full.tokens.every((t) => !t.hidden));

  const lvl2 = buildExploreCloze(locus.verbatim, 'level2');
  assert.ok(lvl2.tokens.some((t) => t.hidden));

  const idQuiz = buildIdentificationQuiz(locus, ALL_LOCI, ZONES[0].loci);
  assert.equal(idQuiz.options.length, 4);
  assert.equal(idQuiz.options.filter((o) => o.isCorrect).length, 1);

  const patrolCloze = buildPatrolCloze(locus, ALL_LOCI, 2);
  assert.ok(patrolCloze.blanks.length >= 3 && patrolCloze.blanks.length <= 5);
  assert.equal(patrolCloze.wordBank.length, patrolCloze.blanks.length + 3);
});

test('TWK CAT Engine: 5 opsi unik (A-E) & sesi lintas zona seimbang', () => {
  const q = buildCatQuestion(TWK_CASES[0], ZONES);
  assert.equal(q.options.length, 5);
  assert.deepEqual(q.options.map((o) => o.letter), ['A', 'B', 'C', 'D', 'E']);
  assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
  assert.equal(new Set(q.options.map((o) => o.locusId)).size, 5);

  const session = buildCatSession({ mode: 'cat_all', count: 15, allZones: ZONES });
  assert.equal(session.total, 15);
  assert.equal(new Set(session.questions.map((x) => x.id)).size, 15);

  const drill = buildCatSession({
    mode: 'mistake_drill',
    allZones: ZONES,
    missedCaseIds: ['twk_01', 'twk_50']
  });
  assert.equal(drill.total, 2);
});

test('Utils: math & array helpers', () => {
  assert.equal(formatDurationClock(125), '02:05');
  assert.equal(formatTtsRate(1), '1.0x');
  assert.equal(formatTtsRate(0.85), '0.85x');
  assert.ok(Math.abs(normalizeAngle(Math.PI * 3) - Math.PI) < 1e-6);
  const lerped = lerpAngleShortest(Math.PI - 0.1, -Math.PI + 0.1, 0.5);
  assert.ok(Math.abs(Math.abs(lerped) - Math.PI) < 1e-6);

  const orig = [1, 2, 3, 4, 5];
  const shuffled = shuffleArray(orig);
  assert.deepEqual([...shuffled].sort((a, b) => a - b), orig);
});
