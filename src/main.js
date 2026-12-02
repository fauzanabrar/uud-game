import * as THREE from 'three';
import { ZONES, getZoneById } from './data/zones/index.js';
import { RoomBuilder } from './world/roomBuilder.js';
import { MobileFreeRoamControls } from './engine/controls.js';
import {
  getLocusRecord,
  getLocusStatus,
  getSrsIntervalDays,
  getZoneStats,
  markExplored,
  recordPatrolResult,
  getTwkStats,
  recordTwkAnswer,
  recordTwkSessionComplete,
  exportProgressJSON,
  importProgressJSON
} from './engine/storage.js';
import {
  buildExploreCloze,
  buildIdentificationQuiz,
  buildPatrolCloze,
  getLocusVerses
} from './engine/cloze.js';
import { TWK_CASES, getTwkCasesByZone } from './data/twkCases.js';
import { soundFX } from './engine/audio.js';

const ALL_LOCI = ZONES.flatMap((z) => z.loci);

const ZONE_UI_ACCENTS = {
  zona0: {
    accent: '#f59e0b',
    ink: '#b45309',
    soft: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.42)',
    fg: '#111827'
  },
  zona1: {
    accent: '#e11d48',
    ink: '#be123c',
    soft: 'rgba(225, 29, 72, 0.12)',
    border: 'rgba(225, 29, 72, 0.36)',
    fg: '#ffffff'
  },
  zona2: {
    accent: '#10b981',
    ink: '#047857',
    soft: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(16, 185, 129, 0.4)',
    fg: '#ffffff'
  },
  zona3a: {
    accent: '#2563eb',
    ink: '#1d4ed8',
    soft: 'rgba(37, 99, 235, 0.13)',
    border: 'rgba(37, 99, 235, 0.38)',
    fg: '#ffffff'
  },
  zona3b: {
    accent: '#c2410c',
    ink: '#9a3412',
    soft: 'rgba(194, 65, 12, 0.13)',
    border: 'rgba(194, 65, 12, 0.38)',
    fg: '#ffffff'
  },
  zona3c: {
    accent: '#991b1b',
    ink: '#7f1d1d',
    soft: 'rgba(153, 27, 27, 0.13)',
    border: 'rgba(153, 27, 27, 0.38)',
    fg: '#ffffff'
  },
  zona3d: {
    accent: '#0f766e',
    ink: '#115e59',
    soft: 'rgba(15, 118, 110, 0.13)',
    border: 'rgba(15, 118, 110, 0.38)',
    fg: '#ffffff'
  },
  zona4: {
    accent: '#b45309',
    ink: '#78350f',
    soft: 'rgba(180, 83, 9, 0.13)',
    border: 'rgba(180, 83, 9, 0.38)',
    fg: '#ffffff'
  },
  zona5: {
    accent: '#4d7c0f',
    ink: '#3f6212',
    soft: 'rgba(77, 124, 15, 0.13)',
    border: 'rgba(77, 124, 15, 0.38)',
    fg: '#ffffff'
  },
  zona6: {
    accent: '#3730a3',
    ink: '#312e81',
    soft: 'rgba(55, 48, 163, 0.13)',
    border: 'rgba(55, 48, 163, 0.38)',
    fg: '#ffffff'
  },
  zona7: {
    accent: '#9f1239',
    ink: '#881337',
    soft: 'rgba(159, 18, 57, 0.13)',
    border: 'rgba(159, 18, 57, 0.38)',
    fg: '#ffffff'
  },
  zona8: {
    accent: '#047857',
    ink: '#064e3b',
    soft: 'rgba(4, 120, 87, 0.13)',
    border: 'rgba(4, 120, 87, 0.38)',
    fg: '#ffffff'
  },
  zona9: {
    accent: '#1e3a8a',
    ink: '#1e3a8a',
    soft: 'rgba(30, 58, 138, 0.13)',
    border: 'rgba(30, 58, 138, 0.38)',
    fg: '#ffffff'
  },
  zona10: {
    accent: '#991b1b',
    ink: '#7f1d1d',
    soft: 'rgba(153, 27, 27, 0.13)',
    border: 'rgba(153, 27, 27, 0.38)',
    fg: '#ffffff'
  },
  zona11: {
    accent: '#b91c1c',
    ink: '#991b1b',
    soft: 'rgba(185, 28, 28, 0.13)',
    border: 'rgba(185, 28, 28, 0.38)',
    fg: '#ffffff'
  },
  zona12a: {
    accent: '#0f766e',
    ink: '#115e59',
    soft: 'rgba(15, 118, 110, 0.13)',
    border: 'rgba(15, 118, 110, 0.38)',
    fg: '#ffffff'
  },
  zona12b: {
    accent: '#581c87',
    ink: '#4c1d95',
    soft: 'rgba(88, 28, 135, 0.13)',
    border: 'rgba(88, 28, 135, 0.38)',
    fg: '#ffffff'
  },
  zona13: {
    accent: '#92400e',
    ink: '#78350f',
    soft: 'rgba(146, 64, 14, 0.13)',
    border: 'rgba(146, 64, 14, 0.38)',
    fg: '#ffffff'
  },
  zona14: {
    accent: '#ca8a04',
    ink: '#854d0e',
    soft: 'rgba(202, 138, 4, 0.14)',
    border: 'rgba(202, 138, 4, 0.42)',
    fg: '#111827'
  },
  zona15: {
    accent: '#991b1b',
    ink: '#7f1d1d',
    soft: 'rgba(153, 27, 27, 0.13)',
    border: 'rgba(153, 27, 27, 0.38)',
    fg: '#ffffff'
  },
  zona16: {
    accent: '#7f1d1d',
    ink: '#7f1d1d',
    soft: 'rgba(127, 29, 29, 0.13)',
    border: 'rgba(127, 29, 29, 0.38)',
    fg: '#ffffff'
  }
};

function applyZoneCssTheme(zone) {
  const palette = ZONE_UI_ACCENTS[zone.id] || {
    accent: zone.room.accentColor || '#f59e0b',
    ink: '#0f172a',
    soft: 'rgba(59, 130, 246, 0.12)',
    border: 'rgba(59, 130, 246, 0.38)',
    fg: '#ffffff'
  };
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--zone-accent', palette.accent);
  rootStyle.setProperty('--zone-accent-ink', palette.ink);
  rootStyle.setProperty('--zone-accent-soft', palette.soft);
  rootStyle.setProperty('--zone-accent-border', palette.border);
  rootStyle.setProperty('--zone-accent-fg', palette.fg);
}

const canvas = document.getElementById('canvas3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#e0f2fe');

// FOV 80° agar pandangan horizontal tetap luas di layar portrait
const camera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 45);
const roomBuilder = new RoomBuilder(scene);
const raycaster = new THREE.Raycaster();

let activeZone = ZONES[0];
let activeMode = 'explore'; // 'explore' | 'patrol' | 'twk'
let focusedTarget = null;
let openedLocus = null;
let openedTwkSheet = false;
let exploreClozeMode = 'full';
let exploreVerseIndex = 0; // -1 = Semua ayat
let toastTimer = null;
let zoneModalFilter = 'all'; // 'all' | 'due' | 'incomplete'
let zoneSearchQuery = '';
let deferredInstallPrompt = null;

const twkState = {
  modeBeforeSetup: 'explore',
  openedFromModeSwitch: false,
  setupScope: 'activeZone', // 'activeZone' | 'allZones'
  setupCount: '5', // '5' | '10' | 'all'
  setupMissedOnly: false,
  cardCollapsed: false,
  pendingLocus: null,
  pendingZoneMove: null,
  session: null
};

// Menyimpan ID objek yang sudah lolos pada sesi patroli saat ini per zona
const patrolSolvedByZone = new Map();

function getPatrolSolvedSet(zoneId = activeZone.id) {
  let set = patrolSolvedByZone.get(zoneId);
  if (!set) {
    set = new Set();
    patrolSolvedByZone.set(zoneId, set);
  }
  return set;
}

