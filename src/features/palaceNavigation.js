import { findLocusEntry, getZoneById } from '../data/zones/index.js';
import { soundFX, speechFX } from '../engine/audio.js';
import { getLocusStatus } from '../engine/storage.js';
import { getPatrolSolvedSet } from '../state/appState.js';

/**
 * Mengatur warna tema CSS dasar sesuai zona yang aktif.
 */
export function applyZoneCssTheme(zone) {
  const accent = zone?.room?.accentColor || '#f5c66b';
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--zone-room-accent', accent);
  rootStyle.setProperty('--zone-accent', '#f5c66b');
  rootStyle.setProperty('--zone-accent-ink', '#f5c66b');
  rootStyle.setProperty('--zone-accent-soft', 'rgba(245, 198, 107, 0.14)');
  rootStyle.setProperty('--zone-accent-border', 'rgba(245, 198, 107, 0.38)');
  rootStyle.setProperty('--zone-accent-fg', '#181512');
}

/**
 * Mencari titik berdiri yang aman di depan podium (bebas tabrakan dinding dan pilar/podium lain).
 */
export function findSafeViewingSpot(locus, bounds, obstacles) {
  const [lx, , lz] = locus.position;
  const baseX = lx !== 0 ? -Math.sign(lx) : 0;
  const baseZ = lx !== 0 ? 0 : 1;
  const safeBounds = bounds || { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
  const obsList = Array.isArray(obstacles) ? obstacles : [];

  const distances = [2.8, 2.7, 2.9, 2.6, 3.0];
  const angles = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, Math.PI / 2, -Math.PI / 2, Math.PI];

  for (const dist of distances) {
    for (const ang of angles) {
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const vx = baseX * cosA - baseZ * sinA;
      const vz = baseX * sinA + baseZ * cosA;
      const cx = lx + vx * dist;
      const cz = lz + vz * dist;

      const insideBounds = (
        cx >= safeBounds.minX + 0.1 &&
        cx <= safeBounds.maxX - 0.1 &&
        cz >= safeBounds.minZ + 0.1 &&
        cz <= safeBounds.maxZ - 0.1
      );
      if (!insideBounds) continue;

      const clearOfObstacles = obsList.every((o) => Math.hypot(cx - o.x, cz - o.z) >= o.r + 0.45);
      if (clearOfObstacles) {
        return { x: cx, z: cz };
      }
    }
  }

  return {
    x: Math.max(safeBounds.minX, Math.min(safeBounds.maxX, lx + baseX * 2.8)),
    z: Math.max(safeBounds.minZ, Math.min(safeBounds.maxZ, lz + baseZ * 2.8))
  };
}

/**
 * Mengelola perpindahan ruangan, pergantian mode belajar (Eksplorasi/Patroli/TWK),
 * teleportasi ke lokus tertentu, dan pembukaan sheet lokus.
 */
