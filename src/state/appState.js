import { ZONES } from '../data/zones/index.js';

const GRAPHICS_MODE_KEY = 'uud_palace_graphics_mode_v1';

/**
 * Membaca preferensi mode grafis ('standard' | 'battery_saver') dari localStorage.
 *
 * @returns {'standard' | 'battery_saver'}
 */
export function loadGraphicsModePref() {
  try {
    return localStorage.getItem(GRAPHICS_MODE_KEY) === 'battery_saver' ? 'battery_saver' : 'standard';
  } catch {
    return 'standard';
  }
}

/**
 * Menyimpan preferensi mode grafis ke localStorage.
 *
 * @param {'standard' | 'battery_saver'} mode
 */
export function saveGraphicsModePref(mode) {
  try {
    localStorage.setItem(GRAPHICS_MODE_KEY, mode);
  } catch {
    // Abaikan jika penyimpanan dibatasi browser
  }
}

/**
 * State terpusat aplikasi agar mudah dipantau dan di-debug oleh developer baru.
 * Menggantikan belasan variabel global yang sebelumnya tersebar di main.js.
 */
export const appState = {
  activeZone: ZONES[0],
  activeMode: 'explore', // 'explore' | 'patrol' | 'twk'
  focusedTarget: null,
  openedLocus: null,
  openedTwkSheet: false,

  // Mode Eksplorasi (Tab Teks & Cloze Preview)
  exploreClozeMode: 'full',
  exploreVerseIndex: 0, // -1 berarti tampilkan semua ayat

  // Modal Peta Zona & PWA
  zoneModalFilter: 'all', // 'all' | 'due' | 'incomplete'
  zoneSearchQuery: '',
  deferredInstallPrompt: null,
  graphicsMode: loadGraphicsModePref(),

  // Tur Otomatis (Auto-Walk)
  autoWalk: {
    active: false,
    paused: false,
    autoVoice: false,
    loci: [],
    index: 0,
    phase: 'idle', // 'idle' | 'moving' | 'dwelling' | 'speaking' | 'post_speech_wait' | 'completed'
    targetSpot: null,
    targetYaw: 0,
    dwellRemaining: 0,
    lastDisplayedSec: -1,
    speechToken: 0
  },

  // Text-to-Speech di Mode Eksplorasi
  tts: {
    locusId: null,
    mode: null, // 'full' | 'single'
    activeSegmentIndex: -1,
    targetVerseIndex: -1,
    segmentOffset: 0,
    speaking: false
  },

  // Mode Kasus TWK 3D Spasial
  twk: {
    openedFromModeSwitch: false,
    cardCollapsed: false,
    pendingLocus: null,
    pendingZoneMove: null,
    session: null
  },

  // Simulasi CAT Lintas Zona & Mistake Drill
  cat: {
    count: 15, // 15 | 30
    useTimer: true,
    session: null,
    timerId: null,
    lastTickMs: 0,
    exitConfirmOpen: false
  },

  // Menyimpan ID lokus yang sudah lolos pada sesi patroli saat ini per zona
  patrolSolvedByZone: new Map()
};

/**
 * Mengambil Set ID lokus yang sudah terungkap di Mode Patroli untuk zona tertentu.
 *
 * @param {string} [zoneId=appState.activeZone.id]
 * @returns {Set<string>}
 */
export function getPatrolSolvedSet(zoneId = appState.activeZone.id) {
  let set = appState.patrolSolvedByZone.get(zoneId);
  if (!set) {
    set = new Set();
    appState.patrolSolvedByZone.set(zoneId, set);
  }
  return set;
}