// Elemen UI
const ui = {
  zoneTitle: document.getElementById('zone-title'),
  zoneProgress: document.getElementById('zone-progress'),
  zoneProgressFill: document.getElementById('zone-progress-fill'),
  btnAudio: document.getElementById('btn-audio'),
  iconSoundOn: document.getElementById('icon-sound-on'),
  iconSoundOff: document.getElementById('icon-sound-off'),
  btnModeExplore: document.getElementById('btn-mode-explore'),
  btnModePatrol: document.getElementById('btn-mode-patrol'),
  btnModeTwk: document.getElementById('btn-mode-twk'),
  toast: document.getElementById('toast'),
  minimap: document.getElementById('minimap'),
  reticle: document.getElementById('reticle'),
  reticleLabel: document.getElementById('reticle-label'),
  btnAction: document.getElementById('btn-action'),
  sheet: document.getElementById('bottom-sheet'),
  sheetHandle: document.getElementById('sheet-handle'),
  sheetBadge: document.getElementById('sheet-badge'),
  sheetTitle: document.getElementById('sheet-title'),
  explorePanel: document.getElementById('explore-panel'),
  sheetBody: document.getElementById('sheet-body'),
  tabVisual: document.getElementById('tab-visual'),
  tabText: document.getElementById('tab-text'),
  tabTwk: document.getElementById('tab-twk'),
  btnMarkDone: document.getElementById('btn-mark-done'),
  patrolPanel: document.getElementById('patrol-panel'),
  patrolStepLabel: document.getElementById('patrol-step-label'),
  patrolBody: document.getElementById('patrol-body'),
  patrolFeedback: document.getElementById('patrol-feedback'),
  patrolFooter: document.getElementById('patrol-footer'),
  twkPanel: document.getElementById('twk-panel'),
  twkResultPill: document.getElementById('twk-result-pill'),
  twkBody: document.getElementById('twk-body'),
  twkFooter: document.getElementById('twk-footer'),
  twkCard: document.getElementById('twk-card'),
  twkQProgress: document.getElementById('twk-q-progress'),
  twkQScore: document.getElementById('twk-q-score'),
  twkQScope: document.getElementById('twk-q-scope'),
  btnTwkToggle: document.getElementById('btn-twk-toggle'),
  twkScenarioText: document.getElementById('twk-scenario-text'),
  twkHintText: document.getElementById('twk-hint-text'),
  btnTwkHint: document.getElementById('btn-twk-hint'),
  btnTwkNextInline: document.getElementById('btn-twk-next-inline'),
  btnTwkConfig: document.getElementById('btn-twk-config'),
  twkConfirmBar: document.getElementById('twk-confirm-bar'),
  btnTwkCancel: document.getElementById('btn-twk-cancel'),
  btnTwkConfirm: document.getElementById('btn-twk-confirm'),
  twkSetupModal: document.getElementById('twk-setup-modal'),
  twkSetupHistory: document.getElementById('twk-setup-history'),
  btnScopeActive: document.getElementById('btn-scope-active'),
  twkScopeActiveName: document.getElementById('twk-scope-active-name'),
  twkScopeActiveCount: document.getElementById('twk-scope-active-count'),
  btnScopeAll: document.getElementById('btn-scope-all'),
  twkScopeAllCount: document.getElementById('twk-scope-all-count'),
  twkPoolNote: document.getElementById('twk-pool-note'),
  twkCountBtns: document.querySelectorAll('.twk-count-btn'),
  twkMissedFilterWrap: document.getElementById('twk-missed-filter-wrap'),
  btnTwkMissedOnly: document.getElementById('btn-twk-missed-only'),
  twkMissedLabel: document.getElementById('twk-missed-label'),
  btnTwkSetupCancel: document.getElementById('btn-twk-setup-cancel'),
  btnCloseTwkSetup: document.getElementById('btn-close-twk-setup'),
  btnTwkStart: document.getElementById('btn-twk-start'),
  twkZoneConfirmModal: document.getElementById('twk-zone-confirm-modal'),
  twkZoneConfirmText: document.getElementById('twk-zone-confirm-text'),
  btnTwkZoneStay: document.getElementById('btn-twk-zone-stay'),
  btnTwkZoneMove: document.getElementById('btn-twk-zone-move'),
  zoneModal: document.getElementById('zone-modal'),
  zoneList: document.getElementById('zone-list'),
  zoneOnlineBadge: document.getElementById('zone-online-badge'),
  zoneMasteryBadge: document.getElementById('zone-mastery-badge'),
  zoneGlobalFraction: document.getElementById('zone-global-fraction'),
  zoneGlobalFill: document.getElementById('zone-global-fill'),
  zoneStatLearned: document.getElementById('zone-stat-learned'),
  zoneStatDue: document.getElementById('zone-stat-due'),
  zoneStatTwk: document.getElementById('zone-stat-twk'),
  zoneSearchWrap: document.getElementById('zone-search-wrap'),
  inputZoneSearch: document.getElementById('input-zone-search'),
  btnClearZoneSearch: document.getElementById('btn-clear-zone-search'),
  zoneFilterBar: document.getElementById('zone-filter-bar'),
  zoneFilterBtns: document.querySelectorAll('.zone-filter-btn'),
  btnInstallPwa: document.getElementById('btn-install-pwa'),
  btnExportBackup: document.getElementById('btn-export-backup'),
  btnImportBackup: document.getElementById('btn-import-backup'),
  inputImportBackup: document.getElementById('input-import-backup')
};

const minimapCtx = ui.minimap.getContext('2d');
const MINIMAP_CSS_W = 84;
const MINIMAP_CSS_H = 104;

function resizeMinimap() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ui.minimap.width = MINIMAP_CSS_W * dpr;
  ui.minimap.height = MINIMAP_CSS_H * dpr;
  minimapCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeMinimap();

function showToast(message, isError = false) {
  if (toastTimer) clearTimeout(toastTimer);
  ui.toast.textContent = message;
  ui.toast.classList.toggle('is-error', isError);
  ui.toast.classList.remove('hidden');
  toastTimer = setTimeout(() => {
    ui.toast.classList.add('hidden');
  }, 3400);
}

function syncAudioButtonUI() {
  const muted = soundFX.isMuted();
  ui.btnAudio.classList.toggle('is-muted', muted);
  ui.btnAudio.setAttribute('aria-pressed', String(muted));
  ui.iconSoundOn.classList.toggle('hidden', muted);
  ui.iconSoundOff.classList.toggle('hidden', !muted);
}
syncAudioButtonUI();

