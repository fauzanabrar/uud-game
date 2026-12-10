import * as THREE from 'three';
import { getZoneById } from '../data/zones/index.js';
import { soundFX, speechFX } from '../engine/audio.js';
import { getLocusVerses } from '../engine/cloze.js';
import { lerpAngleShortest, normalizeAngle } from '../utils/math.js';
import { findSafeViewingSpot } from './palaceNavigation.js';

/**
 * Mengelola Mode Tur Otomatis (Auto-Walk) di Mode Eksplorasi:
 * berjalan otomatis dari satu podium ke podium berikutnya sesuai urutan,
 * disertai opsi pembacaan suara otomatis (Web Speech API).
 */
export function createAutoWalk({
  ui,
  state,
  camera,
  controls,
  roomBuilder,
  hud,
  sheetManager,
  showToast,
  actions
}) {
  const tour = state.autoWalk;

  function syncUI() {
    const showTrigger = state.activeMode === 'explore';
    if (ui.btnAutoWalk) {
      ui.btnAutoWalk.classList.toggle('hidden', !showTrigger);
      ui.btnAutoWalk.classList.toggle('is-active', showTrigger && tour.active);
      ui.btnAutoWalk.setAttribute('aria-pressed', String(showTrigger && tour.active));
    }

    if (!ui.tourCard) return;
    if (!tour.active || state.activeMode !== 'explore') {
      ui.tourCard.classList.add('hidden');
      return;
    }

    ui.tourCard.classList.remove('hidden');
    const total = tour.loci.length;
    const currentLocus = tour.loci[tour.index];
    const isCompleted = tour.phase === 'completed';

    ui.tourProgressChip.textContent = `Tur ${tour.index + 1}/${total}`;

    ui.tourStatusChip.classList.remove('is-paused', 'is-done');
    if (isCompleted) {
      ui.tourStatusChip.textContent = 'Tur Selesai';
      ui.tourStatusChip.classList.add('is-done');
    } else if (tour.paused) {
      ui.tourStatusChip.textContent = 'Dijeda';
      ui.tourStatusChip.classList.add('is-paused');
    } else if (tour.phase === 'moving') {
      ui.tourStatusChip.textContent = 'Menuju podium…';
    } else if (tour.phase === 'speaking') {
      ui.tourStatusChip.textContent = 'Membacakan…';
    } else if (tour.phase === 'post_speech_wait') {
      ui.tourStatusChip.textContent = 'Lanjut sebentar…';
    } else {
      const secs = Math.max(1, Math.ceil(tour.dwellRemaining));
      tour.lastDisplayedSec = secs;
      ui.tourStatusChip.textContent = `Menyorot (${secs}d)`;
    }

    const speechSupported = speechFX.isSupported();
    ui.btnTourVoice.classList.toggle('hidden', !speechSupported);
    ui.btnTourVoice.classList.toggle('is-active', tour.autoVoice);
    ui.btnTourVoice.setAttribute('aria-pressed', String(tour.autoVoice));

    ui.tourLocusHeading.textContent = currentLocus ? `${currentLocus.code} — ${currentLocus.title}` : '';
    ui.tourLocusKeyword.textContent = currentLocus ? `Kata Kunci: ${currentLocus.keyword}` : '';
    ui.tourLocusVisual.textContent = currentLocus ? currentLocus.visualMeaning : '';

    ui.tourControls.classList.toggle('hidden', isCompleted);
    ui.tourCompleteControls.classList.toggle('hidden', !isCompleted);

    if (!isCompleted) {
      ui.btnTourPrev.disabled = tour.index <= 0;
      ui.btnTourPause.textContent = tour.paused ? 'Lanjut' : 'Jeda';
      ui.btnTourNext.textContent = tour.index + 1 >= total ? 'Akhiri' : 'Berikutnya';
    } else {
      const hasNextZone = Boolean(state.activeZone.nextZoneId && getZoneById(state.activeZone.nextZoneId));
      ui.btnTourNextZone.classList.toggle('hidden', !hasNextZone);
    }
  }

  function startTourSpeech(locus) {
    if (!speechFX.isSupported() || !locus || !tour.active) return false;

    if (soundFX.isMuted()) {
      soundFX.setMuted(false);
      hud.syncAudioButtonUI();
    }

    const verses = getLocusVerses(locus);
    const segments = [locus.code, ...verses.map((v) => v.text)].filter(Boolean);
    const token = ++tour.speechToken;
    tour.phase = 'speaking';
    syncUI();

    const started = speechFX.speak(segments, {
      onEnd: () => {
        if (!tour.active || tour.speechToken !== token || tour.paused || tour.phase !== 'speaking') {
          return;
        }
        tour.phase = 'post_speech_wait';
        tour.dwellRemaining = 1.2;
        syncUI();
      },
      onError: () => {
        if (!tour.active || tour.speechToken !== token || tour.paused) {
          return;
        }
        tour.phase = 'dwelling';
        tour.dwellRemaining = 6.0;
        tour.lastDisplayedSec = 6;
        syncUI();
        showToast('Pembacaan suara tidak tersedia, lanjut jeda otomatis.', true);
      }
    });

    if (!started && tour.active && tour.phase === 'speaking') {
      tour.phase = 'dwelling';
      tour.dwellRemaining = 6.0;
      tour.lastDisplayedSec = 6;
      syncUI();
    }
    return started;
  }

  function beginStep(stepIndex) {
    if (!tour.active || stepIndex < 0 || stepIndex >= tour.loci.length) return;

    tour.speechToken += 1;
    speechFX.stop();

    const locus = tour.loci[stepIndex];
    const spot = findSafeViewingSpot(locus, controls.bounds, controls.obstacles);
    const dx = locus.position[0] - spot.x;
    const dz = locus.position[2] - spot.z;

    tour.index = stepIndex;
    tour.phase = 'moving';
    tour.targetSpot = spot;
    tour.targetYaw = Math.atan2(-dx, -dz);
    tour.dwellRemaining = 0;
    tour.lastDisplayedSec = -1;

    state.focusedTarget = null;
    roomBuilder.setFocusedTarget(null);
    syncUI();
  }

  function onArriveAtLocus() {
    if (!tour.active) return;
    const locus = tour.loci[tour.index];
    if (!locus) return;

    state.focusedTarget = { kind: 'locus', locus };
    roomBuilder.setFocusedTarget(state.focusedTarget);
    roomBuilder.flashPodiumRing(locus.id, '#f5c66b', 1600);

    if (tour.autoVoice && speechFX.isSupported()) {
      startTourSpeech(locus);
    } else {
      tour.phase = 'dwelling';
      tour.dwellRemaining = 6.0;
      tour.lastDisplayedSec = 6;
      syncUI();
    }
  }

  function complete() {
    if (!tour.active) return;
    tour.speechToken += 1;
    speechFX.stop();
    tour.paused = false;
    tour.phase = 'completed';
    tour.dwellRemaining = 0;

    const lastLocus = tour.loci[tour.index];
    if (lastLocus) {
      state.focusedTarget = { kind: 'locus', locus: lastLocus };
      roomBuilder.setFocusedTarget(state.focusedTarget);
      roomBuilder.flashPodiumRing(lastLocus.id, '#34d399', 2400);
    }

    soundFX.playZoneClear();
    syncUI();
  }

  function start() {
    if (state.activeMode !== 'explore') {
      showToast('Tur Otomatis tersedia di Mode Eksplorasi.', true);
      return;
    }
    const sortedLoci = [...state.activeZone.loci].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    if (sortedLoci.length === 0) return;

    if (state.openedLocus || state.openedTwkSheet) sheetManager.closeSheet();
    actions.closeTwkConfirm(false);
    actions.closeTwkZoneConfirm(false);
    controls.clearInputs();
    controls.enabled = true;

    tour.active = true;
    tour.paused = false;
    tour.loci = sortedLoci;
    tour.index = 0;
    tour.speechToken += 1;

    soundFX.playInspect();
    beginStep(0);
  }

  function pause() {
    if (!tour.active || tour.paused || tour.phase === 'completed') return;
    tour.paused = true;
    tour.speechToken += 1;
    speechFX.stop();
    syncUI();
  }

  function resume() {
    if (!tour.active || !tour.paused) return;
    tour.paused = false;

    const currentLocus = tour.loci[tour.index];
    if (tour.phase === 'speaking') {
      if (tour.autoVoice && speechFX.isSupported() && currentLocus) {
        startTourSpeech(currentLocus);
        return;
      }
      tour.phase = 'dwelling';
      tour.dwellRemaining = 6.0;
      tour.lastDisplayedSec = 6;
    }
    syncUI();
  }

  function stop({ restoreControls = true, notify = false } = {}) {
    if (!tour.active) {
      syncUI();
      return;
    }
    tour.active = false;
    tour.paused = false;
    tour.phase = 'idle';
    tour.loci = [];
    tour.index = 0;
    tour.targetSpot = null;
    tour.dwellRemaining = 0;
    tour.lastDisplayedSec = -1;
    tour.speechToken += 1;
    speechFX.stop();

    if (restoreControls) {
      controls.enabled = true;
    }
    syncUI();
    if (notify) {
      showToast('Tur Otomatis dihentikan.');
    }
  }

  function update(dt) {
    if (!tour.active || tour.paused) return;

    const locus = tour.loci[tour.index];
    if (!locus) {
      stop({ restoreControls: true });
      return;
    }

    if (tour.phase === 'moving' && tour.targetSpot) {
      const spot = tour.targetSpot;
      const dx = spot.x - camera.position.x;
      const dz = spot.z - camera.position.z;
      const dist = Math.hypot(dx, dz);

      const posAlpha = 1 - Math.exp(-3.4 * dt);
      let stepX = dx * posAlpha;
      let stepZ = dz * posAlpha;
      const maxStep = 2.6 * dt;
      const rawStepLen = Math.hypot(stepX, stepZ);
      const stepLen = Math.min(rawStepLen, maxStep);
      if (rawStepLen > maxStep && rawStepLen > 0.0001) {
        stepX = (stepX / rawStepLen) * maxStep;
        stepZ = (stepZ / rawStepLen) * maxStep;
      }

      let nextPos = controls.resolveCollision(camera.position.x + stepX, camera.position.z + stepZ);
      const movedDist = Math.hypot(nextPos.x - camera.position.x, nextPos.z - camera.position.z);

      // Jika terhalang podium tepat di depan jalur, belok halus menyusuri sisi menuju lorong tengah
      if (dist > 0.35 && stepLen > 0.002 && movedDist < stepLen * 0.32) {
        const dirX = dx / dist;
        const dirZ = dz / dist;
        const sideSign = camera.position.z >= 0 ? -1 : 1;
        const perpX = -dirZ * sideSign;
        const perpZ = dirX * sideSign;
        const slideStep = 2.4 * dt;
        nextPos = controls.resolveCollision(
          camera.position.x + perpX * slideStep,
          camera.position.z + perpZ * slideStep
        );
      }

      camera.position.x = nextPos.x;
      camera.position.z = nextPos.z;

      const lookDx = locus.position[0] - camera.position.x;
      const lookDz = locus.position[2] - camera.position.z;
      const lookDist = Math.hypot(lookDx, lookDz);
      const desiredYaw = lookDist > 0.25 ? Math.atan2(-lookDx, -lookDz) : tour.targetYaw;
      const rotAlpha = 1 - Math.exp(-4.6 * dt);

      controls.yaw = lerpAngleShortest(controls.yaw, desiredYaw, rotAlpha);
      controls.pitch = THREE.MathUtils.lerp(controls.pitch, 0, rotAlpha);
      camera.rotation.set(controls.pitch, controls.yaw, 0);

      const remDist = Math.hypot(spot.x - camera.position.x, spot.z - camera.position.z);
      const remYaw = Math.abs(normalizeAngle(tour.targetYaw - controls.yaw));
      const remPitch = Math.abs(controls.pitch);

      if (remDist < 0.08 && remYaw < 0.04 && remPitch < 0.03) {
        camera.position.x = spot.x;
        camera.position.z = spot.z;
        controls.yaw = tour.targetYaw;
        controls.pitch = 0;
        camera.rotation.set(0, controls.yaw, 0);
        onArriveAtLocus();
      }
      return;
    }

    if (tour.phase === 'dwelling' || tour.phase === 'post_speech_wait') {
      tour.dwellRemaining = Math.max(0, tour.dwellRemaining - dt);
      if (tour.phase === 'dwelling') {
        const secs = Math.max(1, Math.ceil(tour.dwellRemaining));
        if (secs !== tour.lastDisplayedSec && tour.dwellRemaining > 0) {
          tour.lastDisplayedSec = secs;
          ui.tourStatusChip.textContent = `Menyorot (${secs}d)`;
        }
      }

      if (tour.dwellRemaining <= 0) {
        if (tour.index + 1 < tour.loci.length) {
          beginStep(tour.index + 1);
        } else {
          complete();
        }
      }
    }
  }

  function bindEvents() {
    ui.btnAutoWalk.addEventListener('click', () => {
      if (tour.active) {
        stop({ restoreControls: true, notify: true });
      } else {
        start();
      }
    });

    ui.btnTourPrev.addEventListener('click', () => {
      if (!tour.active || tour.index <= 0) return;
      tour.paused = false;
      soundFX.playInspect();
      beginStep(tour.index - 1);
    });

    ui.btnTourPause.addEventListener('click', () => {
      if (!tour.active || tour.phase === 'completed') return;
      soundFX.playInspect();
      if (tour.paused) {
        resume();
      } else {
        pause();
      }
    });

    ui.btnTourNext.addEventListener('click', () => {
      if (!tour.active) return;
      tour.paused = false;
      soundFX.playInspect();
      if (tour.index + 1 < tour.loci.length) {
        beginStep(tour.index + 1);
      } else {
        complete();
      }
    });

    ui.btnTourVoice.addEventListener('click', () => {
      if (!tour.active || !speechFX.isSupported()) return;
      tour.autoVoice = !tour.autoVoice;
      soundFX.playInspect();

      if (tour.autoVoice) {
        if (!tour.paused && tour.phase === 'dwelling' && tour.loci[tour.index]) {
          startTourSpeech(tour.loci[tour.index]);
          return;
        }
      } else {
        tour.speechToken += 1;
        speechFX.stop();
        if (tour.phase === 'speaking' || tour.phase === 'post_speech_wait') {
          tour.phase = 'dwelling';
          tour.dwellRemaining = 4.0;
          tour.lastDisplayedSec = 4;
        }
      }
      syncUI();
    });

    ui.btnTourStop.addEventListener('click', () => {
      soundFX.playInspect();
      stop({ restoreControls: true, notify: true });
    });

    ui.btnTourNextZone.addEventListener('click', () => {
      const nextId = state.activeZone.nextZoneId;
      if (!nextId) {
        stop({ restoreControls: true });
        return;
      }
      soundFX.playPortal();
      actions.loadZone(nextId);
      start();
      showToast(`Melanjutkan Tur Otomatis di ${state.activeZone.title}.`);
    });

    ui.btnTourFinish.addEventListener('click', () => {
      soundFX.playInspect();
      stop({ restoreControls: true });
    });
  }

  return {
    syncUI,
    start,
    pause,
    resume,
    stop,
    update,
    bindEvents
  };
}
