/**
 * Pembantu DOM ringkas agar komponen UI mudah dibaca dan aman dari XSS (selalu memakai textContent).
 */

/**
 * Membuat elemen HTML dengan className dan textContent opsional.
 *
 * @param {string} tag
 * @param {{ className?: string, text?: string, type?: string, attrs?: Record<string, string> }} [opts]
 * @returns {HTMLElement}
 */
export function createEl(tag, { className = '', text = '', type = '', attrs = null } = {}) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== '') el.textContent = text;
  if (type && 'type' in el) el.type = type;
  if (attrs) {
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  }
  return el;
}

/**
 * Membuat ikon SVG speaker atau stop untuk kontrol Text-to-Speech.
 *
 * @param {'speaker' | 'stop'} [kind='speaker']
 * @param {number} [size=14]
 * @returns {SVGSVGElement}
 */
export function createTtsSvgIcon(kind = 'speaker', size = 14) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.1');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  if (kind === 'stop') {
    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', '6');
    rect.setAttribute('y', '6');
    rect.setAttribute('width', '12');
    rect.setAttribute('height', '12');
    rect.setAttribute('rx', '2');
    rect.setAttribute('fill', 'currentColor');
    svg.appendChild(rect);
    return svg;
  }

  const poly = document.createElementNS(svgNS, 'polygon');
  poly.setAttribute('points', '11 5 6 9 2 9 2 15 6 15 11 19 11 5');
  const p1 = document.createElementNS(svgNS, 'path');
  p1.setAttribute('d', 'M15.54 8.46a5 5 0 0 1 0 7.07');
  const p2 = document.createElementNS(svgNS, 'path');
  p2.setAttribute('d', 'M19.07 4.93a10 10 0 0 1 0 14.14');
  svg.append(poly, p1, p2);
  return svg;
}

/**
 * Membangun grid 3 kartu metrik ringkasan (dipakai di Ringkasan TWK Spasial & Ringkasan CAT).
 *
 * @param {Array<{ val: string, lbl: string }>} items
 * @returns {HTMLDivElement}
 */
export function createMetricsGrid(items) {
  const grid = createEl('div', { className: 'twk-metrics-grid' });
  items.forEach(({ val, lbl }) => {
    const card = createEl('div', { className: 'twk-metric-card' });
    card.append(
      createEl('span', { className: 'twk-metric-val', text: val }),
      createEl('span', { className: 'twk-metric-lbl', text: lbl })
    );
    grid.appendChild(card);
  });
  return grid;
}

/**
 * Mengumpulkan seluruh referensi elemen DOM sekali saat aplikasi dimulai.
 */