function drawMinimap() {
  const ctx = minimapCtx;
  const w = MINIMAP_CSS_W;
  const h = MINIMAP_CSS_H;
  const pad = 8;

  ctx.clearRect(0, 0, w, h);

  const rw = activeZone.room.width;
  const rd = activeZone.room.depth;
  const scale = Math.min((w - pad * 2) / rw, (h - pad * 2) / rd);
  const drawW = rw * scale;
  const drawH = rd * scale;
  const ox = (w - drawW) / 2;
  const oy = (h - drawH) / 2;

  const toMapX = (wx) => ox + (wx + rw / 2) * scale;
  const toMapY = (wz) => oy + (wz + rd / 2) * scale;

  // Latar denah ruangan tema terang
  ctx.fillStyle = 'rgba(241, 245, 249, 0.94)';
  ctx.fillRect(ox, oy, drawW, drawH);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(ox, oy, drawW, drawH);

  // Jalur urutan hanya tampil saat Mode Eksplorasi
  if (activeMode === 'explore') {
    ctx.beginPath();
    ctx.moveTo(toMapX(activeZone.spawn.x), toMapY(activeZone.spawn.z));
    activeZone.loci.forEach((l) => ctx.lineTo(toMapX(l.position[0]), toMapY(l.position[2])));
    ctx.lineTo(toMapX(activeZone.portal.x), toMapY(activeZone.portal.z));
    ctx.strokeStyle = activeZone.room.accentColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Penanda Portal
  const px = toMapX(activeZone.portal.x);
  const py = toMapY(activeZone.portal.z);
  ctx.fillStyle = focusedTarget?.kind === 'portal' ? '#10b981' : '#059669';
  ctx.fillRect(px - 6, py - 2.5, 12, 5);

  const patrolSolved = getPatrolSolvedSet();

  // Titik Podium Loci
  activeZone.loci.forEach((locus) => {
    const lx = toMapX(locus.position[0]);
    const ly = toMapY(locus.position[2]);
    const isFocused = focusedTarget?.kind === 'locus' && focusedTarget.locus.id === locus.id;

    if (isFocused) {
      ctx.beginPath();
      ctx.arc(lx, ly, 6, 0, Math.PI * 2);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    let dotColor = '#3b82f6';
    if (activeMode === 'patrol') {
      dotColor = patrolSolved.has(locus.id) ? '#10b981' : '#8b5cf6';
    } else if (activeMode === 'twk') {
      dotColor = twkState.session?.revealedLocusIds.has(locus.id) ? '#10b981' : '#3b82f6';
    } else {
      const status = getLocusStatus(locus.id);
      if (status === 'fresh') dotColor = '#10b981';
      else if (status === 'due') dotColor = '#f97316';
    }

    ctx.beginPath();
    ctx.arc(lx, ly, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = dotColor;
    ctx.fill();
  });

  // Posisi & Arah Pandang Pemain
  const ux = toMapX(camera.position.x);
  const uy = toMapY(camera.position.z);
  const fx = -Math.sin(controls.yaw);
  const fy = -Math.cos(controls.yaw);
  const rx = Math.cos(controls.yaw);
  const ry = -Math.sin(controls.yaw);

  ctx.beginPath();
  ctx.moveTo(ux, uy);
  ctx.lineTo(ux + (fx * 14 - rx * 8), uy + (fy * 14 - ry * 8));
  ctx.lineTo(ux + (fx * 14 + rx * 8), uy + (fy * 14 + ry * 8));
  ctx.closePath();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.16)';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(ux + fx * 6.5, uy + fy * 6.5);
  ctx.lineTo(ux - fx * 3.5 + rx * 4, uy - fy * 3.5 + ry * 4);
  ctx.lineTo(ux - fx * 2, uy - fy * 2);
  ctx.lineTo(ux - fx * 3.5 - rx * 4, uy - fy * 3.5 - ry * 4);
  ctx.closePath();
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function findLocusEntry(locusId) {
  for (const zone of ZONES) {
    const locus = zone.loci.find((l) => l.id === locusId);
    if (locus) return { zone, locus };
  }
  return null;
}

function shuffleCopy(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function syncModeButtonsUI() {
  ui.btnModeExplore.classList.toggle('active', activeMode === 'explore');
  ui.btnModePatrol.classList.toggle('active', activeMode === 'patrol');
  ui.btnModeTwk.classList.toggle('active', activeMode === 'twk');
}

function syncTwkCard() {
  const sess = twkState.session;
  const shouldShow = activeMode === 'twk' && Boolean(sess) && !sess.finished;

  if (!shouldShow) {
    ui.twkCard.classList.add('hidden');
    document.body.classList.remove('twk-card-expanded', 'twk-card-collapsed');
    return;
  }

  const currentCase = sess.cases[sess.index];
  ui.twkCard.classList.remove('hidden');
  ui.twkCard.classList.toggle('is-collapsed', twkState.cardCollapsed);
  document.body.classList.toggle('twk-card-expanded', !twkState.cardCollapsed);
  document.body.classList.toggle('twk-card-collapsed', twkState.cardCollapsed);

  ui.btnTwkToggle.textContent = twkState.cardCollapsed ? 'Lihat Soal ▾' : 'Lipat ▴';
  ui.btnTwkToggle.setAttribute('aria-expanded', String(!twkState.cardCollapsed));

  ui.twkQProgress.textContent = `Soal ${sess.index + 1} / ${sess.cases.length}`;
  ui.twkQScore.textContent = `Skor: ${sess.score}`;
  ui.twkQScope.textContent = sess.scope === 'allZones' ? 'Lintas Zona' : activeZone.title.split(':')[0];

  ui.twkScenarioText.textContent = currentCase ? currentCase.scenario : '';
  if (sess.hintUsedCurrent && currentCase) {
    ui.twkHintText.textContent = `Petunjuk: ${currentCase.hint}`;
    ui.twkHintText.classList.remove('hidden');
    ui.btnTwkHint.disabled = true;
    ui.btnTwkHint.textContent = 'Petunjuk Terbuka';
  } else {
    ui.twkHintText.textContent = '';
    ui.twkHintText.classList.add('hidden');
    ui.btnTwkHint.disabled = sess.questionResolved;
    ui.btnTwkHint.textContent = 'Petunjuk';
  }

  ui.btnTwkNextInline.classList.toggle('hidden', !sess.questionResolved);
  ui.btnTwkNextInline.textContent = sess.index + 1 >= sess.cases.length ? 'Ringkasan Sesi →' : 'Soal Berikutnya →';
}

function updateProgressHUD() {
  ui.zoneTitle.textContent = activeZone.title;

  if (activeMode === 'patrol') {
    const total = activeZone.loci.length;
    const solved = getPatrolSolvedSet().size;
    const pct = total ? Math.round((solved / total) * 100) : 0;
    ui.zoneProgress.textContent = solved === total
      ? `${solved} / ${total} Patroli Bersih ✓`
      : `Patroli: ${solved} / ${total} Terungkap`;
    ui.zoneProgressFill.style.width = `${pct}%`;
    return;
  }

  if (activeMode === 'twk') {
    const sess = twkState.session;
    if (!sess) {
      ui.zoneProgress.textContent = 'Kasus TWK • Siap Simulasi';
      ui.zoneProgressFill.style.width = '0%';
      return;
    }
    const total = sess.cases.length;
    const done = sess.finished ? total : sess.index + (sess.questionResolved ? 1 : 0);
    const pct = total ? Math.round((done / total) * 100) : 0;
    ui.zoneProgress.textContent = sess.finished
      ? `TWK Selesai • Skor ${sess.score} / ${total}`
      : `TWK Soal ${sess.index + 1} / ${total} • Skor ${sess.score}`;
    ui.zoneProgressFill.style.width = `${pct}%`;
    return;
  }

  const stats = getZoneStats(activeZone);
  const pct = stats.total ? Math.round((stats.learned / stats.total) * 100) : 0;
  ui.zoneProgress.textContent = stats.due > 0
    ? `${stats.learned} / ${stats.total} Dipelajari • ${stats.due} Perlu Patroli`
    : `${stats.learned} / ${stats.total} Dipelajari`;
  ui.zoneProgressFill.style.width = `${pct}%`;
}

function syncRoomModeVisuals(immediateFog = false) {
  roomBuilder.applyModeState({
    mode: activeMode,
    patrolSolvedSet: getPatrolSolvedSet(),
    twkRevealedIds: twkState.session ? twkState.session.revealedLocusIds : null,
    getLocusStatus,
    immediateFog
  });
}

function setMode(nextMode) {
  if (nextMode === 'twk') {
    if (activeMode === 'twk' && (!twkState.session || twkState.session.finished)) {
      openTwkSetupModal(false);
      return;
    }
    if (activeMode !== 'twk') {
      twkState.modeBeforeSetup = activeMode;
      openTwkSetupModal(true);
      return;
    }
    openTwkSetupModal(false);
    return;
  }

  if (activeMode === nextMode) return;
  closeTwkConfirm(false);
  closeTwkZoneConfirm(false);
  if (openedLocus || openedTwkSheet) closeSheet();

  if (activeMode === 'twk') {
    twkState.session = null;
    syncTwkCard();
  }

  activeMode = nextMode;
  syncModeButtonsUI();

  if (nextMode === 'patrol') {
    // Mulai sesi patroli berkabut baru untuk ruangan saat ini
    patrolSolvedByZone.set(activeZone.id, new Set());
    showToast('Mode Patroli aktif: kenali benda dalam kabut!');
  }

  syncRoomModeVisuals(false);
  updateProgressHUD();
}

function appendExploreClozeTokens(container, rawText) {
  const { tokens } = buildExploreCloze(rawText, exploreClozeMode);
  tokens.forEach((tok) => {
    if (!tok.hidden) {
      container.appendChild(document.createTextNode(tok.raw));
      return;
    }

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'cloze-reveal-chip';
    chip.textContent = tok.hint;
    chip.dataset.revealed = '0';
    chip.addEventListener('click', () => {
      const revealed = chip.dataset.revealed === '1';
      chip.dataset.revealed = revealed ? '0' : '1';
      chip.classList.toggle('is-revealed', !revealed);
      chip.textContent = revealed ? tok.hint : tok.raw;
    });
    container.appendChild(chip);
  });
}

function renderExploreTextTab(locus) {
  const nodes = [];
  const summaryP = document.createElement('p');
  summaryP.textContent = locus.summary;
  nodes.push(summaryP);

  const verses = getLocusVerses(locus);
  if (verses.length > 1) {
    if (exploreVerseIndex >= verses.length) exploreVerseIndex = 0;

    const verseTabs = document.createElement('div');
    verseTabs.className = 'verse-tabs';

    verses.forEach((v, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `verse-tab-btn${exploreVerseIndex === idx ? ' active' : ''}`;
      btn.textContent = v.label;
      btn.addEventListener('click', () => {
        exploreVerseIndex = idx;
        renderExploreTextTab(locus);
      });
      verseTabs.appendChild(btn);
    });

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = `verse-tab-btn${exploreVerseIndex === -1 ? ' active' : ''}`;
    allBtn.textContent = 'Semua';
    allBtn.addEventListener('click', () => {
      exploreVerseIndex = -1;
      renderExploreTextTab(locus);
    });
    verseTabs.appendChild(allBtn);

    nodes.push(verseTabs);
  } else {
    exploreVerseIndex = 0;
  }

  // Toolbar pilih level cloze preview
  const toolbar = document.createElement('div');
  toolbar.className = 'cloze-toolbar';

  const label = document.createElement('span');
  label.className = 'cloze-toolbar-label';
  label.textContent = 'Latihan:';
  toolbar.appendChild(label);

  const modes = [
    { id: 'full', label: 'Utuh' },
    { id: 'level1', label: '25%' },
    { id: 'level2', label: '50%' },
    { id: 'level3', label: 'Huruf Awal' }
  ];

  modes.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cloze-mode-btn${exploreClozeMode === m.id ? ' active' : ''}`;
    btn.textContent = m.label;
    btn.addEventListener('click', () => {
      exploreClozeMode = m.id;
      renderExploreTextTab(locus);
    });
    toolbar.appendChild(btn);
  });
  nodes.push(toolbar);

  // Kotak teks verbatim + chip tap-to-reveal
  const box = document.createElement('div');
  box.className = 'verbatim-box';

  if (verses.length > 1 && exploreVerseIndex === -1) {
    verses.forEach((v) => {
      const block = document.createElement('div');
      block.className = 'verse-block';

      const blockLabel = document.createElement('div');
      blockLabel.className = 'verse-block-label';
      blockLabel.textContent = v.label;

      const blockText = document.createElement('div');
      appendExploreClozeTokens(blockText, v.text);

      block.append(blockLabel, blockText);
      box.appendChild(block);
    });
  } else {
    const current = verses[Math.max(0, exploreVerseIndex)];
    if (current) {
      appendExploreClozeTokens(box, current.text);
    }
  }

  nodes.push(box);
  ui.tabText.replaceChildren(...nodes);
}

function buildExploreVisualAndTwk(locus) {
  const chip = document.createElement('div');
  chip.className = 'keyword-chip';
  const strong = document.createElement('strong');
  strong.textContent = 'Kata Kunci: ';
  chip.append(strong, document.createTextNode(locus.keyword));

  const visualP = document.createElement('p');
  visualP.textContent = locus.visualMeaning;
  ui.tabVisual.replaceChildren(chip, visualP);

  const rec = getLocusRecord(locus.id);
  const status = getLocusStatus(locus.id);
  const twkP = document.createElement('p');
  twkP.textContent = locus.twkTip;

  const srsInfo = document.createElement('div');
  srsInfo.className = 'verbatim-box';
  const statusLabel = status === 'new' ? 'Belum dipelajari' : status === 'due' ? 'Perlu Patroli ulang' : 'Terjadwal';
  const intervalText = rec.level > 0 ? ` • Interval ${getSrsIntervalDays(rec.level)} hari` : '';
  srsInfo.textContent = `Status SRS: ${statusLabel} (Level ${rec.level}/5 • Streak ${rec.streak}${intervalText})`;

  ui.tabTwk.replaceChildren(twkP, srsInfo);
}

function setPatrolFeedback(message = '', isSuccess = false) {
  if (!message) {
    ui.patrolFeedback.textContent = '';
    ui.patrolFeedback.classList.add('hidden');
    ui.patrolFeedback.classList.remove('is-success');
    return;
  }
  ui.patrolFeedback.textContent = message;
  ui.patrolFeedback.classList.toggle('is-success', isSuccess);
  ui.patrolFeedback.classList.remove('hidden');
}

function startPatrolQuiz(locus) {
  let hadMistake = false;

  const showStep1 = () => {
    ui.sheetBadge.textContent = `Patroli Aktif • Objek #${locus.order}`;
    ui.sheetTitle.textContent = 'Identifikasi Benda 3D';
    ui.patrolStepLabel.textContent = 'Langkah 1 dari 2 • Identifikasi Pasal / Alinea';
    setPatrolFeedback('');

    const quiz = buildIdentificationQuiz(locus, ALL_LOCI, activeZone.loci);
    const prompt = document.createElement('p');
    prompt.className = 'patrol-prompt';
    prompt.textContent = 'Pasal atau alinea manakah yang diwakili objek 3D ini?';

    const list = document.createElement('div');
    list.className = 'quiz-options';

    quiz.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option-btn';

      const codeEl = document.createElement('span');
      codeEl.className = 'quiz-opt-code';
      codeEl.textContent = opt.code;

      const keyEl = document.createElement('span');
      keyEl.className = 'quiz-opt-key';
      keyEl.textContent = opt.keyword;

      btn.append(codeEl, keyEl);
      btn.addEventListener('click', () => {
        if (opt.isCorrect) {
          soundFX.playCorrect();
          ui.sheetBadge.textContent = `${locus.code} • Teridentifikasi ✓`;
          ui.sheetTitle.textContent = locus.title;
          showStep2();
        } else {
          hadMistake = true;
          soundFX.playWrong();
          btn.classList.add('is-wrong');
          btn.disabled = true;
          setPatrolFeedback('Kurang tepat. Amati bentuk benda 3D lalu pilih pasangan kode dan kata kunci yang benar.');
        }
      });

      list.appendChild(btn);
    });

    ui.patrolBody.replaceChildren(prompt, list);
    ui.patrolBody.scrollTop = 0;
    ui.patrolFooter.replaceChildren();
  };

  const showStep2 = () => {
    const rec = getLocusRecord(locus.id);
    const cloze = buildPatrolCloze(locus, ALL_LOCI, rec.level);

    const verseInfo = cloze.verseLabel ? ` — ${locus.code} ${cloze.verseLabel}` : '';
    const detailInfo = cloze.useInitialHint
      ? `Level ${rec.level} • Huruf Awal`
      : `${cloze.blanks.length} Rumpang`;
    ui.patrolStepLabel.textContent = `Langkah 2 dari 2 • Uji Verbatim${verseInfo} (${detailInfo})`;
    setPatrolFeedback('');

    const selections = new Array(cloze.blanks.length).fill(null); // { bankId, word }
    let activeSlot = 0;
    let verifiedDone = false;

    const prompt = document.createElement('p');
    prompt.className = 'patrol-prompt';
    prompt.textContent = 'Ketuk kata di bawah secara berurutan untuk melengkapi bunyi naskah resmi:';

    const box = document.createElement('div');
    box.className = 'verbatim-box';

    const blankButtons = [];
    cloze.tokens.forEach((tok) => {
      if (!tok.isBlank) {
        box.appendChild(document.createTextNode(tok.raw));
        return;
      }
      const bIdx = tok.blankIndex;
      const blankBtn = document.createElement('button');
      blankBtn.type = 'button';
      blankBtn.className = 'patrol-blank';
      blankBtn.textContent = tok.placeholder;
      blankBtn.addEventListener('click', () => {
        if (verifiedDone) return;
        if (selections[bIdx]) {
          selections[bIdx] = null;
          activeSlot = bIdx;
          soundFX.playInspect();
          setPatrolFeedback('');
          syncClozeUI();
        } else {
          activeSlot = bIdx;
          syncClozeUI();
        }
      });
      blankButtons[bIdx] = blankBtn;
      box.appendChild(blankBtn);
    });

    const bankWrap = document.createElement('div');
    bankWrap.className = 'word-bank';
    const bankButtons = new Map();

    cloze.wordBank.forEach((item) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'bank-chip';
      chip.textContent = item.word;
      chip.addEventListener('click', () => {
        if (verifiedDone) return;
        let targetIdx = selections[activeSlot] === null ? activeSlot : selections.findIndex((s) => s === null);
        if (targetIdx === -1) return;

        selections[targetIdx] = item;
        soundFX.playInspect();
        setPatrolFeedback('');

        const nextEmpty = selections.findIndex((s) => s === null);
        activeSlot = nextEmpty !== -1 ? nextEmpty : targetIdx;
        syncClozeUI();
      });
      bankButtons.set(item.bankId, chip);
      bankWrap.appendChild(chip);
    });

    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'patrol-btn-secondary';
    btnReset.textContent = 'Reset Pilihan';
    btnReset.addEventListener('click', () => {
      if (verifiedDone) return;
      selections.fill(null);
      activeSlot = 0;
      setPatrolFeedback('');
      syncClozeUI();
    });

    const btnCheck = document.createElement('button');
    btnCheck.type = 'button';
    btnCheck.className = 'patrol-btn-primary';
    btnCheck.textContent = 'Periksa Hafalan';
    btnCheck.addEventListener('click', () => {
      if (verifiedDone) {
        closeSheet();
        return;
      }

      let hasError = false;
      cloze.blanks.forEach((blank, idx) => {
        const picked = selections[idx];
        const ok = picked && picked.word.toLowerCase() === blank.answer.toLowerCase();
        blankButtons[idx].classList.remove('is-wrong', 'is-correct');
        if (ok) {
          blankButtons[idx].classList.add('is-correct');
        } else {
          blankButtons[idx].classList.add('is-wrong');
          hasError = true;
        }
      });

      if (hasError) {
        hadMistake = true;
        soundFX.playWrong();
        setPatrolFeedback('Ada isian yang belum tepat (berwarna merah). Ketuk kotak merah untuk mengganti atau tekan Reset.');
        return;
      }

      // Lolos kedua langkah patroli!
      verifiedDone = true;
      const updatedRec = recordPatrolResult(locus.id, !hadMistake);
      const solvedSet = getPatrolSolvedSet();
      solvedSet.add(locus.id);

      syncRoomModeVisuals(false);
      updateProgressHUD();

      const allCleared = solvedSet.size >= activeZone.loci.length;
      if (allCleared) {
        soundFX.playZoneClear();
        showToast(`Kabut terangkat! Seluruh objek di ${activeZone.title} lolos patroli.`);
      } else {
        soundFX.playCorrect();
      }

      const days = getSrsIntervalDays(updatedRec.level);
      const srsMsg = !hadMistake
        ? `Tepat! Level SRS naik ke ${updatedRec.level}/5 (review berikutnya +${days} hari).`
        : `Lolos patroli! Karena sempat keliru, level SRS disesuaikan ke ${updatedRec.level}/5 untuk pengulangan lebih cepat.`;
      setPatrolFeedback(srsMsg, true);

      btnReset.classList.add('hidden');
      btnCheck.textContent = allCleared ? 'Kabut Bersih! Tutup' : 'Lanjut Patroli';
      btnCheck.disabled = false;
    });

    function syncClozeUI() {
      const usedIds = new Set(selections.filter(Boolean).map((s) => s.bankId));
      cloze.blanks.forEach((blank, idx) => {
        const btn = blankButtons[idx];
        const picked = selections[idx];
        btn.classList.remove('is-wrong', 'is-correct');
        btn.classList.toggle('is-active', !verifiedDone && idx === activeSlot && !picked);
        btn.classList.toggle('is-filled', Boolean(picked));
        btn.textContent = picked ? picked.word : blank.placeholder;
      });

      bankButtons.forEach((chip, bankId) => {
        const used = usedIds.has(bankId);
        chip.classList.toggle('is-used', used);
        chip.disabled = used;
      });

      const allFilled = selections.every(Boolean);
      btnCheck.disabled = !allFilled;
    }

    syncClozeUI();
    ui.patrolBody.replaceChildren(prompt, box, bankWrap);
    ui.patrolBody.scrollTop = 0;
    ui.patrolFooter.replaceChildren(btnReset, btnCheck);
  };

  showStep1();
}

