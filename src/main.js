import * as THREE from 'three';
import { soundFX, speechFX } from './engine/audio.js';
import { MobileFreeRoamControls } from './engine/controls.js';
import { createAutoWalk } from './features/autoWalk.js';
import { createPalaceNavigation } from './features/palaceNavigation.js';
import { appState, saveGraphicsModePref } from './state/appState.js';
import { createExploreSheet } from './ui/exploreSheet.js';
import { createHud } from './ui/hud.js';
import { createMinimap } from './ui/minimap.js';
import { createPatrolSheet } from './ui/patrolSheet.js';
import { createPodiumLabels } from './ui/podiumLabels.js';
import { createSheetManager } from './ui/sheetManager.js';
import { createToast } from './ui/toast.js';
import { createTwkCatModal } from './ui/twkCatModal.js';
import { createTwkSpatial } from './ui/twkSpatial.js';
import { createZoneModal } from './ui/zoneModal.js';
import { getUIElements } from './utils/dom.js';
import { RoomBuilder } from './world/roomBuilder.js';

// =============================================================================
// 1. INISIALISASI RENDERER 3D, SCENE, KAMERA & UI
// =============================================================================
const canvas = document.getElementById('canvas3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#f5efe4');

// FOV 80° untuk potret agar jarak pandang horizontal lega, 62° untuk lanskap 16:9
const initialFov = window.innerHeight > window.innerWidth ? 80 : 62;
const camera = new THREE.PerspectiveCamera(initialFov, window.innerWidth / window.innerHeight, 0.1, 55);
const roomBuilder = new RoomBuilder(scene);
const raycaster = new THREE.Raycaster();
const ui = getUIElements();

// Bag referensi aksi lintas modul (mencegah circular dependency)
const actions = {};

function getTargetPixelRatio() {
  return appState.graphicsMode === 'battery_saver' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
}

// =============================================================================
// 2. INISIALISASI KONTROL & MODUL FITUR
// =============================================================================
const showToast = createToast(ui.toast);

function handleCanvasTap(clientX, clientY) {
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
    if (appState.activeMode === 'twk') {
      if (!appState.twk.session || appState.twk.session.finished) {
        actions.openTwkSetupModal(false);
      } else if (!appState.twk.session.questionResolved) {
        actions.openTwkConfirm(data.locus);
      } else {
        showToast('Ketuk "Soal Berikutnya" pada kartu untuk melanjutkan.');
      }
      return;
    }
    actions.openLocusSheet(data.locus);
  }
  if (data.kind === 'portal') {
    actions.requestZoneChange(data.nextZoneId);
  }
}

const controls = new MobileFreeRoamControls(canvas, camera, {
  joyBase: ui.joyBase,
  joyKnob: ui.joyKnob,
  onTap: handleCanvasTap,
  onUserIntervene: () => {
    if (appState.autoWalk.active) {
      actions.stopAutoWalk({ restoreControls: true });
    }
  }
});

const hud = createHud({ ui, state: appState, showToast });
const minimap = createMinimap({ canvas: ui.minimap, state: appState, camera, controls, getTargetPixelRatio });
const podiumLabels = createPodiumLabels({ ui, state: appState, camera, controls, roomBuilder, raycaster });
const sheetManager = createSheetManager({ ui, state: appState, controls });

const exploreSheet = createExploreSheet({
  ui,
  state: appState,
  hud,
  sheetManager,
  showToast,
  syncRoomModeVisuals: (immediateFog) => actions.syncRoomModeVisuals(immediateFog)
});

const patrolSheet = createPatrolSheet({
  ui,
  state: appState,
  hud,
  sheetManager,
  showToast,
  syncRoomModeVisuals: (immediateFog) => actions.syncRoomModeVisuals(immediateFog)
});

const palaceNav = createPalaceNavigation({
  ui,
  state: appState,
  scene,
  camera,
  renderer,
  controls,
  roomBuilder,
  hud,
  podiumLabels,
  sheetManager,
  exploreSheet,
  patrolSheet,
  showToast,
  actions
});

const autoWalk = createAutoWalk({
  ui,
  state: appState,
  camera,
  controls,
  roomBuilder,
  hud,
  sheetManager,
  showToast,
  actions
});

const twkSpatial = createTwkSpatial({
  ui,
  state: appState,
  controls,
  roomBuilder,
  hud,
  podiumLabels,
  sheetManager,
  showToast,
  actions
});

const twkCatModal = createTwkCatModal({
  ui,
  state: appState,
  controls,
  hud,
  podiumLabels,
  sheetManager,
  showToast,
  actions
});

const zoneModal = createZoneModal({
  ui,
  state: appState,
  controls,
  hud,
  podiumLabels,
  sheetManager,
  showToast,
  actions
});

