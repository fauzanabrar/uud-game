import { speechFX } from '../engine/audio.js';

/**
 * Mengelola buka/tutup modal `#bottom-sheet` (Eksplorasi, Kuis Patroli, & Hasil TWK),
 * gestur tarik ke bawah di perangkat mobile, dan perpindahan 3 tab Eksplorasi.
 */
export function createSheetManager({ ui, state, controls }) {
  let sheetDragStartY = null;

  function openSheet() {
    ui.sheet.classList.add('is-open');
    ui.sheet.setAttribute('aria-hidden', 'false');
  }

  function closeSheet() {
    speechFX.stop();
    state.openedLocus = null;
    state.openedTwkSheet = false;
    ui.sheet.classList.remove('is-open');
    ui.sheet.setAttribute('aria-hidden', 'true');
    controls.enabled = true;
  }

  function bindEvents() {
    ui.btnCloseSheet.addEventListener('click', closeSheet);
    ui.sheet.addEventListener('click', (e) => {
      if (e.target === ui.sheet) closeSheet();
    });

    ui.sheetHandle.addEventListener('touchstart', (e) => {
      sheetDragStartY = e.touches[0]?.clientY ?? null;
    }, { passive: true });

    ui.sheetHandle.addEventListener('touchend', (e) => {
      if (sheetDragStartY === null) return;
      const endY = e.changedTouches[0]?.clientY ?? sheetDragStartY;
      if (endY - sheetDragStartY > 40) closeSheet();
      sheetDragStartY = null;
    }, { passive: true });

    ui.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        speechFX.stop();
        ui.tabBtns.forEach((el) => el.classList.remove('active'));
        ui.tabPanes.forEach((el) => el.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add('active');
        ui.sheetBody.scrollTop = 0;
      });
    });
  }

  return { openSheet, closeSheet, bindEvents };
}