function clearFocusUI() {
  focusedTarget = null;
  roomBuilder.setFocusedTarget(null);
  ui.reticle.classList.remove('active', 'is-portal', 'is-mystery', 'is-twk');
  ui.reticleLabel.classList.add('hidden');
  ui.btnAction.classList.add('hidden');
}

function getCaseVerbatimExcerpt(caseObj, locus) {
  const verses = getLocusVerses(locus);
  if (verses.length <= 1) return verses[0]?.text || '';
  const nums = [...caseObj.citation.matchAll(/\((\d+)\)/g)].map((m) => `Ayat (${m[1]})`);
  if (nums.length > 0) {
    const matched = verses.filter((v) => nums.includes(v.label));
    if (matched.length > 0) return matched.map((v) => v.text).join(' ');
  }
  return verses.map((v) => v.text).join(' ');
}

function createTwkInfoBox(title, bodyText, variant = '') {
  const box = document.createElement('div');
  box.className = `twk-result-box${variant ? ` ${variant}` : ''}`;
  const head = document.createElement('div');
  head.className = 'twk-box-title';
  head.textContent = title;
  const p = document.createElement('div');
  p.textContent = bodyText;
  box.append(head, p);
  return box;
}

function facePodiumInRoom(locus) {
  const dx = locus.position[0] - camera.position.x;
  const dz = locus.position[2] - camera.position.z;
  controls.yaw = Math.atan2(-dx, -dz);
  controls.pitch = -0.06;
  camera.rotation.set(controls.pitch, controls.yaw, 0);
}

function openTwkConfirm(locus) {
  const sess = twkState.session;
  if (!sess || sess.finished || sess.questionResolved) return;
  twkState.pendingLocus = locus;
  controls.enabled = false;
  clearFocusUI();
  soundFX.playInspect();
  ui.twkConfirmBar.classList.remove('hidden');
}

function closeTwkConfirm(restoreControls = true) {
  twkState.pendingLocus = null;
  ui.twkConfirmBar.classList.add('hidden');
  if (restoreControls) controls.enabled = true;
}

function advanceTwkQuestion() {
  const sess = twkState.session;
  if (!sess) return;
  if (sess.index + 1 >= sess.cases.length) {
    openTwkSummarySheet();
    return;
  }
  sess.index += 1;
  sess.hintUsedCurrent = false;
  sess.attemptsCurrent = 0;
  sess.questionResolved = false;
  sess.sheetView = null;
  sess.wrongLocusPicked = null;
  sess.revealedLocusIds.clear();
  twkState.cardCollapsed = false;

  if (openedTwkSheet) closeSheet();
  syncRoomModeVisuals(false);
  updateProgressHUD();
  syncTwkCard();
}