export function createPalaceNavigation({
  ui,
  state,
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
}) {
  function facePodiumInRoom(locus) {
    const dx = locus.position[0] - camera.position.x;
    const dz = locus.position[2] - camera.position.z;
    controls.yaw = Math.atan2(-dx, -dz);
    controls.pitch = -0.06;
    camera.rotation.set(controls.pitch, controls.yaw, 0);
  }

  function syncRoomModeVisuals(immediateFog = false) {
    roomBuilder.applyModeState({
      mode: state.activeMode,
      patrolSolvedSet: getPatrolSolvedSet(state.activeZone.id),
      twkRevealedIds: state.twk.session ? state.twk.session.revealedLocusIds : null,
      getLocusStatus,
      immediateFog
    });
    podiumLabels.syncContents();
    podiumLabels.invalidateFocusCache();
  }

  function loadZone(zoneId) {
    actions.stopAutoWalk({ restoreControls: false });
    speechFX.stop();
    state.activeZone = getZoneById(zoneId);
    state.focusedTarget = null;
    applyZoneCssTheme(state.activeZone);

    const { bounds, obstacles } = roomBuilder.build(state.activeZone, {
      mode: state.activeMode,
      patrolSolvedSet: getPatrolSolvedSet(state.activeZone.id),
      twkRevealedIds: state.twk.session ? state.twk.session.revealedLocusIds : null,
      getLocusStatus
    });

    controls.setCollision(bounds, obstacles);
    controls.teleport(state.activeZone.spawn.x, state.activeZone.spawn.z, state.activeZone.spawn.yaw);
    scene.updateMatrixWorld(true);
    renderer.toneMappingExposure = roomBuilder.exposureTarget;

    podiumLabels.rebuild(state.activeZone);
    podiumLabels.invalidateFocusCache();
    hud.updateProgressHUD();
    actions.syncTwkCard();
    actions.syncAutoWalkUI();
  }

  function setMode(nextMode) {
    if (nextMode === 'twk') {
      actions.stopAutoWalk({ restoreControls: false });
      if (state.activeMode === 'twk' && (!state.twk.session || state.twk.session.finished)) {
        actions.openTwkSetupModal(false);
        return;
      }
      if (state.activeMode !== 'twk') {
        actions.openTwkSetupModal(true);
        return;
      }
      actions.openTwkSetupModal(false);
      return;
    }

    if (state.activeMode === nextMode) return;
    actions.stopAutoWalk({ restoreControls: true });
    speechFX.stop();
    actions.closeTwkConfirm(false);
    actions.closeTwkZoneConfirm(false);
    if (state.openedLocus || state.openedTwkSheet) sheetManager.closeSheet();

    if (state.activeMode === 'twk') {
      state.twk.session = null;
      actions.syncTwkCard();
    }

    state.activeMode = nextMode;
    hud.syncModeButtonsUI();
    actions.syncAutoWalkUI();

    if (nextMode === 'patrol') {
      state.patrolSolvedByZone.set(state.activeZone.id, new Set());
      showToast('Mode Patroli aktif: kenali benda dalam kabut!');
    }

    syncRoomModeVisuals(false);
    hud.updateProgressHUD();
  }

  function requestZoneChange(nextZoneId) {
    if (!nextZoneId || nextZoneId === state.activeZone.id) return;
    if (
      state.activeMode === 'twk' &&
      state.twk.session &&
      !state.twk.session.finished &&
      state.twk.session.scope === 'activeZone'
    ) {
      actions.openTwkZoneConfirm(nextZoneId);
      return;
    }
    soundFX.playPortal();
    loadZone(nextZoneId);
  }

  function openLocusSheet(locus) {
    actions.stopAutoWalk({ restoreControls: false });
    if (state.activeMode === 'twk') {
      actions.openTwkConfirm(locus);
      return;
    }

    speechFX.stop();
    state.openedLocus = locus;
    state.openedTwkSheet = false;
    controls.enabled = false;
    podiumLabels.clearFocusUI();

    soundFX.playInspect();

    const isPatrolUnsolved = state.activeMode === 'patrol' && !getPatrolSolvedSet(state.activeZone.id).has(locus.id);
    ui.twkPanel.classList.add('hidden');

    if (isPatrolUnsolved) {
      ui.explorePanel.classList.add('hidden');
      ui.patrolPanel.classList.remove('hidden');
      patrolSheet.startQuiz(locus);
    } else {
      ui.patrolPanel.classList.add('hidden');
      ui.explorePanel.classList.remove('hidden');
      exploreSheet.renderLocus(locus);
    }

    sheetManager.openSheet();
  }

  function visitLocusInPalace(zoneId, locusId) {
    const targetEntry = findLocusEntry(locusId);
    const resolvedZoneId = targetEntry ? targetEntry.zone.id : zoneId;

    if (ui.catModal.classList.contains('is-open')) {
      const clearFinished = !state.cat.session || state.cat.session.finished;
      actions.closeCatModal(false, clearFinished);
    }
    if (ui.twkSetupModal.classList.contains('is-open')) {
      actions.closeTwkSetupModal(false);
    }
    actions.closeTwkConfirm(false);
    actions.closeTwkZoneConfirm(false);
    if (state.openedLocus || state.openedTwkSheet) {
      sheetManager.closeSheet();
    }

    state.twk.session = null;
    state.activeMode = 'explore';
    hud.syncModeButtonsUI();
    actions.syncTwkCard();

    if (resolvedZoneId && resolvedZoneId !== state.activeZone.id) {
      soundFX.playPortal();
      loadZone(resolvedZoneId);
    } else {
      syncRoomModeVisuals(false);
      hud.updateProgressHUD();
    }

    const locus = state.activeZone.loci.find((l) => l.id === locusId) || targetEntry?.locus;
    if (!locus) {
      controls.enabled = true;
      return;
    }

    const spot = findSafeViewingSpot(locus, controls.bounds, controls.obstacles);
    const dx = locus.position[0] - spot.x;
    const dz = locus.position[2] - spot.z;
    const yaw = Math.atan2(-dx, -dz);

    controls.teleport(spot.x, spot.z, yaw);
    controls.pitch = -0.06;
    camera.rotation.set(controls.pitch, controls.yaw, 0);
    camera.updateMatrixWorld(true);
    controls.enabled = true;

    state.focusedTarget = { kind: 'locus', locus };
    roomBuilder.setFocusedTarget(state.focusedTarget);
    roomBuilder.flashPodiumRing(locus.id, '#f5c66b', 1800);

    ui.reticle.classList.add('active');
    ui.reticle.classList.remove('is-portal', 'is-mystery', 'is-twk');
    const focusedLabelVisible = podiumLabels.updateProjection();
    const status = getLocusStatus(locus.id);
    const mark = status === 'fresh' ? ' ✓' : status === 'due' ? ' ↻' : '';
    podiumLabels.setReticleLabel(`${locus.code}${mark}`, locus.title);
    ui.reticleLabel.classList.remove('is-portal', 'is-mystery', 'is-twk');
    ui.reticleLabel.classList.toggle('hidden', focusedLabelVisible);

    ui.btnAction.textContent = `Periksa ${locus.code}`;
    ui.btnAction.classList.remove('is-portal', 'is-mystery', 'is-twk', 'hidden');
    podiumLabels.invalidateFocusCache();

    showToast(`Tiba di ${locus.code} (${state.activeZone.title}).`);
  }

  return {
    facePodiumInRoom,
    syncRoomModeVisuals,
    loadZone,
    setMode,
    requestZoneChange,
    openLocusSheet,
    visitLocusInPalace
  };
}
