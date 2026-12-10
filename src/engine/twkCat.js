import { ZONES } from '../data/zones/index.js';
import { TWK_CASES } from '../data/twkCases.js';
import { shuffleArray } from '../utils/array.js';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

const ZONE_CLUSTERS = [
  ['zona3a', 'zona3b', 'zona3c', 'zona3d'],
  ['zona6', 'zona7'],
  ['zona8', 'zona9'],
  ['zona12a', 'zona12b']
];

function getZoneNeighbors(zoneId, allZones) {
  const clusterSet = new Set();
  for (const group of ZONE_CLUSTERS) {
    if (group.includes(zoneId)) {
      group.forEach((id) => {
        if (id !== zoneId) clusterSet.add(id);
      });
    }
  }

  const idx = allZones.findIndex((z) => z.id === zoneId);
  const nearFirst = new Set(clusterSet);
  const nearSecond = new Set();

  if (idx !== -1) {
    [idx - 1, idx + 1].forEach((nIdx) => {
      if (nIdx >= 0 && nIdx < allZones.length) {
        const id = allZones[nIdx].id;
        if (id !== zoneId) nearFirst.add(id);
      }
    });
    [idx - 2, idx + 2].forEach((nIdx) => {
      if (nIdx >= 0 && nIdx < allZones.length) {
        const id = allZones[nIdx].id;
        if (id !== zoneId && !nearFirst.has(id)) nearSecond.add(id);
      }
    });
  }

  return {
    primaryIds: [...nearFirst],
    secondaryIds: [...nearSecond]
  };
}

function findTargetLocus(twkCase, allZones) {
  const expectedZone = allZones.find((z) => z.id === twkCase.zoneId);
  if (expectedZone) {
    const found = expectedZone.loci.find((l) => l.id === twkCase.targetLocusId);
    if (found) return { zone: expectedZone, locus: found };
  }
  for (const zone of allZones) {
    const found = zone.loci.find((l) => l.id === twkCase.targetLocusId);
    if (found) return { zone, locus: found };
  }
  return null;
}

/**
 * Membangun soal pilihan ganda CAT 5 opsi (A-E) untuk satu kasus TWK.
 * Prioritas pengecoh:
 * 1. Maksimal 2 lokus lain dari zona yang sama.
 * 2. Zona tetangga / serumpun (klaster bab & indeks ±1/±2).
 * 3. Fallback acak dari zona lain.
 */
export function buildCatQuestion(twkCase, allZones = ZONES) {
  const targetEntry = findTargetLocus(twkCase, allZones);
  if (!targetEntry) {
    throw new Error(`Lokus target "${twkCase?.targetLocusId}" tidak ditemukan.`);
  }

  const { zone: sourceZone, locus: targetLocus } = targetEntry;
  const usedIds = new Set([targetLocus.id]);
  const distractors = [];

  const pushUnique = (candidates, limit) => {
    for (const locus of shuffleArray(candidates)) {
      if (distractors.length >= 4 || limit <= 0) break;
      if (usedIds.has(locus.id)) continue;
      usedIds.add(locus.id);
      distractors.push(locus);
      limit -= 1;
    }
  };

  // 1. Maksimal 2 pengecoh dari zona yang sama
  const sameZoneOthers = sourceZone.loci.filter((l) => l.id !== targetLocus.id);
  pushUnique(sameZoneOthers, 2);

  // 2. Pengecoh dari zona serumpun / tetangga terdekat (±1, lalu ±2)
  const { primaryIds, secondaryIds } = getZoneNeighbors(sourceZone.id, allZones);
  const primaryPool = allZones
    .filter((z) => primaryIds.includes(z.id))
    .flatMap((z) => z.loci);
  pushUnique(primaryPool, 4 - distractors.length);

  if (distractors.length < 4) {
    const secondaryPool = allZones
      .filter((z) => secondaryIds.includes(z.id))
      .flatMap((z) => z.loci);
    pushUnique(secondaryPool, 4 - distractors.length);
  }

  // 3. Fallback acak dari zona lain
  if (distractors.length < 4) {
    const fallbackOtherZones = allZones
      .filter((z) => z.id !== sourceZone.id)
      .flatMap((z) => z.loci);
    pushUnique(fallbackOtherZones, 4 - distractors.length);
  }

  // 4. Fallback darurat jika dataset uji sangat kecil (sisa lokus zona sama)
  if (distractors.length < 4) {
    pushUnique(sameZoneOthers, 4 - distractors.length);
  }

  const rawOptions = shuffleArray([targetLocus, ...distractors.slice(0, 4)]);
  const options = rawOptions.map((locus, idx) => ({
    letter: OPTION_LETTERS[idx] || String.fromCharCode(65 + idx),
    locusId: locus.id,
    code: locus.code,
    title: locus.title,
    text: `${locus.code} — ${locus.title}`,
    isCorrect: locus.id === targetLocus.id
  }));

  return {
    id: twkCase.id,
    zoneId: twkCase.zoneId,
    targetLocusId: twkCase.targetLocusId,
    citation: twkCase.citation,
    topic: twkCase.topic,
    scenario: twkCase.scenario,
    explanation: twkCase.explanation,
    options
  };
}

function pickCrossZoneCases(allCases, count) {
  if (!Number.isFinite(count) || count <= 0 || count >= allCases.length) {
    return shuffleArray(allCases);
  }

  const byZone = new Map();
  allCases.forEach((c) => {
    let list = byZone.get(c.zoneId);
    if (!list) {
      list = [];
      byZone.set(c.zoneId, list);
    }
    list.push(c);
  });

  const queues = shuffleArray([...byZone.values()]).map((list) => shuffleArray(list));
  const picked = [];
  const pickedIds = new Set();

  // Putaran bertingkat agar distribusi lintas zona merata sebelum mengacak urutan final
  while (picked.length < count) {
    let addedInRound = 0;
    const roundOrder = shuffleArray(queues.filter((q) => q.length > 0));
    if (roundOrder.length === 0) break;

    for (const q of roundOrder) {
      if (picked.length >= count) break;
      const item = q.pop();
      if (item && !pickedIds.has(item.id)) {
        pickedIds.add(item.id);
        picked.push(item);
        addedInRound += 1;
      }
    }
    if (addedInRound === 0) break;
  }

  return shuffleArray(picked);
}

/**
 * Membangun sesi Simulasi CAT ('cat_all') atau Latih Soal Salah ('mistake_drill').
 */
export function buildCatSession({
  mode = 'cat_all',
  count = 15,
  allZones = ZONES,
  missedCaseIds = []
} = {}) {
  let selectedCases;

  if (mode === 'mistake_drill') {
    const missedSet = new Set(Array.isArray(missedCaseIds) ? missedCaseIds : []);
    const missedPool = TWK_CASES.filter((c) => missedSet.has(c.id));
    selectedCases = shuffleArray(missedPool);
  } else {
    const numericCount = count === 'all' ? TWK_CASES.length : Math.max(1, Number(count) || 15);
    selectedCases = pickCrossZoneCases(TWK_CASES, numericCount);
  }

  const questions = selectedCases.map((twkCase) => buildCatQuestion(twkCase, allZones));

  return {
    mode: mode === 'mistake_drill' ? 'mistake_drill' : 'cat_all',
    total: questions.length,
    questions
  };
}