function renderTwkKeyAndFooter(currentCase, {
  bannerTitle = 'Kunci Jawaban',
  bannerVariant = '',
  bannerMessage = null
} = {}) {
  const sess = twkState.session;
  const targetEntry = findLocusEntry(currentCase.targetLocusId);
  const bodyNodes = [];

  if (bannerMessage) {
    bodyNodes.push(createTwkInfoBox(bannerTitle, bannerMessage, bannerVariant));
  }

  if (targetEntry) {
    bodyNodes.push(createTwkInfoBox(
      `${currentCase.citation} • ${targetEntry.zone.title}`,
      getCaseVerbatimExcerpt(currentCase, targetEntry.locus)
    ));
  }
  bodyNodes.push(createTwkInfoBox('Pembahasan Hukum TWK', currentCase.explanation));

  const footerBtns = [];
  if (sess.scope === 'allZones' && targetEntry) {
    const btnVisit = document.createElement('button');
    btnVisit.type = 'button';
    btnVisit.className = 'patrol-btn-info';
    btnVisit.textContent = 'Lihat Podium di Ruangannya';
    btnVisit.addEventListener('click', () => {
      closeSheet();
      if (targetEntry.zone.id !== activeZone.id) {
        soundFX.playPortal();
        loadZone(targetEntry.zone.id);
      } else {
        syncRoomModeVisuals(false);
      }
      facePodiumInRoom(targetEntry.locus);
      showToast(`Podium ${targetEntry.locus.code} dibuka di ${targetEntry.zone.title}.`);
    });
    footerBtns.push(btnVisit);
  }

  const btnNext = document.createElement('button');
  btnNext.type = 'button';
  btnNext.className = 'patrol-btn-primary';
  btnNext.textContent = sess.index + 1 >= sess.cases.length ? 'Lihat Ringkasan Sesi' : 'Soal Berikutnya';
  btnNext.addEventListener('click', advanceTwkQuestion);
  footerBtns.push(btnNext);

  ui.twkBody.replaceChildren(...bodyNodes);
  ui.twkBody.scrollTop = 0;
  ui.twkFooter.replaceChildren(...footerBtns);
}

function openTwkSummarySheet() {
  const sess = twkState.session;
  if (!sess) return;
  sess.finished = true;
  sess.sheetView = 'summary';

  if (!sess.sessionRecorded) {
    sess.sessionRecorded = true;
    recordTwkSessionComplete();
  }

  const total = sess.cases.length;
  const accuracy = total ? Math.round((sess.score / total) * 100) : 0;
  if (accuracy >= 70) {
    soundFX.playZoneClear();
  } else {
    soundFX.playCorrect();
  }

  openedLocus = null;
  openedTwkSheet = true;
  controls.enabled = false;
  clearFocusUI();
  syncTwkCard();
  updateProgressHUD();

  ui.explorePanel.classList.add('hidden');
  ui.patrolPanel.classList.add('hidden');
  ui.twkPanel.classList.remove('hidden');

  ui.sheetBadge.textContent = sess.scope === 'allZones' ? 'Simulasi Lintas Zona' : `Simulasi ${activeZone.title}`;
  ui.sheetTitle.textContent = 'Ringkasan Sesi Kasus TWK';
  ui.twkResultPill.className = `patrol-step-pill ${accuracy >= 70 ? 'is-correct' : ''}`;
  ui.twkResultPill.textContent = `Simulasi Selesai • Akurasi ${accuracy}%`;

  const metrics = document.createElement('div');
  metrics.className = 'twk-metrics-grid';
  [
    { val: `${sess.score} / ${total}`, lbl: 'Skor Akhir' },
    { val: `${accuracy}%`, lbl: 'Akurasi' },
    { val: `${sess.firstTryCorrect}`, lbl: 'Benar ke-1' }
  ].forEach(({ val, lbl }) => {
    const card = document.createElement('div');
    card.className = 'twk-metric-card';
    const vEl = document.createElement('span');
    vEl.className = 'twk-metric-val';
    vEl.textContent = val;
    const lEl = document.createElement('span');
    lEl.className = 'twk-metric-lbl';
    lEl.textContent = lbl;
    card.append(vEl, lEl);
    metrics.appendChild(card);
  });

  const nodes = [metrics];
  if (sess.missedCases.length === 0) {
    nodes.push(createTwkInfoBox(
      'Penguasaan Mantap',
      'Seluruh studi kasus pada sesi ini berhasil kamu jawab benar!',
      'is-correct'
    ));
  } else {
    const listTitle = document.createElement('div');
    listTitle.className = 'twk-box-title';
    listTitle.textContent = `Kasus yang Keliru (${sess.missedCases.length})`;
    nodes.push(listTitle);

    const list = document.createElement('div');
    list.className = 'twk-missed-list';
    sess.missedCases.forEach((missed) => {
      const entry = findLocusEntry(missed.targetLocusId);
      const item = document.createElement('div');
      item.className = 'twk-missed-item';

      const info = document.createElement('div');
      info.className = 'twk-missed-item-info';
      const t = document.createElement('div');
      t.className = 'twk-missed-item-title';
      t.textContent = `${missed.citation} • ${missed.topic}`;
      const sub = document.createElement('div');
      sub.className = 'twk-missed-item-sub';
      sub.textContent = missed.scenario;
      info.append(t, sub);

      const studyBtn = document.createElement('button');
      studyBtn.type = 'button';
      studyBtn.className = 'twk-study-btn';
      studyBtn.textContent = 'Pelajari';
      studyBtn.addEventListener('click', () => {
        if (!entry) return;
        setMode('explore');
        if (entry.zone.id !== activeZone.id) {
          loadZone(entry.zone.id);
        }
        facePodiumInRoom(entry.locus);
        openLocusSheet(entry.locus);
      });

      item.append(info, studyBtn);
      list.appendChild(item);
    });
    nodes.push(list);
  }

  ui.twkBody.replaceChildren(...nodes);
  ui.twkBody.scrollTop = 0;

  const btnReplay = document.createElement('button');
  btnReplay.type = 'button';
  btnReplay.className = 'patrol-btn-secondary';
  btnReplay.textContent = 'Main Lagi';
  btnReplay.addEventListener('click', () => {
    closeSheet();
    openTwkSetupModal(false);
  });

  const btnExplore = document.createElement('button');
  btnExplore.type = 'button';
  btnExplore.className = 'patrol-btn-primary';
  btnExplore.textContent = 'Mode Eksplorasi';
  btnExplore.addEventListener('click', () => setMode('explore'));

  ui.twkFooter.replaceChildren(btnReplay, btnExplore);
  ui.sheet.classList.add('is-open');
  ui.sheet.setAttribute('aria-hidden', 'false');
}

function evaluateTwkPick(pickedLocus) {
  const sess = twkState.session;
  if (!sess || sess.finished || sess.questionResolved) return;

  const currentCase = sess.cases[sess.index];
  const isCorrect = pickedLocus.id === currentCase.targetLocusId;

  openedLocus = null;
  openedTwkSheet = true;
  controls.enabled = false;
  clearFocusUI();

  ui.explorePanel.classList.add('hidden');
  ui.patrolPanel.classList.add('hidden');
  ui.twkPanel.classList.remove('hidden');

  if (isCorrect) {
    soundFX.playCorrect();
    sess.score += 1;
    if (sess.attemptsCurrent === 0) sess.firstTryCorrect += 1;
    sess.questionResolved = true;
    sess.sheetView = 'correct';
    sess.revealedLocusIds.add(pickedLocus.id);
    recordTwkAnswer(currentCase.id, true);

    syncRoomModeVisuals(false);
    updateProgressHUD();
    syncTwkCard();

    ui.sheetBadge.textContent = sess.hintUsedCurrent ? 'Jawaban Benar • Pakai Petunjuk' : 'Jawaban Benar • Tanpa Petunjuk';
    ui.sheetTitle.textContent = `${pickedLocus.code} — ${pickedLocus.title}`;
    ui.twkResultPill.className = 'patrol-step-pill is-correct';
    ui.twkResultPill.textContent = `Soal ${sess.index + 1} / ${sess.cases.length} • Tepat! (+1 Skor)`;

    ui.twkBody.replaceChildren(
      createTwkInfoBox(currentCase.citation, getCaseVerbatimExcerpt(currentCase, pickedLocus), 'is-correct'),
      createTwkInfoBox('Pembahasan Hukum TWK', currentCase.explanation)
    );
    ui.twkBody.scrollTop = 0;

    const btnNext = document.createElement('button');
    btnNext.type = 'button';
    btnNext.className = 'patrol-btn-primary';
    btnNext.textContent = sess.index + 1 >= sess.cases.length ? 'Lihat Ringkasan Sesi' : 'Soal Berikutnya';
    btnNext.addEventListener('click', advanceTwkQuestion);
    ui.twkFooter.replaceChildren(btnNext);
  } else {
    soundFX.playWrong();
    roomBuilder.flashPodiumRing(pickedLocus.id, '#ef4444', 900);
    sess.attemptsCurrent += 1;
    sess.wrongLocusPicked = pickedLocus;

    ui.sheetBadge.textContent = 'Pilihan Belum Tepat';
    ui.sheetTitle.textContent = `Kamu memilih ${pickedLocus.code} — ${pickedLocus.title}`;

    if (sess.attemptsCurrent < 2) {
      sess.sheetView = 'wrongRetry';
      ui.twkResultPill.className = 'patrol-step-pill is-wrong';
      ui.twkResultPill.textContent = `Soal ${sess.index + 1} / ${sess.cases.length} • Kesempatan Ulang: 1x`;

      ui.twkBody.replaceChildren(
        createTwkInfoBox(
          `Ringkasan ${pickedLocus.code}`,
          pickedLocus.summary,
          'is-wrong'
        ),
        createTwkInfoBox(
          'Langkah Selanjutnya',
          'Pilih "Cari Lagi" untuk memberi 1 kali percobaan ulang tanpa penalti keluar sesi, atau buka "Lihat Kunci & Pembahasan".'
        )
      );
      ui.twkBody.scrollTop = 0;

      const btnRetry = document.createElement('button');
      btnRetry.type = 'button';
      btnRetry.className = 'patrol-btn-secondary';
      btnRetry.textContent = 'Cari Lagi';
      btnRetry.addEventListener('click', closeSheet);

      const btnShowKey = document.createElement('button');
      btnShowKey.type = 'button';
      btnShowKey.className = 'patrol-btn-primary';
      btnShowKey.textContent = 'Lihat Kunci & Pembahasan';
      btnShowKey.addEventListener('click', () => {
        sess.questionResolved = true;
        sess.sheetView = 'key';
        sess.revealedLocusIds.add(currentCase.targetLocusId);
        if (!sess.missedCases.some((c) => c.id === currentCase.id)) {
          sess.missedCases.push(currentCase);
        }
        recordTwkAnswer(currentCase.id, false);
        syncRoomModeVisuals(false);
        updateProgressHUD();
        syncTwkCard();

        const targetEntry = findLocusEntry(currentCase.targetLocusId);
        ui.sheetBadge.textContent = 'Kunci Jawaban & Pembahasan';
        ui.sheetTitle.textContent = targetEntry
          ? `${targetEntry.locus.code} — ${targetEntry.locus.title}`
          : currentCase.citation;
        ui.twkResultPill.className = 'patrol-step-pill is-wrong';
        ui.twkResultPill.textContent = 'Dicatat sebagai kasus untuk diulang';

        renderTwkKeyAndFooter(currentCase);
      });

      ui.twkFooter.replaceChildren(btnRetry, btnShowKey);
    } else {
      sess.questionResolved = true;
      sess.sheetView = 'key';
      sess.revealedLocusIds.add(currentCase.targetLocusId);
      if (!sess.missedCases.some((c) => c.id === currentCase.id)) {
        sess.missedCases.push(currentCase);
      }
      recordTwkAnswer(currentCase.id, false);
      syncRoomModeVisuals(false);
      updateProgressHUD();
      syncTwkCard();

      const targetEntry = findLocusEntry(currentCase.targetLocusId);
      ui.sheetBadge.textContent = 'Percobaan Habis • Kunci Jawaban';
      ui.sheetTitle.textContent = targetEntry
        ? `${targetEntry.locus.code} — ${targetEntry.locus.title}`
        : currentCase.citation;
      ui.twkResultPill.className = 'patrol-step-pill is-wrong';
      ui.twkResultPill.textContent = `Soal ${sess.index + 1} / ${sess.cases.length} • Pelajari Kuncinya`;

      renderTwkKeyAndFooter(currentCase, {
        bannerTitle: 'Pilihan kedua juga keliru',
        bannerVariant: 'is-wrong',
        bannerMessage: `Kamu memilih ${pickedLocus.code} — ${pickedLocus.title}. Simak kunci dan pembahasan berikut.`
      });
    }
  }

  ui.sheet.classList.add('is-open');
  ui.sheet.setAttribute('aria-hidden', 'false');
}

