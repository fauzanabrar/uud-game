const STORAGE_KEY_V1 = 'uud_palace_progress_v1';
const STORAGE_KEY_V2 = 'uud_palace_progress_v2';
const DAY_MS = 24 * 60 * 60 * 1000;

export const SRS_INTERVALS_DAYS = [1, 2, 4, 7, 14];
export const MAX_SRS_LEVEL = 5;

function createEmptyRecord() {
  return {
    level: 0,
    streak: 0,
    lastReviewedAt: null,
    nextReviewAt: null
  };
}

function createEmptyTwkStats() {
  return {
    totalSessions: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    missedCaseIds: []
  };
}

function normalizeTwkStats(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createEmptyTwkStats();
  }
  const toNonNegInt = (val) => (Number.isInteger(val) && val >= 0 ? val : 0);
  const seen = new Set();
  const missedCaseIds = [];
  if (Array.isArray(raw.missedCaseIds)) {
    raw.missedCaseIds.forEach((id) => {
      if (typeof id === 'string' && id.trim() && !seen.has(id)) {
        seen.add(id);
        missedCaseIds.push(id);
      }
    });
  }
  return {
    totalSessions: toNonNegInt(raw.totalSessions),
    totalAnswered: toNonNegInt(raw.totalAnswered),
    totalCorrect: toNonNegInt(raw.totalCorrect),
    missedCaseIds
  };
}

function isValidTwkStatsShape(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  if (!Number.isInteger(raw.totalSessions) || raw.totalSessions < 0) return false;
  if (!Number.isInteger(raw.totalAnswered) || raw.totalAnswered < 0) return false;
  if (!Number.isInteger(raw.totalCorrect) || raw.totalCorrect < 0) return false;
  if (!Array.isArray(raw.missedCaseIds)) return false;
  return raw.missedCaseIds.every((id) => typeof id === 'string' && Boolean(id.trim()));
}

function isValidRecordShape(rec) {
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return false;
  if (!Number.isInteger(rec.level) || rec.level < 0 || rec.level > MAX_SRS_LEVEL) return false;
  if (!Number.isInteger(rec.streak) || rec.streak < 0) return false;
  if (rec.lastReviewedAt !== null && (typeof rec.lastReviewedAt !== 'number' || !Number.isFinite(rec.lastReviewedAt) || rec.lastReviewedAt < 0)) {
    return false;
  }
  if (rec.nextReviewAt !== null && (typeof rec.nextReviewAt !== 'number' || !Number.isFinite(rec.nextReviewAt) || rec.nextReviewAt < 0)) {
    return false;
  }
  return true;
}

function normalizeRecord(rec) {
  return {
    level: rec.level,
    streak: rec.streak,
    lastReviewedAt: rec.lastReviewedAt,
    nextReviewAt: rec.nextReviewAt
  };
}

function migrateFromV1(now = Date.now()) {
  try {
    const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
    if (!rawV1) return {};
    const parsedV1 = JSON.parse(rawV1);
    if (!Array.isArray(parsedV1)) return {};

    const records = {};
    parsedV1.forEach((id) => {
      if (typeof id === 'string' && id.trim()) {
        records[id] = {
          level: 1,
          streak: 1,
          lastReviewedAt: now,
          nextReviewAt: now + SRS_INTERVALS_DAYS[0] * DAY_MS
        };
      }
    });
    return records;
  } catch {
    return {};
  }
}

function readStore() {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.records && typeof parsed.records === 'object') {
        const clean = {};
        Object.entries(parsed.records).forEach(([id, rec]) => {
          if (typeof id === 'string' && id && isValidRecordShape(rec)) {
            clean[id] = normalizeRecord(rec);
          }
        });
        return {
          version: 2,
          records: clean,
          twkStats: normalizeTwkStats(parsed.twkStats)
        };
      }
    }
  } catch {
    // Fallback ke migrasi V1 atau store kosong
  }

  const migrated = migrateFromV1();
  const store = { version: 2, records: migrated, twkStats: createEmptyTwkStats() };
  if (Object.keys(migrated).length > 0) {
    writeStore(store);
  }
  return store;
}

function writeStore(store) {
  localStorage.setItem(STORAGE_KEY_V2, JSON.stringify({
    version: 2,
    records: store.records,
    twkStats: normalizeTwkStats(store.twkStats)
  }));
}

export function getLocusRecord(locusId) {
  const store = readStore();
  const rec = store.records[locusId];
  return rec ? normalizeRecord(rec) : createEmptyRecord();
}

export function getLocusStatus(locusId, now = Date.now()) {
  const rec = getLocusRecord(locusId);
  if (rec.level === 0 && rec.lastReviewedAt === null) {
    return 'new';
  }
  if (rec.level === 0 || (rec.nextReviewAt !== null && rec.nextReviewAt <= now)) {
    return 'due';
  }
  return 'fresh';
}

