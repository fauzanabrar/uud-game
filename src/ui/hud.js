import {
  exportProgressJSON,
  getBackupMeta,
  getZoneStats,
  shouldRemindBackup
} from '../engine/storage.js';
import { getPatrolSolvedSet } from '../state/appState.js';
import { soundFX } from '../engine/audio.js';

/**
 * Mengelola pembaruan HUD atas: badge zona, bar progres, tombol mode,
 * status audio, pengingat backup JSON, dan unduh file backup.
 */
export function createHud({ ui, state, showToast }) {
  function syncAudioButtonUI() {
    const muted = soundFX.isMuted();
    ui.btnAudio.classList.toggle('is-muted', muted);
    ui.btnAudio.setAttribute('aria-pressed', String(muted));
    ui.iconSoundOn.classList.toggle('hidden', muted);
    ui.iconSoundOff.classList.toggle('hidden', !muted);
  }

  function syncModeButtonsUI() {
    ui.btnModeExplore.classList.toggle('active', state.activeMode === 'explore');
    ui.btnModePatrol.classList.toggle('active', state.activeMode === 'patrol');
    ui.btnModeTwk.classList.toggle('active', state.activeMode === 'twk');
  }

  function updateProgressHUD() {
    const zone = state.activeZone;
    ui.zoneTitle.textContent = zone.title.replace(/:\s*/, ' • ');

    if (state.activeMode === 'patrol') {
      const total = zone.loci.length;
      const solved = getPatrolSolvedSet(zone.id).size;
      const pct = total ? Math.round((solved / total) * 100) : 0;
      ui.zoneProgress.textContent = solved === total
        ? `${solved} / ${total} Patroli Bersih ✓`
        : `Patroli: ${solved} / ${total} Terungkap`;
      ui.zoneProgressFill.style.width = `${pct}%`;
      return;
    }

    if (state.activeMode === 'twk') {
      const sess = state.twk.session;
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

    const stats = getZoneStats(zone);
    const pct = stats.total ? Math.round((stats.learned / stats.total) * 100) : 0;
    ui.zoneProgress.textContent = stats.due > 0
      ? `${stats.learned} / ${stats.total} Dipelajari • ${stats.due} Perlu Patroli`
      : `${stats.learned} / ${stats.total} Dipelajari`;
    ui.zoneProgressFill.style.width = `${pct}%`;
  }

  function syncBackupReminderUI() {
    const remind = shouldRemindBackup();
    if (ui.zonesBackupDot) {
      ui.zonesBackupDot.classList.toggle('hidden', !remind);
    }
    if (ui.btnZones) {
      ui.btnZones.setAttribute(
        'aria-label',
        remind ? 'Buka Peta Istana (Pengingat backup progres tersedia)' : 'Buka Peta Istana'
      );
    }

    if (!ui.zoneBackupReminder) return;
    if (!remind) {
      ui.zoneBackupReminder.classList.add('hidden');
      return;
    }

    const meta = getBackupMeta();
    ui.zoneBackupReminderDesc.textContent =
      `Sudah ada ${meta.reviewsSinceExport} aktivitas belajar sejak backup terakhir. Unduh JSON agar progres lokal tetap aman.`;
    ui.zoneBackupReminder.classList.remove('hidden');
  }

  function triggerJsonBackupDownload() {
    const json = exportProgressJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `uud-memory-palace-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    syncBackupReminderUI();
    soundFX.playCorrect();
    showToast('Backup progres berhasil diunduh.');
  }

  return {
    syncAudioButtonUI,
    syncModeButtonsUI,
    updateProgressHUD,
    syncBackupReminderUI,
    triggerJsonBackupDownload
  };
}