function getEffectiveTwkPool(scope = twkState.setupScope, missedOnly = twkState.setupMissedOnly) {
  const basePool = scope === 'allZones' ? TWK_CASES : getTwkCasesByZone(activeZone.id);
  if (!missedOnly) return basePool;
  const missedSet = new Set(getTwkStats().missedCaseIds);
  return basePool.filter((c) => missedSet.has(c.id));
}

function renderTwkSetupModal() {
  const stats = getTwkStats();
  if (stats.totalAnswered > 0) {
    const acc = Math.round((stats.totalCorrect / stats.totalAnswered) * 100);
    ui.twkSetupHistory.textContent = `Riwayat: ${stats.totalSessions} sesi selesai • Akurasi ${acc}% (${stats.totalCorrect}/${stats.totalAnswered}) • ${stats.missedCaseIds.length} kasus perlu diulang`;
    ui.twkSetupHistory.classList.remove('hidden');
  } else {
    ui.twkSetupHistory.classList.add('hidden');
  }

  const activePool = getTwkCasesByZone(activeZone.id);
  ui.twkScopeActiveName.textContent = activeZone.title;
  ui.twkScopeActiveCount.textContent = `${activePool.length} kasus tersedia`;
  ui.twkScopeAllCount.textContent = `Semua Bab (${TWK_CASES.length} kasus)`;

  ui.btnScopeActive.classList.toggle('active', twkState.setupScope === 'activeZone');
  ui.btnScopeAll.classList.toggle('active', twkState.setupScope === 'allZones');

  const scopePool = twkState.setupScope === 'allZones' ? TWK_CASES : activePool;
  const missedSet = new Set(stats.missedCaseIds);
  const missedInScope = scopePool.filter((c) => missedSet.has(c.id));

  if (missedInScope.length > 0) {
    ui.twkMissedFilterWrap.classList.remove('hidden');
    ui.twkMissedLabel.textContent = `Ulangi Kasus yang Pernah Salah (${missedInScope.length} kasus)`;
    ui.btnTwkMissedOnly.classList.toggle('active', twkState.setupMissedOnly);
    ui.btnTwkMissedOnly.setAttribute('aria-pressed', String(twkState.setupMissedOnly));
  } else {
    twkState.setupMissedOnly = false;
    ui.twkMissedFilterWrap.classList.add('hidden');
  }

  const effectivePool = getEffectiveTwkPool(twkState.setupScope, twkState.setupMissedOnly);
  const totalAvail = effectivePool.length;
  if (twkState.setupCount === '5' && totalAvail < 5) twkState.setupCount = 'all';
  if (twkState.setupCount === '10' && totalAvail < 10) twkState.setupCount = totalAvail >= 5 ? '5' : 'all';

  ui.twkCountBtns.forEach((btn) => {
    const val = btn.dataset.count;
    const needed = val === 'all' ? 1 : Number(val);
    btn.disabled = totalAvail < needed;
    btn.classList.toggle('active', twkState.setupCount === val);
    if (val === 'all') {
      btn.textContent = `Semua (${totalAvail})`;
    }
  });

  ui.twkPoolNote.textContent = totalAvail < 5
    ? `(Tersedia ${totalAvail} kasus — otomatis Semua)`
    : `${totalAvail} kasus tersedia`;
  ui.btnTwkStart.disabled = totalAvail === 0;
}

function openTwkSetupModal(fromModeSwitch = false) {
  if (openedLocus || openedTwkSheet) closeSheet();
  closeTwkConfirm(false);
  twkState.openedFromModeSwitch = fromModeSwitch;
  controls.enabled = false;
  clearFocusUI();
  renderTwkSetupModal();
  ui.twkSetupModal.classList.add('is-open');
  ui.twkSetupModal.setAttribute('aria-hidden', 'false');
}

function closeTwkSetupModal(restoreControls = true) {
  ui.twkSetupModal.classList.remove('is-open');
  ui.twkSetupModal.setAttribute('aria-hidden', 'true');
  if (restoreControls) controls.enabled = true;
}

function startTwkSession({
  scope = twkState.setupScope,
  count = twkState.setupCount,
  missedOnly = twkState.setupMissedOnly
} = {}) {
  const pool = getEffectiveTwkPool(scope, missedOnly);
  if (pool.length === 0) {
    showToast('Belum ada soal yang tersedia untuk pilihan ini.', true);
    return;
  }

  const limit = count === 'all' ? pool.length : Math.min(pool.length, Number(count) || pool.length);
  const pickedCases = shuffleCopy(pool).slice(0, limit);

  activeMode = 'twk';
  syncModeButtonsUI();

  twkState.cardCollapsed = false;
  twkState.pendingLocus = null;
  twkState.session = {
    scope,
    cases: pickedCases,
    index: 0,
    score: 0,
    firstTryCorrect: 0,
    hintUsedCurrent: false,
    attemptsCurrent: 0,
    questionResolved: false,
    sheetView: null,
    wrongLocusPicked: null,
    revealedLocusIds: new Set(),
    missedCases: [],
    finished: false,
    sessionRecorded: false
  };

  closeTwkSetupModal(true);
  syncRoomModeVisuals(false);
  updateProgressHUD();
  syncTwkCard();
  soundFX.playInspect();
}

function openTwkZoneConfirm(nextZoneId) {
  const nextZone = getZoneById(nextZoneId);
  if (!nextZone) return;
  twkState.pendingZoneMove = nextZoneId;
  controls.enabled = false;
  clearFocusUI();
  ui.twkZoneConfirmText.textContent = `Simulasi cakupan Zona Aktif sedang berlangsung di ${activeZone.title}. Pindah ke ${nextZone.title} akan menyesuaikan daftar soal ke ruangan baru.`;
  ui.twkZoneConfirmModal.classList.add('is-open');
  ui.twkZoneConfirmModal.setAttribute('aria-hidden', 'false');
}

function closeTwkZoneConfirm(restoreControls = true) {
  twkState.pendingZoneMove = null;
  ui.twkZoneConfirmModal.classList.remove('is-open');
  ui.twkZoneConfirmModal.setAttribute('aria-hidden', 'true');
  if (restoreControls) controls.enabled = true;
}

function requestZoneChange(nextZoneId) {
  if (!nextZoneId || nextZoneId === activeZone.id) return;
  if (
    activeMode === 'twk' &&
    twkState.session &&
    !twkState.session.finished &&
    twkState.session.scope === 'activeZone'
  ) {
    openTwkZoneConfirm(nextZoneId);
    return;
  }
  soundFX.playPortal();
  loadZone(nextZoneId);
}

function openLocusSheet(locus) {
  if (activeMode === 'twk') {
    openTwkConfirm(locus);
    return;
  }

  openedLocus = locus;
  openedTwkSheet = false;
  controls.enabled = false;
  clearFocusUI();

  soundFX.playInspect();

  const isPatrolUnsolved = activeMode === 'patrol' && !getPatrolSolvedSet().has(locus.id);
  ui.twkPanel.classList.add('hidden');

  if (isPatrolUnsolved) {
    ui.explorePanel.classList.add('hidden');
    ui.patrolPanel.classList.remove('hidden');
    startPatrolQuiz(locus);
  } else {
    ui.patrolPanel.classList.add('hidden');
    ui.explorePanel.classList.remove('hidden');

    const extraTag = locus.isAbolished
      ? ' • ⊘ Dihapus'
      : locus.isAmendmentBranch
        ? ' • ★ Sisipan'
        : '';
    ui.sheetBadge.textContent = `${locus.code} • Urutan #${locus.order}${extraTag}`;
    ui.sheetTitle.textContent = locus.title;

    exploreVerseIndex = 0;
    buildExploreVisualAndTwk(locus);
    renderExploreTextTab(locus);

    const status = getLocusStatus(locus.id);
    const isLearned = status !== 'new';
    ui.btnMarkDone.textContent = status === 'due'
      ? 'Perlu Patroli • Tetap Terdaftar ✓'
      : isLearned
        ? 'Sudah Dipelajari ✓'
        : 'Tandai Sudah Dipelajari';
    ui.btnMarkDone.classList.toggle('is-done', isLearned);
    ui.sheetBody.scrollTop = 0;
  }

  ui.sheet.classList.add('is-open');
  ui.sheet.setAttribute('aria-hidden', 'false');
}

