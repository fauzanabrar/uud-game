import * as THREE from 'three';
import { getLocusStatus } from '../engine/storage.js';
import { getPatrolSolvedSet } from '../state/appState.js';

/**
 * Mengelola proyeksi label 3D melayang di atas podium, label fallback reticle,
 * dan pembaruan status bidik tengah (reticle + tombol aksi kontekstual).
 * Menggunakan dirty-checking agar DOM tidak ditulis ulang 60x/detik saat kamera diam.
 */
export function createPodiumLabels({ ui, state, camera, controls, roomBuilder, raycaster }) {
  const podiumLabelEntries = new Map();
  const labelProjVec = new THREE.Vector3();
  const centerNDC = new THREE.Vector2(0, 0);
  let lastReticleLabelKey = '';
  let lastFocusUiKey = '';

  function setReticleLabel(codeText, titleText = '') {
    const key = `${codeText}\0${titleText}`;
    if (lastReticleLabelKey === key) return;
    lastReticleLabelKey = key;

    const codeEl = document.createElement('span');
    codeEl.className = 'reticle-label-code';
    codeEl.textContent = codeText;

    if (titleText) {
      const titleEl = document.createElement('span');
      titleEl.className = 'reticle-label-title';
      titleEl.textContent = titleText;
      ui.reticleLabel.replaceChildren(codeEl, titleEl);
    } else {
      ui.reticleLabel.replaceChildren(codeEl);
    }
  }

  function hideEntry(entry) {
    if (!entry.lastHidden) {
      entry.lastHidden = true;
      entry.el.classList.add('hidden');
    }
    if (entry.lastFocused) {
      entry.lastFocused = false;
      entry.el.classList.remove('is-focused');
    }
  }

  function rebuild(zone) {
    podiumLabelEntries.clear();
    if (!ui.podiumLabels) return;
    ui.podiumLabels.replaceChildren();

    zone.loci.forEach((locus) => {
      const el = document.createElement('div');
      el.className = 'podium-label hidden';

      const codeEl = document.createElement('div');
      codeEl.className = 'podium-label-code';

      const titleEl = document.createElement('div');
      titleEl.className = 'podium-label-title';

      el.append(codeEl, titleEl);
      ui.podiumLabels.appendChild(el);
      podiumLabelEntries.set(locus.id, {
        locus,
        el,
        codeEl,
        titleEl,
        lastKey: '',
        lastHidden: true,
        lastFocused: false,
        lastOpacity: '',
        lastTransform: ''
      });
    });

    syncContents();
  }

  function syncContents() {
    const patrolSolved = getPatrolSolvedSet(state.activeZone.id);
    podiumLabelEntries.forEach((entry) => {
      const { locus, el, codeEl, titleEl } = entry;
      const isPatrolMystery = state.activeMode === 'patrol' && !patrolSolved.has(locus.id);
      const isTwkMystery = state.activeMode === 'twk' && !state.twk.session?.revealedLocusIds.has(locus.id);
      const isMystery = isPatrolMystery || isTwkMystery;

      const codeText = isMystery ? '???' : locus.code;
      const titleText = isPatrolMystery
        ? 'Objek Misterius'
        : isTwkMystery
          ? 'Kandidat Jawaban'
          : locus.title;

      const cacheKey = `${isMystery ? '1' : '0'}|${codeText}|${titleText}`;
      if (entry.lastKey !== cacheKey) {
        entry.lastKey = cacheKey;
        codeEl.textContent = codeText;
        titleEl.textContent = titleText;
        el.classList.toggle('is-mystery', isMystery);
      }
    });
  }

  function updateProjection() {
    if (podiumLabelEntries.size === 0) return false;
    if (!controls.enabled) {
      podiumLabelEntries.forEach(hideEntry);
      return false;
    }

    camera.updateMatrixWorld();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const topSafeY = vw < 860 ? 114 : 84;
    const bottomSafeY = state.autoWalk.active ? Math.max(140, vh - 192) : vh - 78;
    const focusedLocusId = state.focusedTarget?.kind === 'locus' ? state.focusedTarget.locus.id : null;
    const candidates = [];

    podiumLabelEntries.forEach((entry) => {
      const { locus } = entry;
      const [lx, , lz] = locus.position;
      const dist = Math.hypot(lx - camera.position.x, lz - camera.position.z);
      const isFocused = locus.id === focusedLocusId;

      if (dist > 9.5 && !isFocused) {
        hideEntry(entry);
        return;
      }

      labelProjVec.set(lx, 2.48, lz).project(camera);
      if (labelProjVec.z >= 1 || labelProjVec.z < -1) {
        hideEntry(entry);
        return;
      }

      const sx = (labelProjVec.x * 0.5 + 0.5) * vw;
      const sy = (-labelProjVec.y * 0.5 + 0.5) * vh;

      if (sx < 44 || sx > vw - 44 || sy < topSafeY || sy > bottomSafeY) {
        hideEntry(entry);
        return;
      }

      candidates.push({ entry, dist, isFocused, sx, sy });
    });

    candidates.sort((a, b) => {
      if (a.isFocused !== b.isFocused) return a.isFocused ? -1 : 1;
      return a.dist - b.dist;
    });

    const maxVisible = 3;
    const visibleIds = new Set(candidates.slice(0, maxVisible).map((c) => c.entry.locus.id));
    let focusedVisible = false;

    podiumLabelEntries.forEach((entry) => {
      if (!visibleIds.has(entry.locus.id)) {
        hideEntry(entry);
      }
    });

    candidates.slice(0, maxVisible).forEach(({ entry, dist, isFocused, sx, sy }) => {
      const { el } = entry;
      if (isFocused) focusedVisible = true;
      const scale = THREE.MathUtils.clamp(1.04 - dist * 0.032, 0.8, 1.02);
      const opacity = isFocused ? 1 : THREE.MathUtils.clamp(1.3 - dist / 8.8, 0.45, 0.96);

      const opacityStr = opacity.toFixed(2);
      const transformStr = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;

      if (entry.lastFocused !== isFocused) {
        entry.lastFocused = isFocused;
        el.classList.toggle('is-focused', isFocused);
      }
      if (entry.lastHidden) {
        entry.lastHidden = false;
        el.classList.remove('hidden');
      }
      if (entry.lastOpacity !== opacityStr) {
        entry.lastOpacity = opacityStr;
        el.style.opacity = opacityStr;
      }
      if (entry.lastTransform !== transformStr) {
        entry.lastTransform = transformStr;
        el.style.transform = transformStr;
      }
    });

    return focusedVisible;
  }

  function clearFocusUI() {
    state.focusedTarget = null;
    lastFocusUiKey = '';
    roomBuilder.setFocusedTarget(null);
    ui.reticle.classList.remove('active', 'is-portal', 'is-mystery', 'is-twk');
    ui.reticleLabel.classList.add('hidden');
    ui.btnAction.classList.add('hidden');
    podiumLabelEntries.forEach(hideEntry);
  }

  /**
   * Dipanggil setiap frame di loop `animate()` untuk memperbarui objek yang dibidik di tengah layar.
   */
  function updateReticleAndFocus() {
    if (state.autoWalk.active) {
      const currentLocus = state.autoWalk.loci[state.autoWalk.index];
      const showFocus = Boolean(currentLocus && state.autoWalk.phase !== 'moving');
      state.focusedTarget = showFocus ? { kind: 'locus', locus: currentLocus } : null;
      roomBuilder.setFocusedTarget(state.focusedTarget);

      const tourKey = `tour|${showFocus ? '1' : '0'}`;
      if (lastFocusUiKey !== tourKey) {
        lastFocusUiKey = tourKey;
        ui.reticle.classList.toggle('active', showFocus);
        ui.reticle.classList.remove('is-portal', 'is-mystery', 'is-twk');
        ui.reticleLabel.classList.add('hidden');
        ui.btnAction.classList.add('hidden');
      }
      updateProjection();
      return;
    }

    if (!controls.enabled) {
      updateProjection();
      return;
    }

    raycaster.setFromCamera(centerNDC, camera);
    const hits = raycaster.intersectObjects(roomBuilder.interactables, false);

    if (hits.length && hits[0].distance < 4.5) {
      const target = hits[0].object.userData;
      state.focusedTarget = target;
      const isPortal = target.kind === 'portal';
      const isMystery = !isPortal && state.activeMode === 'patrol' && !getPatrolSolvedSet(state.activeZone.id).has(target.locus.id);
      const isTwkTarget = !isPortal && state.activeMode === 'twk';
      const isTwkRevealed = isTwkTarget && Boolean(state.twk.session?.revealedLocusIds.has(target.locus.id));
      const isTwkAnswerable = isTwkTarget && Boolean(state.twk.session && !state.twk.session.finished && !state.twk.session.questionResolved);
      const locusStatus = isPortal ? '' : getLocusStatus(target.locus.id);

      const focusedLabelVisibleOnScreen = updateProjection();
      const targetId = isPortal ? target.nextZoneId : target.locus.id;
      const uiKey = `${target.kind}|${targetId}|${state.activeMode}|${locusStatus}|${isMystery}|${isTwkRevealed}|${isTwkAnswerable}|${focusedLabelVisibleOnScreen}`;

      if (lastFocusUiKey !== uiKey) {
        lastFocusUiKey = uiKey;

        ui.reticle.classList.add('active');
        ui.reticle.classList.toggle('is-portal', isPortal);
        ui.reticle.classList.toggle('is-mystery', isMystery);
        ui.reticle.classList.toggle('is-twk', isTwkTarget);

        let showActionBtn = true;
        let showReticleCard = true;
        if (isPortal) {
          setReticleLabel('Portal Zona', target.label);
          ui.btnAction.textContent = target.label;
        } else if (isMystery) {
          setReticleLabel('???', 'Objek Misterius');
          ui.btnAction.textContent = 'Uji Patroli';
          showReticleCard = !focusedLabelVisibleOnScreen;
        } else if (isTwkTarget) {
          if (isTwkRevealed) {
            setReticleLabel(target.locus.code, target.locus.title);
            showActionBtn = false;
            showReticleCard = !focusedLabelVisibleOnScreen;
          } else {
            setReticleLabel('???', 'Kandidat Jawaban');
            ui.btnAction.textContent = 'Pilih Jawaban';
            showActionBtn = isTwkAnswerable;
            showReticleCard = !focusedLabelVisibleOnScreen;
          }
        } else {
          const mark = locusStatus === 'fresh' ? ' ✓' : locusStatus === 'due' ? ' ↻' : '';
          setReticleLabel(`${target.locus.code}${mark}`, target.locus.title);
          ui.btnAction.textContent = `Periksa ${target.locus.code}`;
          showReticleCard = !focusedLabelVisibleOnScreen;
        }

        ui.reticleLabel.classList.toggle('is-portal', isPortal);
        ui.reticleLabel.classList.toggle('is-mystery', isMystery);
        ui.reticleLabel.classList.toggle('is-twk', isTwkTarget);
        ui.reticleLabel.classList.toggle('hidden', !showReticleCard);

        ui.btnAction.classList.toggle('is-portal', isPortal);
        ui.btnAction.classList.toggle('is-mystery', isMystery);
        ui.btnAction.classList.toggle('is-twk', isTwkTarget);
        ui.btnAction.classList.toggle('hidden', !showActionBtn);
      }
    } else {
      state.focusedTarget = null;
      if (lastFocusUiKey !== 'none') {
        lastFocusUiKey = 'none';
        ui.reticle.classList.remove('active', 'is-portal', 'is-mystery', 'is-twk');
        ui.reticleLabel.classList.add('hidden');
        ui.btnAction.classList.add('hidden');
      }
      updateProjection();
    }

    roomBuilder.setFocusedTarget(state.focusedTarget);
  }

  return {
    setReticleLabel,
    rebuild,
    syncContents,
    updateProjection,
    clearFocusUI,
    updateReticleAndFocus,
    invalidateFocusCache() {
      lastFocusUiKey = '';
    }
  };
}