export function markExplored(locusId, now = Date.now()) {
  const store = readStore();
  const prev = store.records[locusId] ? normalizeRecord(store.records[locusId]) : createEmptyRecord();

  if (prev.level === 0) {
    store.records[locusId] = {
      level: 1,
      streak: Math.max(1, prev.streak),
      lastReviewedAt: now,
      nextReviewAt: now + SRS_INTERVALS_DAYS[0] * DAY_MS
    };
  } else {
    store.records[locusId] = {
      ...prev,
      lastReviewedAt: prev.lastReviewedAt ?? now,
      nextReviewAt: prev.nextReviewAt ?? now + SRS_INTERVALS_DAYS[Math.max(0, prev.level - 1)] * DAY_MS
    };
  }

  writeStore(store);
  return normalizeRecord(store.records[locusId]);
}

export function recordPatrolResult(locusId, isCorrect, now = Date.now()) {
  const store = readStore();
  const prev = store.records[locusId] ? normalizeRecord(store.records[locusId]) : createEmptyRecord();

  if (isCorrect) {
    const nextLevel = Math.min(MAX_SRS_LEVEL, prev.level + 1);
    const intervalDays = SRS_INTERVALS_DAYS[Math.max(0, nextLevel - 1)];
    store.records[locusId] = {
      level: nextLevel,
      streak: prev.streak + 1,
      lastReviewedAt: now,
      nextReviewAt: now + intervalDays * DAY_MS
    };
  } else {
    store.records[locusId] = {
      level: Math.max(0, prev.level - 1),
      streak: 0,
      lastReviewedAt: now,
      nextReviewAt: now
    };
  }

  writeStore(store);
  return normalizeRecord(store.records[locusId]);
}

export function getZoneStats(zone, now = Date.now()) {
  const store = readStore();
  const total = zone.loci.length;
  let learned = 0;
  let due = 0;
  let fresh = 0;
  let newCount = 0;

  zone.loci.forEach((locus) => {
    const rec = store.records[locus.id];
    if (!rec || (rec.level === 0 && rec.lastReviewedAt === null)) {
      newCount += 1;
      return;
    }
    if (rec.level >= 1) learned += 1;
    if (rec.level === 0 || (rec.nextReviewAt !== null && rec.nextReviewAt <= now)) {
      due += 1;
    } else {
      fresh += 1;
    }
  });

  return { total, learned, due, fresh, newCount };
}

export function getSrsIntervalDays(level) {
  if (level <= 0) return 0;
  return SRS_INTERVALS_DAYS[Math.min(SRS_INTERVALS_DAYS.length - 1, level - 1)];
}

export function getTwkStats() {
  const store = readStore();
  return normalizeTwkStats(store.twkStats);
}

export function recordTwkAnswer(caseId, isCorrect) {
  const store = readStore();
  const stats = normalizeTwkStats(store.twkStats);
  stats.totalAnswered += 1;

  if (isCorrect) {
    stats.totalCorrect += 1;
    if (typeof caseId === 'string' && caseId) {
      stats.missedCaseIds = stats.missedCaseIds.filter((id) => id !== caseId);
    }
  } else if (typeof caseId === 'string' && caseId && !stats.missedCaseIds.includes(caseId)) {
    stats.missedCaseIds.push(caseId);
  }

  store.twkStats = stats;
  writeStore(store);
  return normalizeTwkStats(stats);
}

export function recordTwkSessionComplete() {
  const store = readStore();
  const stats = normalizeTwkStats(store.twkStats);
  stats.totalSessions += 1;
  store.twkStats = stats;
  writeStore(store);
  return normalizeTwkStats(stats);
}

export function exportProgressJSON() {
  const store = readStore();
  return JSON.stringify({
    app: 'uud-memory-palace',
    version: 2,
    exportedAt: new Date().toISOString(),
    records: store.records,
    twkStats: normalizeTwkStats(store.twkStats)
  }, null, 2);
}

export function importProgressJSON(rawString) {
  if (typeof rawString !== 'string' || !rawString.trim()) {
    throw new Error('Berkas backup kosong.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawString);
  } catch {
    throw new Error('Format JSON tidak valid.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Struktur backup harus berupa objek JSON.');
  }
  if (parsed.version !== 2) {
    throw new Error('Versi skema backup tidak didukung (harus v2).');
  }
  if (!parsed.records || typeof parsed.records !== 'object' || Array.isArray(parsed.records)) {
    throw new Error('Properti "records" pada backup tidak valid.');
  }
  if (parsed.twkStats !== undefined && !isValidTwkStatsShape(parsed.twkStats)) {
    throw new Error('Properti "twkStats" pada backup tidak valid.');
  }

  const cleanRecords = {};
  for (const [locusId, rec] of Object.entries(parsed.records)) {
    if (typeof locusId !== 'string' || !locusId.trim() || !isValidRecordShape(rec)) {
      throw new Error(`Entri progres untuk "${locusId}" tidak valid.`);
    }
    cleanRecords[locusId] = normalizeRecord(rec);
  }

  const cleanTwkStats = parsed.twkStats !== undefined
    ? normalizeTwkStats(parsed.twkStats)
    : createEmptyTwkStats();

  writeStore({ version: 2, records: cleanRecords, twkStats: cleanTwkStats });
  return { count: Object.keys(cleanRecords).length, twkStats: cleanTwkStats };
}