function closeSheet() {
  openedLocus = null;
  openedTwkSheet = false;
  ui.sheet.classList.remove('is-open');
  ui.sheet.setAttribute('aria-hidden', 'true');
  controls.enabled = true;
}

function isRunningStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function syncInstallButton() {
  ui.btnInstallPwa.classList.toggle(
    'hidden',
    !deferredInstallPrompt || isRunningStandalone()
  );
}

function updateOnlineBadge() {
  const online = navigator.onLine !== false;
  ui.zoneOnlineBadge.textContent = online ? 'Siap Offline' : 'Mode Offline';
  ui.zoneOnlineBadge.classList.toggle('is-offline', !online);
}

function renderZoneModalSummary() {
  let totalLoci = 0;
  let totalLearned = 0;
  let totalDue = 0;

  ZONES.forEach((z) => {
    const s = getZoneStats(z);
    totalLoci += s.total;
    totalLearned += s.learned;
    totalDue += s.due;
  });

  const pct = totalLoci ? Math.round((totalLearned / totalLoci) * 100) : 0;
  ui.zoneGlobalFraction.textContent = `${totalLearned} / ${totalLoci} Dipelajari`;
  ui.zoneGlobalFill.style.width = `${pct}%`;
  ui.zoneMasteryBadge.classList.toggle('hidden', !(totalLoci > 0 && totalLearned >= totalLoci));
  ui.zoneStatLearned.textContent = String(totalLearned);
  ui.zoneStatDue.textContent = String(totalDue);

  const twk = getTwkStats();
  ui.zoneStatTwk.textContent = twk.totalAnswered > 0
    ? `${Math.round((twk.totalCorrect / twk.totalAnswered) * 100)}%`
    : '-';
}

function isTwkSearchRestricted() {
  return activeMode === 'twk' && Boolean(twkState.session && !twkState.session.finished);
}

function renderZoneModalList() {
  ui.zoneList.replaceChildren();
  renderZoneModalSummary();
  updateOnlineBadge();
  syncInstallButton();

  const restrictedForTwk = isTwkSearchRestricted();
  ui.zoneSearchWrap.classList.toggle('hidden', restrictedForTwk);
  ui.zoneFilterBar.classList.toggle('hidden', restrictedForTwk);

  const defaultGroups = {
    zona0: 'Pembukaan',
    zona1: 'Bab I–II',
    zona2: 'Bab I–II'
  };
  const q = restrictedForTwk ? '' : zoneSearchQuery.trim().toLowerCase();
  const activeFilter = restrictedForTwk ? 'all' : zoneModalFilter;
  let lastGroup = null;
  let renderedCount = 0;

  ZONES.forEach((z) => {
    const stats = getZoneStats(z);
    if (activeFilter === 'due' && stats.due === 0) return;
    if (activeFilter === 'incomplete' && stats.learned >= stats.total) return;

    const groupName = z.group || defaultGroups[z.id] || 'Lainnya';
    let matchingLoci = [];
    if (q) {
      const zoneHaystack = `${z.title} ${z.subtitle} ${groupName}`.toLowerCase();
      const zoneMatches = zoneHaystack.includes(q);
      matchingLoci = z.loci.filter((l) => (
        `${l.code} ${l.title} ${l.keyword}`.toLowerCase().includes(q)
      ));
      if (!zoneMatches && matchingLoci.length === 0) return;
    }

    if (groupName !== lastGroup) {
      lastGroup = groupName;
      const divider = document.createElement('div');
      divider.className = 'zone-group-label';
      divider.textContent = groupName;
      ui.zoneList.appendChild(divider);
    }

    renderedCount += 1;
    const pct = stats.total ? Math.round((stats.learned / stats.total) * 100) : 0;

    const wrap = document.createElement('div');
    wrap.className = 'zone-entry-wrap';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `zone-item${z.id === activeZone.id ? ' is-active' : ''}`;

    const top = document.createElement('div');
    top.className = 'zone-item-top';

    const title = document.createElement('div');
    title.className = 'zone-item-title';
    title.textContent = z.title;
    top.appendChild(title);

    const badges = document.createElement('div');
    badges.className = 'zone-item-badges';

    if (stats.due > 0) {
      const dueTag = document.createElement('span');
      dueTag.className = 'zone-due-tag';
      dueTag.textContent = `${stats.due} Perlu Patroli`;
      badges.appendChild(dueTag);
    }

    if (z.id === activeZone.id) {
      const activeTag = document.createElement('span');
      activeTag.className = 'zone-active-tag';
      activeTag.textContent = 'Aktif';
      badges.appendChild(activeTag);
    }

    if (badges.childElementCount > 0) {
      top.appendChild(badges);
    }

    const sub = document.createElement('div');
    sub.className = 'zone-item-sub';
    sub.textContent = z.subtitle;

    const barRow = document.createElement('div');
    barRow.className = 'zone-item-stats';

    const bar = document.createElement('div');
    bar.className = 'zone-mini-bar';
    const fill = document.createElement('div');
    fill.className = 'zone-mini-fill';
    fill.style.width = `${pct}%`;
    bar.appendChild(fill);

    const pill = document.createElement('span');
    pill.className = 'zone-count-pill';
    pill.textContent = `${stats.learned} / ${stats.total} Dipelajari`;

    barRow.append(bar, pill);
    btn.append(top, sub, barRow);

    btn.addEventListener('click', () => {
      closeZoneModal();
      requestZoneChange(z.id);
    });
    wrap.appendChild(btn);

    if (matchingLoci.length > 0) {
      const chipsRow = document.createElement('div');
      chipsRow.className = 'zone-match-chips';
      matchingLoci.slice(0, 4).forEach((locus) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'zone-match-chip';
        chip.textContent = `Cocok: ${locus.code} — ${locus.title}`;
        chip.addEventListener('click', () => {
          closeZoneModal();
          if (z.id !== activeZone.id) {
            requestZoneChange(z.id);
          }
          facePodiumInRoom(locus);
          showToast(`Mengarah ke ${locus.code} (${z.title}).`);
        });
        chipsRow.appendChild(chip);
      });
      wrap.appendChild(chipsRow);
    }

    ui.zoneList.appendChild(wrap);
  });

  if (renderedCount === 0) {
    const empty = document.createElement('div');
    empty.className = 'zone-empty-msg';
    empty.textContent = q
      ? `Tidak ditemukan pasal atau ruangan yang cocok dengan "${zoneSearchQuery.trim()}".`
      : 'Tidak ada ruangan pada kategori filter ini.';
    ui.zoneList.appendChild(empty);
  }
}

function openZoneModal() {
  if (openedLocus || openedTwkSheet) closeSheet();
  closeTwkConfirm(false);
  controls.enabled = false;
  clearFocusUI();

  if (isTwkSearchRestricted()) {
    zoneSearchQuery = '';
    ui.inputZoneSearch.value = '';
    ui.btnClearZoneSearch.classList.add('hidden');
  }

  ui.zoneFilterBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === zoneModalFilter);
  });

  renderZoneModalList();
  ui.zoneModal.classList.add('is-open');
  ui.zoneModal.setAttribute('aria-hidden', 'false');
}

function closeZoneModal() {
  ui.zoneModal.classList.remove('is-open');
  ui.zoneModal.setAttribute('aria-hidden', 'true');
  controls.enabled = true;
}

function loadZone(zoneId) {
  activeZone = getZoneById(zoneId);
  focusedTarget = null;
  applyZoneCssTheme(activeZone);
  const { bounds, obstacles } = roomBuilder.build(activeZone, {
    mode: activeMode,
    patrolSolvedSet: getPatrolSolvedSet(activeZone.id),
    twkRevealedIds: twkState.session ? twkState.session.revealedLocusIds : null,
    getLocusStatus
  });
  controls.setCollision(bounds, obstacles);
  controls.teleport(activeZone.spawn.x, activeZone.spawn.z, activeZone.spawn.yaw);
  renderer.toneMappingExposure = roomBuilder.exposureTarget;
  updateProgressHUD();
  syncTwkCard();
}

function handleTap(clientX, clientY) {
  if (!controls.enabled) return;
  const ndc = new THREE.Vector2(
    (clientX / window.innerWidth) * 2 - 1,
    -(clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(roomBuilder.interactables, false);
  if (!hits.length || hits[0].distance > 6.5) return;

  const data = hits[0].object.userData;
  if (data.kind === 'locus') {
    if (activeMode === 'twk') {
      if (!twkState.session || twkState.session.finished) {
        openTwkSetupModal(false);
      } else if (!twkState.session.questionResolved) {
        openTwkConfirm(data.locus);
      } else {
        showToast('Ketuk "Soal Berikutnya" pada kartu untuk melanjutkan.');
      }
      return;
    }
    openLocusSheet(data.locus);
  }
  if (data.kind === 'portal') {
    requestZoneChange(data.nextZoneId);
  }
}

const controls = new MobileFreeRoamControls(canvas, camera, {
  joyBase: document.getElementById('joy-base'),
  joyKnob: document.getElementById('joy-knob'),
  onTap: handleTap
});

// Buka audio context saat interaksi pertama di HP
const unlockAudioOnce = () => {
  soundFX.unlock();
  window.removeEventListener('pointerdown', unlockAudioOnce);
  window.removeEventListener('keydown', unlockAudioOnce);
};
window.addEventListener('pointerdown', unlockAudioOnce, { passive: true });
window.addEventListener('keydown', unlockAudioOnce, { passive: true });

// Event Tombol HUD & Mode
ui.btnAudio.addEventListener('click', () => {
  soundFX.toggleMuted();
  syncAudioButtonUI();
  if (!soundFX.isMuted()) soundFX.playInspect();
});

ui.btnModeExplore.addEventListener('click', () => setMode('explore'));
ui.btnModePatrol.addEventListener('click', () => setMode('patrol'));
ui.btnModeTwk.addEventListener('click', () => setMode('twk'));

// Event Kartu Skenario, Konfirmasi, Setup & Pindah Zona Kasus TWK
ui.btnTwkToggle.addEventListener('click', () => {
  twkState.cardCollapsed = !twkState.cardCollapsed;
  syncTwkCard();
});

ui.btnTwkHint.addEventListener('click', () => {
  const sess = twkState.session;
  if (!sess || sess.finished || sess.questionResolved) return;
  sess.hintUsedCurrent = true;
  soundFX.playInspect();
  syncTwkCard();
});

ui.btnTwkNextInline.addEventListener('click', advanceTwkQuestion);
ui.btnTwkConfig.addEventListener('click', () => openTwkSetupModal(false));

ui.btnTwkCancel.addEventListener('click', () => closeTwkConfirm(true));
ui.btnTwkConfirm.addEventListener('click', () => {
  const picked = twkState.pendingLocus;
  if (!picked) {
    closeTwkConfirm(true);
    return;
  }
  closeTwkConfirm(false);
  evaluateTwkPick(picked);
});

ui.btnScopeActive.addEventListener('click', () => {
  twkState.setupScope = 'activeZone';
  renderTwkSetupModal();
});
ui.btnScopeAll.addEventListener('click', () => {
  twkState.setupScope = 'allZones';
  renderTwkSetupModal();
});
ui.twkCountBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    twkState.setupCount = btn.dataset.count;
    renderTwkSetupModal();
  });
});
ui.btnTwkMissedOnly.addEventListener('click', () => {
  twkState.setupMissedOnly = !twkState.setupMissedOnly;
  renderTwkSetupModal();
});

