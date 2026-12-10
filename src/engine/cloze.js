import { shuffleArray } from '../utils/array.js';

const STOPWORDS = new Set([
  'dan', 'yang', 'di', 'ke', 'dari', 'atau', 'pada', 'dalam', 'untuk', 'atas',
  'oleh', 'itu', 'ini', 'dengan', 'adalah', 'ialah', 'maka', 'bahwa', 'akan',
  'bagi', 'serta', 'dapat', 'harus', 'tidak', 'telah', 'antara', 'sebagai',
  'menurut', 'melalui', 'supaya', 'karena', 'sebab', 'secara', 'suatu', 'satu',
  'para', 'bukan', 'hanya', 'agar', 'bila', 'jika', 'sampai', 'lebih', 'lanjut',
  'kemudian', 'seluruh', 'segala', 'setiap', 'tentang'
]);

const WORD_REGEX = /[A-Za-zÀ-ÖØ-öø-ÿ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)*/g;

// Cache per array lokus agar pengecoh Patroli tidak men-tokenisasi seluruh 89 pasal berulang kali
const candidatePoolCache = new WeakMap();

export function tokenizeVerbatim(text) {
  const tokens = [];
  let lastIndex = 0;
  WORD_REGEX.lastIndex = 0;
  let match;

  while ((match = WORD_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', raw: text.slice(lastIndex, match.index) });
    }
    tokens.push({ type: 'word', raw: match[0] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', raw: text.slice(lastIndex) });
  }
  return tokens;
}

function getCandidateWordIndices(tokens) {
  const primary = [];
  const secondary = [];
  const fallback = [];

  tokens.forEach((tok, index) => {
    if (tok.type !== 'word') return;
    const clean = tok.raw.toLowerCase();
    const isStop = STOPWORDS.has(clean);
    if (!isStop && tok.raw.length >= 5) {
      primary.push(index);
    } else if (!isStop && tok.raw.length >= 4) {
      secondary.push(index);
    } else if (!isStop && tok.raw.length >= 3) {
      fallback.push(index);
    }
  });

  if (primary.length >= 5) return primary;
  const merged = [...primary, ...secondary];
  if (merged.length >= 4) return merged.sort((a, b) => a - b);
  return [...merged, ...fallback].sort((a, b) => a - b);
}

function getCachedWordsByLocus(allLoci) {
  if (candidatePoolCache.has(allLoci)) {
    return candidatePoolCache.get(allLoci);
  }
  const byLocus = new Map();
  allLoci.forEach((locus) => {
    const otherText = getLocusVerses(locus).map((v) => v.text).join(' ');
    const otherTokens = tokenizeVerbatim(otherText);
    const otherCandidates = getCandidateWordIndices(otherTokens);
    const words = otherCandidates.map((idx) => otherTokens[idx].raw);
    byLocus.set(locus.id, words);
  });
  candidatePoolCache.set(allLoci, byLocus);
  return byLocus;
}

export function getLocusVerses(locus) {
  if (Array.isArray(locus?.verses) && locus.verses.length > 0) {
    return locus.verses;
  }
  return [{ label: locus?.code || 'Teks', text: locus?.verbatim || '' }];
}

export function formatInitialHint(word) {
  if (word.length <= 1) return word;
  return `${word[0]}${'_'.repeat(word.length - 1)}`;
}

function pickEvenlySpacedIndices(pool, targetCount, preferUniqueWords, tokens) {
  if (pool.length === 0 || targetCount <= 0) return [];
  const count = Math.min(targetCount, pool.length);

  if (count === pool.length) return [...pool];

  const chosen = [];
  const usedWords = new Set();

  // Langkah 1: ambil kandidat dengan jarak merata sepanjang teks
  for (let i = 0; i < count; i++) {
    const idealPos = Math.floor(((i + 0.5) * pool.length) / count);
    const idx = pool[Math.min(pool.length - 1, idealPos)];
    const lower = tokens[idx].raw.toLowerCase();
    if (!preferUniqueWords || !usedWords.has(lower)) {
      chosen.push(idx);
      usedWords.add(lower);
    }
  }

  // Langkah 2: lengkapi jika ada kata duplikat yang terlewat
  if (chosen.length < count) {
    for (const idx of pool) {
      if (chosen.length >= count) break;
      if (chosen.includes(idx)) continue;
      const lower = tokens[idx].raw.toLowerCase();
      if (preferUniqueWords && usedWords.has(lower)) continue;
      chosen.push(idx);
      usedWords.add(lower);
    }
  }

  if (chosen.length < count && preferUniqueWords) {
    for (const idx of pool) {
      if (chosen.length >= count) break;
      if (!chosen.includes(idx)) chosen.push(idx);
    }
  }

  return chosen.sort((a, b) => a - b);
}

/**
 * Menghasilkan token cloze untuk Mode Eksplorasi:
 * mode: 'full' | 'level1' (25%) | 'level2' (50%) | 'level3' (Huruf Awal)
 */
export function buildExploreCloze(verbatim, mode = 'full') {
  const tokens = tokenizeVerbatim(verbatim);
  if (mode === 'full') {
    return {
      mode,
      tokens: tokens.map((t) => ({ ...t, hidden: false, hint: t.raw }))
    };
  }

  const candidates = getCandidateWordIndices(tokens);
  let hiddenSet;

  if (mode === 'level3') {
    hiddenSet = new Set(candidates);
  } else {
    const ratio = mode === 'level2' ? 0.5 : 0.25;
    const targetCount = Math.max(mode === 'level2' ? 2 : 1, Math.round(candidates.length * ratio));
    hiddenSet = new Set(pickEvenlySpacedIndices(candidates, targetCount, false, tokens));
  }

  return {
    mode,
    tokens: tokens.map((t, index) => {
      if (t.type !== 'word' || !hiddenSet.has(index)) {
        return { ...t, hidden: false, hint: t.raw };
      }
      return {
        ...t,
        hidden: true,
        hint: mode === 'level3' ? formatInitialHint(t.raw) : '_'.repeat(Math.min(8, Math.max(4, t.raw.length)))
      };
    })
  };
}

/**
 * Menghasilkan kuis langkah 1 Patroli: 4 pilihan acak (kode + kata kunci)
 */
export function buildIdentificationQuiz(targetLocus, allLoci, activeZoneLoci = []) {
  const activeIds = new Set(activeZoneLoci.map((az) => az.id));
  const sameZoneOthers = shuffleArray(activeZoneLoci.filter((l) => l.id !== targetLocus.id));
  const otherZoneLoci = shuffleArray(
    allLoci.filter((l) => l.id !== targetLocus.id && !activeIds.has(l.id))
  );

  const distractors = [];
  for (const item of sameZoneOthers.slice(0, 2)) {
    distractors.push(item);
  }
  for (const item of otherZoneLoci) {
    if (distractors.length >= 3) break;
    distractors.push(item);
  }
  if (distractors.length < 3) {
    for (const item of sameZoneOthers.slice(2)) {
      if (distractors.length >= 3) break;
      distractors.push(item);
    }
  }

  const options = shuffleArray([
    { id: targetLocus.id, code: targetLocus.code, keyword: targetLocus.keyword, isCorrect: true },
    ...distractors.slice(0, 3).map((d) => ({
      id: d.id,
      code: d.code,
      keyword: d.keyword,
      isCorrect: false
    }))
  ]);

  return { targetLocusId: targetLocus.id, options };
}

/**
 * Menghasilkan kuis langkah 2 Patroli (Cloze Interaktif maks 5 rumpang + word bank).
 * Jika locus memiliki banyak ayat (verses.length > 1), memilih 1 ayat acak.
 */
export function buildPatrolCloze(targetLocus, allLoci, srsLevel = 0) {
  const verses = getLocusVerses(targetLocus);
  const isMultiVerse = verses.length > 1;
  const chosenVerse = isMultiVerse
    ? verses[Math.floor(Math.random() * verses.length)]
    : verses[0];

  const sourceText = chosenVerse.text;
  const tokens = tokenizeVerbatim(sourceText);
  const candidates = getCandidateWordIndices(tokens);

  let desiredCount = 3;
  let difficulty = 1;
  let useInitialHint = false;

  if (srsLevel >= 4) {
    desiredCount = 5;
    difficulty = 3;
    useInitialHint = true;
  } else if (srsLevel >= 2) {
    desiredCount = 4;
    difficulty = 2;
  }

  const maxAllowed = Math.min(5, candidates.length);
  const minAllowed = Math.min(3, candidates.length);
  const blankCount = Math.max(minAllowed, Math.min(maxAllowed, desiredCount));
  const blankIndices = pickEvenlySpacedIndices(candidates, blankCount, true, tokens);
  const blankLookup = new Map();
  const blanks = [];

  blankIndices.forEach((tokenIdx, orderIdx) => {
    const word = tokens[tokenIdx].raw;
    const blank = {
      blankIndex: orderIdx,
      tokenIndex: tokenIdx,
      answer: word,
      placeholder: useInitialHint ? formatInitialHint(word) : `(${orderIdx + 1})`
    };
    blanks.push(blank);
    blankLookup.set(tokenIdx, blank);
  });

  const answerLowerSet = new Set(blanks.map((b) => b.answer.toLowerCase()));
  const wordsByLocus = getCachedWordsByLocus(allLoci);
  const distractorPool = [];

  wordsByLocus.forEach((words, locusId) => {
    if (locusId === targetLocus.id) return;
    words.forEach((w) => {
      if (!answerLowerSet.has(w.toLowerCase())) {
        distractorPool.push(w);
      }
    });
  });

  const uniqueDistractors = [];
  const seenDistractor = new Set();
  for (const w of shuffleArray(distractorPool)) {
    const low = w.toLowerCase();
    if (!seenDistractor.has(low)) {
      seenDistractor.add(low);
      uniqueDistractors.push(w);
    }
    if (uniqueDistractors.length >= 3) break;
  }

  const rawBankWords = [
    ...blanks.map((b) => ({ word: b.answer, isAnswer: true })),
    ...uniqueDistractors.map((w) => ({ word: w, isAnswer: false }))
  ];

  const wordBank = shuffleArray(rawBankWords).map((item, idx) => ({
    bankId: `bank_${idx}`,
    word: item.word
  }));

  const renderedTokens = tokens.map((t, index) => {
    const blank = blankLookup.get(index);
    if (!blank) return { ...t, isBlank: false };
    return {
      ...t,
      isBlank: true,
      blankIndex: blank.blankIndex,
      placeholder: blank.placeholder
    };
  });

  return {
    difficulty,
    useInitialHint,
    verseLabel: isMultiVerse ? chosenVerse.label : null,
    tokens: renderedTokens,
    blanks,
    wordBank
  };
}