export function getUIElements() {
  const byId = (id) => document.getElementById(id);

  return {
    // HUD & Kontrol Dasar
    zoneTitle: byId('zone-title'),
    zoneProgress: byId('zone-progress'),
    zoneProgressFill: byId('zone-progress-fill'),
    btnAudio: byId('btn-audio'),
    btnResetPos: byId('btn-reset-pos'),
    iconSoundOn: byId('icon-sound-on'),
    iconSoundOff: byId('icon-sound-off'),
    btnModeExplore: byId('btn-mode-explore'),
    btnModePatrol: byId('btn-mode-patrol'),
    btnModeTwk: byId('btn-mode-twk'),
    toast: byId('toast'),
    minimap: byId('minimap'),
    podiumLabels: byId('podium-labels'),
    reticle: byId('reticle'),
    reticleLabel: byId('reticle-label'),
    joyBase: byId('joy-base'),
    joyKnob: byId('joy-knob'),
    btnAction: byId('btn-action'),

    // Sheet Utama (Eksplorasi / Patroli / Ringkasan TWK)
    sheet: byId('bottom-sheet'),
    sheetHandle: byId('sheet-handle'),
    sheetBadge: byId('sheet-badge'),
    sheetTitle: byId('sheet-title'),
    btnCloseSheet: byId('btn-close-sheet'),
    explorePanel: byId('explore-panel'),
    sheetBody: byId('sheet-body'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabPanes: document.querySelectorAll('.tab-pane'),
    tabVisual: byId('tab-visual'),
    tabText: byId('tab-text'),
    tabTwk: byId('tab-twk'),
    btnMarkDone: byId('btn-mark-done'),
    patrolPanel: byId('patrol-panel'),
    patrolStepLabel: byId('patrol-step-label'),
    patrolBody: byId('patrol-body'),
    patrolFeedback: byId('patrol-feedback'),
    patrolFooter: byId('patrol-footer'),
    twkPanel: byId('twk-panel'),
    twkResultPill: byId('twk-result-pill'),
    twkBody: byId('twk-body'),
    twkFooter: byId('twk-footer'),

    // TWK Spasial (Kartu Skenario, Konfirmasi, Setup Hub, Pindah Zona)
    twkCard: byId('twk-card'),
    twkQProgress: byId('twk-q-progress'),
    twkQScore: byId('twk-q-score'),
    twkQScope: byId('twk-q-scope'),
    btnTwkToggle: byId('btn-twk-toggle'),
    twkScenarioText: byId('twk-scenario-text'),
    twkHintText: byId('twk-hint-text'),
    btnTwkHint: byId('btn-twk-hint'),
    btnTwkNextInline: byId('btn-twk-next-inline'),
    btnTwkConfig: byId('btn-twk-config'),
    twkConfirmBar: byId('twk-confirm-bar'),
    btnTwkCancel: byId('btn-twk-cancel'),
    btnTwkConfirm: byId('btn-twk-confirm'),
    twkSetupModal: byId('twk-setup-modal'),
    twkSetupHistory: byId('twk-setup-history'),
    twkResumeCatWrap: byId('twk-resume-cat-wrap'),
    twkResumeCatTitle: byId('twk-resume-cat-title'),
    twkResumeCatSub: byId('twk-resume-cat-sub'),
    btnResumeCat: byId('btn-resume-cat'),
    twkScopeActiveName: byId('twk-scope-active-name'),
    twkScopeActiveCount: byId('twk-scope-active-count'),
    twkScopeAllCount: byId('twk-scope-all-count'),
    btnTwkStartSpatial: byId('btn-twk-start-spatial'),
    catCountBtns: document.querySelectorAll('.cat-count-btn'),
    btnCatTimerToggle: byId('btn-cat-timer-toggle'),
    btnCatStart: byId('btn-cat-start'),
    twkMissedBadge: byId('twk-missed-badge'),
    btnDrillStart: byId('btn-drill-start'),
    btnTwkSetupCancel: byId('btn-twk-setup-cancel'),
    btnCloseTwkSetup: byId('btn-close-twk-setup'),
    twkZoneConfirmModal: byId('twk-zone-confirm-modal'),
    twkZoneConfirmText: byId('twk-zone-confirm-text'),
    btnTwkZoneStay: byId('btn-twk-zone-stay'),
    btnTwkZoneMove: byId('btn-twk-zone-move'),

    // Simulasi CAT & Mistake Drill
    catModal: byId('cat-modal'),
    catModeBadge: byId('cat-mode-badge'),
    catProgressChip: byId('cat-progress-chip'),
    catScoreChip: byId('cat-score-chip'),
    catTimerPill: byId('cat-timer-pill'),
    btnCatClose: byId('btn-cat-close'),
    catProgressFill: byId('cat-progress-fill'),
    catBody: byId('cat-body'),
    catQuestionView: byId('cat-question-view'),
    catScenarioText: byId('cat-scenario-text'),
    catOptionsList: byId('cat-options-list'),
    catFeedbackBox: byId('cat-feedback-box'),
    catFeedbackStatus: byId('cat-feedback-status'),
    catFeedbackCitation: byId('cat-feedback-citation'),
    catFeedbackTopic: byId('cat-feedback-topic'),
    catFeedbackExplanation: byId('cat-feedback-explanation'),
    catSummaryView: byId('cat-summary-view'),
    catFooter: byId('cat-footer'),
    catExitConfirm: byId('cat-exit-confirm'),
    btnCatExitStay: byId('btn-cat-exit-stay'),
    btnCatExitLeave: byId('btn-cat-exit-leave'),

    // Modal Peta Zona, Pencarian, Backup & Pengaturan
    zoneModal: byId('zone-modal'),
    btnCloseModal: byId('btn-close-modal'),
    zoneModalBody: byId('zone-modal-body'),
    zoneGlobalSummary: byId('zone-global-summary'),
    zoneList: byId('zone-list'),
    zoneOnlineBadge: byId('zone-online-badge'),
    zoneMasteryBadge: byId('zone-mastery-badge'),
    zoneGlobalFraction: byId('zone-global-fraction'),
    zoneGlobalFill: byId('zone-global-fill'),
    zoneStatLearned: byId('zone-stat-learned'),
    zoneStatDue: byId('zone-stat-due'),
    zoneStatTwk: byId('zone-stat-twk'),
    zoneSearchWrap: byId('zone-search-wrap'),
    inputZoneSearch: byId('input-zone-search'),
    btnClearZoneSearch: byId('btn-clear-zone-search'),
    zoneFilterBar: byId('zone-filter-bar'),
    zoneFilterBtns: document.querySelectorAll('.zone-filter-btn'),
    btnInstallPwa: byId('btn-install-pwa'),
    btnExportBackup: byId('btn-export-backup'),
    btnImportBackup: byId('btn-import-backup'),
    inputImportBackup: byId('input-import-backup'),
    btnZones: byId('btn-zones'),
    zonesBackupDot: byId('zones-backup-dot'),
    zoneBackupReminder: byId('zone-backup-reminder'),
    zoneBackupReminderDesc: byId('zone-backup-reminder-desc'),
    btnReminderExport: byId('btn-reminder-export'),
    btnReminderSnooze: byId('btn-reminder-snooze'),
    btnBatterySaver: byId('btn-battery-saver'),

    // Tur Otomatis (Auto-Walk)
    btnAutoWalk: byId('btn-auto-walk'),
    tourCard: byId('tour-card'),
    tourProgressChip: byId('tour-progress-chip'),
    tourStatusChip: byId('tour-status-chip'),
    btnTourVoice: byId('btn-tour-voice'),
    tourLocusHeading: byId('tour-locus-heading'),
    tourLocusKeyword: byId('tour-locus-keyword'),
    tourLocusVisual: byId('tour-locus-visual'),
    tourControls: byId('tour-controls'),
    btnTourPrev: byId('btn-tour-prev'),
    btnTourPause: byId('btn-tour-pause'),
    btnTourNext: byId('btn-tour-next'),
    btnTourStop: byId('btn-tour-stop'),
    tourCompleteControls: byId('tour-complete-controls'),
    btnTourNextZone: byId('btn-tour-next-zone'),
    btnTourFinish: byId('btn-tour-finish')
  };
}