const cancelSetupModal = () => {
  closeTwkSetupModal(true);
  if (twkState.openedFromModeSwitch && activeMode !== 'twk') {
    syncModeButtonsUI();
  }
};
ui.btnTwkSetupCancel.addEventListener('click', cancelSetupModal);
ui.btnCloseTwkSetup.addEventListener('click', cancelSetupModal);
ui.twkSetupModal.addEventListener('click', (e) => {
  if (e.target === ui.twkSetupModal) cancelSetupModal();
});
ui.btnTwkStart.addEventListener('click', () => startTwkSession());

ui.btnTwkZoneStay.addEventListener('click', () => closeTwkZoneConfirm(true));
ui.btnTwkZoneMove.addEventListener('click', () => {
  const nextId = twkState.pendingZoneMove;
  closeTwkZoneConfirm(true);
  if (!nextId) return;
  soundFX.playPortal();
  loadZone(nextId);
  startTwkSession({
    scope: 'activeZone',
    count: twkState.setupCount,
    missedOnly: false
  });
  showToast(`Soal Kasus TWK disesuaikan ke ${activeZone.title}.`);
});

document.getElementById('btn-close-sheet').addEventListener('click', closeSheet);
document.getElementById('btn-reset-pos').addEventListener('click', () => {
  controls.teleport(activeZone.spawn.x, activeZone.spawn.z, activeZone.spawn.yaw);
});

let sheetDragStartY = null;
ui.sheetHandle.addEventListener('touchstart', (e) => {
  sheetDragStartY = e.touches[0]?.clientY ?? null;
}, { passive: true });
ui.sheetHandle.addEventListener('touchend', (e) => {
  if (sheetDragStartY === null) return;
  const endY = e.changedTouches[0]?.clientY ?? sheetDragStartY;
  if (endY - sheetDragStartY > 40) closeSheet();
  sheetDragStartY = null;
}, { passive: true });

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn, .tab-pane').forEach((el) => el.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    ui.sheetBody.scrollTop = 0;
  });
});

ui.btnMarkDone.addEventListener('click', () => {
  if (!openedLocus) return;
  markExplored(openedLocus.id);
  soundFX.playCorrect();
  syncRoomModeVisuals(false);
  updateProgressHUD();
  closeSheet();
});

ui.btnAction.addEventListener('click', () => {
  if (!focusedTarget) return;
  if (focusedTarget.kind === 'locus') {
    if (activeMode === 'twk') {
      if (!twkState.session || twkState.session.finished) {
        openTwkSetupModal(false);
      } else if (!twkState.session.questionResolved) {
        openTwkConfirm(focusedTarget.locus);
      }
      return;
    }
    openLocusSheet(focusedTarget.locus);
  }
  if (focusedTarget.kind === 'portal') {
    requestZoneChange(focusedTarget.nextZoneId);
  }
});

// Modal Zona + Ekspor/Impor Backup JSON
document.getElementById('btn-zones').addEventListener('click', openZoneModal);
document.getElementById('btn-close-modal').addEventListener('click', closeZoneModal);
ui.zoneModal.addEventListener('click', (e) => {
  if (e.target === ui.zoneModal) closeZoneModal();
});

ui.inputZoneSearch.addEventListener('input', () => {
  zoneSearchQuery = ui.inputZoneSearch.value;
  ui.btnClearZoneSearch.classList.toggle('hidden', !zoneSearchQuery.trim());
  renderZoneModalList();
});

ui.btnClearZoneSearch.addEventListener('click', () => {
  zoneSearchQuery = '';
  ui.inputZoneSearch.value = '';
  ui.btnClearZoneSearch.classList.add('hidden');
  renderZoneModalList();
  ui.inputZoneSearch.focus();
});

ui.zoneFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    zoneModalFilter = btn.dataset.filter || 'all';
    ui.zoneFilterBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.filter === zoneModalFilter);
    });
    renderZoneModalList();
  });
});

window.addEventListener('online', updateOnlineBadge);
window.addEventListener('offline', updateOnlineBadge);
updateOnlineBadge();

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  syncInstallButton();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  syncInstallButton();
  showToast('Aplikasi Istana UUD berhasil dipasang ke layar beranda!');
});

ui.btnInstallPwa.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  try {
    const choice = await deferredInstallPrompt.userChoice;
    if (choice?.outcome === 'accepted') {
      deferredInstallPrompt = null;
      syncInstallButton();
    }
  } catch {
    // Abaikan jika browser membatalkan dialog pemasangan
  }
});

ui.btnExportBackup.addEventListener('click', () => {
  const json = exportProgressJSON();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `uud-memory-palace-backup-${dateStamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
  soundFX.playCorrect();
  showToast('Backup progres berhasil diunduh.');
});

ui.btnImportBackup.addEventListener('click', () => {
  ui.inputImportBackup.value = '';
  ui.inputImportBackup.click();
});

ui.inputImportBackup.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const raw = await file.text();
    const { count } = importProgressJSON(raw);
    syncRoomModeVisuals(false);
    updateProgressHUD();
    renderZoneModalList();
    soundFX.playCorrect();
    showToast(`Backup dimuat (${count} data locus).`);
  } catch (err) {
    soundFX.playWrong();
    showToast(err.message || 'Gagal memuat file backup.', true);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.fov = window.innerHeight > window.innerWidth ? 80 : 62;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  resizeMinimap();
});

// Loop Utama
const clock = new THREE.Clock();
const centerNDC = new THREE.Vector2(0, 0);
loadZone('zona0');

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  controls.update(dt);

  // Deteksi objek pada titik bidik tengah (reticle)
  if (controls.enabled) {
    raycaster.setFromCamera(centerNDC, camera);
    const hits = raycaster.intersectObjects(roomBuilder.interactables, false);
    if (hits.length && hits[0].distance < 4.5) {
      focusedTarget = hits[0].object.userData;
      const isPortal = focusedTarget.kind === 'portal';
      const isMystery = !isPortal && activeMode === 'patrol' && !getPatrolSolvedSet().has(focusedTarget.locus.id);
      const isTwkTarget = !isPortal && activeMode === 'twk';
      const isTwkRevealed = isTwkTarget && Boolean(twkState.session?.revealedLocusIds.has(focusedTarget.locus.id));
      const isTwkAnswerable = isTwkTarget && Boolean(twkState.session && !twkState.session.finished && !twkState.session.questionResolved);

      ui.reticle.classList.add('active');
      ui.reticle.classList.toggle('is-portal', isPortal);
      ui.reticle.classList.toggle('is-mystery', isMystery);
      ui.reticle.classList.toggle('is-twk', isTwkTarget);

      let showActionBtn = true;
      if (isPortal) {
        ui.reticleLabel.textContent = `Portal • ${focusedTarget.label}`;
        ui.btnAction.textContent = focusedTarget.label;
      } else if (isMystery) {
        ui.reticleLabel.textContent = 'Periksa Objek Misterius';
        ui.btnAction.textContent = 'Uji Patroli';
      } else if (isTwkTarget) {
        if (isTwkRevealed) {
          ui.reticleLabel.textContent = `${focusedTarget.locus.code} • ${focusedTarget.locus.title}`;
          showActionBtn = false;
        } else {
          ui.reticleLabel.textContent = 'Pilih Objek Ini';
          ui.btnAction.textContent = 'Pilih Jawaban';
          showActionBtn = isTwkAnswerable;
        }
      } else {
        const status = getLocusStatus(focusedTarget.locus.id);
        const mark = status === 'fresh' ? ' ✓' : status === 'due' ? ' ↻' : '';
        ui.reticleLabel.textContent = `${focusedTarget.locus.code}${mark} • ${focusedTarget.locus.title}`;
        ui.btnAction.textContent = `Periksa ${focusedTarget.locus.code}`;
      }

      ui.reticleLabel.classList.toggle('is-portal', isPortal);
      ui.reticleLabel.classList.toggle('is-mystery', isMystery);
      ui.reticleLabel.classList.toggle('is-twk', isTwkTarget);
      ui.reticleLabel.classList.remove('hidden');

      ui.btnAction.classList.toggle('is-portal', isPortal);
      ui.btnAction.classList.toggle('is-mystery', isMystery);
      ui.btnAction.classList.toggle('is-twk', isTwkTarget);
      ui.btnAction.classList.toggle('hidden', !showActionBtn);
    } else {
      focusedTarget = null;
      ui.reticle.classList.remove('active', 'is-portal', 'is-mystery', 'is-twk');
      ui.reticleLabel.classList.add('hidden');
      ui.btnAction.classList.add('hidden');
    }
    roomBuilder.setFocusedTarget(focusedTarget);
  }

  const expAlpha = 1 - Math.exp(-4.2 * Math.max(0.001, dt));
  renderer.toneMappingExposure = THREE.MathUtils.lerp(
    renderer.toneMappingExposure,
    roomBuilder.exposureTarget,
    expAlpha
  );
  roomBuilder.update(elapsed, dt, camera);
  drawMinimap();
  renderer.render(scene, camera);
}

animate();