function applyGraphicsMode(nextMode = appState.graphicsMode, { persist = true } = {}) {
  appState.graphicsMode = nextMode === 'battery_saver' ? 'battery_saver' : 'standard';
  if (persist) {
    saveGraphicsModePref(appState.graphicsMode);
  }
  const isBatterySaver = appState.graphicsMode === 'battery_saver';
  renderer.setPixelRatio(getTargetPixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (renderer.shadowMap) {
    renderer.shadowMap.enabled = false;
  }
  roomBuilder.setLowPowerMode(isBatterySaver);
  document.body.classList.toggle('low-power-ui', isBatterySaver);
  minimap.resize();

  if (ui.btnBatterySaver) {
    ui.btnBatterySaver.classList.toggle('is-active', isBatterySaver);
    ui.btnBatterySaver.setAttribute('aria-checked', String(isBatterySaver));
  }
}

Object.assign(actions, {
  loadZone: palaceNav.loadZone,
  setMode: palaceNav.setMode,
  requestZoneChange: palaceNav.requestZoneChange,
  visitLocusInPalace: palaceNav.visitLocusInPalace,
  openLocusSheet: palaceNav.openLocusSheet,
  facePodiumInRoom: palaceNav.facePodiumInRoom,
  syncRoomModeVisuals: palaceNav.syncRoomModeVisuals,

  syncTwkCard: twkSpatial.syncTwkCard,
  openTwkConfirm: twkSpatial.openConfirm,
  closeTwkConfirm: twkSpatial.closeConfirm,
  openTwkZoneConfirm: twkSpatial.openZoneConfirm,
  closeTwkZoneConfirm: twkSpatial.closeZoneConfirm,
  openTwkSetupModal: twkSpatial.openSetupModal,
  closeTwkSetupModal: twkSpatial.closeSetupModal,

  stopCatTimer: twkCatModal.stopTimer,
  closeCatModal: twkCatModal.closeModal,
  startCatSimulation: twkCatModal.startSimulation,
  resumePausedCatSession: twkCatModal.resumePausedSession,

  syncAutoWalkUI: autoWalk.syncUI,
  stopAutoWalk: autoWalk.stop,
  applyGraphicsMode
});

// =============================================================================
// 3. PENGIKATAN EVENT GLOBAL & MODUL UI
// =============================================================================
sheetManager.bindEvents();
exploreSheet.bindEvents();
twkSpatial.bindEvents();
twkCatModal.bindEvents();
zoneModal.bindEvents();
autoWalk.bindEvents();

// Buka audio context saat interaksi pertama di HP
const unlockAudioOnce = () => {
  soundFX.unlock();
  window.removeEventListener('pointerdown', unlockAudioOnce);
  window.removeEventListener('keydown', unlockAudioOnce);
};
window.addEventListener('pointerdown', unlockAudioOnce, { passive: true });
window.addEventListener('keydown', unlockAudioOnce, { passive: true });

ui.btnAudio.addEventListener('click', () => {
  soundFX.toggleMuted();
  hud.syncAudioButtonUI();
  if (soundFX.isMuted() && appState.autoWalk.active && appState.autoWalk.autoVoice) {
    appState.autoWalk.autoVoice = false;
    autoWalk.syncUI();
  }
  if (!soundFX.isMuted()) soundFX.playInspect();
});

ui.btnModeExplore.addEventListener('click', () => palaceNav.setMode('explore'));
ui.btnModePatrol.addEventListener('click', () => palaceNav.setMode('patrol'));
ui.btnModeTwk.addEventListener('click', () => palaceNav.setMode('twk'));

ui.btnResetPos.addEventListener('click', () => {
  autoWalk.stop({ restoreControls: true });
  controls.teleport(appState.activeZone.spawn.x, appState.activeZone.spawn.z, appState.activeZone.spawn.yaw);
});

ui.btnAction.addEventListener('click', () => {
  const target = appState.focusedTarget;
  if (!target) return;
  if (target.kind === 'locus') {
    if (appState.activeMode === 'twk') {
      if (!appState.twk.session || appState.twk.session.finished) {
        twkSpatial.openSetupModal(false);
      } else if (!appState.twk.session.questionResolved) {
        twkSpatial.openConfirm(target.locus);
      }
      return;
    }
    palaceNav.openLocusSheet(target.locus);
  } else if (target.kind === 'portal') {
    palaceNav.requestZoneChange(target.nextZoneId);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (ui.catModal.classList.contains('is-open')) {
    if (appState.cat.exitConfirmOpen) {
      twkCatModal.hideExitConfirm();
    } else {
      twkCatModal.showExitConfirm();
    }
  } else if (ui.twkSetupModal.classList.contains('is-open')) {
    twkSpatial.cancelSetupModal();
  } else if (ui.zoneModal.classList.contains('is-open')) {
    zoneModal.close();
  } else if (ui.sheet.classList.contains('is-open')) {
    sheetManager.closeSheet();
  } else if (appState.autoWalk.active) {
    autoWalk.stop({ restoreControls: true, notify: true });
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    speechFX.stop();
    if (appState.autoWalk.active && !appState.autoWalk.paused && appState.autoWalk.phase !== 'completed') {
      autoWalk.pause();
    }
  }
});

window.addEventListener('beforeunload', () => speechFX.stop());
window.addEventListener('pagehide', () => speechFX.stop());

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.fov = window.innerHeight > window.innerWidth ? 80 : 62;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(getTargetPixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight);
  minimap.resize();
});

// =============================================================================
// 4. MULAI APLIKASI & LOOP ANIMASI UTAMA (60 FPS)
// =============================================================================
applyGraphicsMode(appState.graphicsMode, { persist: false });
hud.syncAudioButtonUI();
palaceNav.loadZone('zona0');
hud.syncBackupReminderUI();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  if (appState.autoWalk.active) {
    autoWalk.update(dt);
  } else {
    controls.update(dt);
  }

  podiumLabels.updateReticleAndFocus();

  const expAlpha = 1 - Math.exp(-4.2 * Math.max(0.001, dt));
  renderer.toneMappingExposure = THREE.MathUtils.lerp(
    renderer.toneMappingExposure,
    roomBuilder.exposureTarget,
    expAlpha
  );
  roomBuilder.update(elapsed, dt, camera);
  minimap.draw();
  renderer.render(scene, camera);
}

animate();
