import { ZONES } from '../data/zones/index.js';
import { soundFX } from '../engine/audio.js';
import { getLocusVerses } from '../engine/cloze.js';
import {
  getLocusRecord,
  getLocusStatus,
  getTwkStats,
  getZoneStats,
  importProgressJSON,
  snoozeBackupReminder
} from '../engine/storage.js';

const SEARCH_MAX_RESULTS = 25;

function normalizeSearchText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// Indeks pencarian statis dibangun sekali saat modul dimuat agar setiap ketikan instan (tanpa normalisasi ulang 89 pasal)
let globalOrderCounter = 0;
const SEARCH_INDEX = ZONES.flatMap((zone) => {
  const zoneTitleNorm = normalizeSearchText(zone.title);
  const zoneSubNorm = normalizeSearchText(zone.subtitle);

  return zone.loci.map((locus) => {
    const codeNorm = normalizeSearchText(locus.code);
    const verbatimRaw = locus.verbatim || getLocusVerses(locus).map((v) => v.text).join(' ');
    return {
      zone,
      locus,
      idxOrder: globalOrderCounter++,
      zoneTitleNorm,
      zoneSubNorm,
      codeNorm,
      codeBody: codeNorm.replace(/^(pasal|alinea|bab)\s+/, ''),
      titleNorm: normalizeSearchText(locus.title),
      keywordNorm: normalizeSearchText(locus.keyword),
      twkTipNorm: normalizeSearchText(locus.twkTip),
      summaryNorm: normalizeSearchText(locus.summary),
      verbatimRaw,
      verbatimNorm: normalizeSearchText(verbatimRaw)
    };
  });
});

function appendHighlightedText(container, rawText, normQuery) {
  const cleanText = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (!cleanText) return;
  if (!normQuery) {
    container.appendChild(document.createTextNode(cleanText));
    return;
  }

  const lowerText = cleanText.toLowerCase();
  let cursor = 0;
  let matchIdx = lowerText.indexOf(normQuery, cursor);

  while (matchIdx !== -1) {
    if (matchIdx > cursor) {
      container.appendChild(document.createTextNode(cleanText.slice(cursor, matchIdx)));
    }
    const mark = document.createElement('mark');
    mark.className = 'zone-search-mark';
    mark.textContent = cleanText.slice(matchIdx, matchIdx + normQuery.length);
    container.appendChild(mark);
    cursor = matchIdx + normQuery.length;
    matchIdx = lowerText.indexOf(normQuery, cursor);
  }

  if (cursor < cleanText.length) {
    container.appendChild(document.createTextNode(cleanText.slice(cursor)));
  }
}

function buildExcerptAroundQuery(rawText, normQuery, maxLen = 132) {
  const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;

  const lower = clean.toLowerCase();
  const matchIdx = normQuery ? lower.indexOf(normQuery) : -1;

  if (matchIdx === -1) {
    let end = maxLen;
    const spaceBack = clean.lastIndexOf(' ', maxLen);
    if (spaceBack > maxLen * 0.55) end = spaceBack;
    return `${clean.slice(0, end).trim()}…`;
  }

  let start = Math.max(0, matchIdx - 42);
  if (start > 0) {
    const spaceFwd = clean.indexOf(' ', start);
    if (spaceFwd !== -1 && spaceFwd < matchIdx - 4) {
      start = spaceFwd + 1;
    }
  }

  let end = Math.min(clean.length, start + maxLen);
  if (end < clean.length) {
    const spaceBack = clean.lastIndexOf(' ', end);
    if (spaceBack > matchIdx + normQuery.length) {
      end = spaceBack;
    }
  }

  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

export function searchLociAcrossZones(rawQuery) {
  const q = normalizeSearchText(rawQuery);
  if (!q) return { totalCount: 0, items: [] };

  const matches = [];

  for (const entry of SEARCH_INDEX) {
    const {
      zone,
      locus,
      idxOrder,
      zoneTitleNorm,
      zoneSubNorm,
      codeNorm,
      codeBody,
      titleNorm,
      keywordNorm,
      twkTipNorm,
      summaryNorm,
      verbatimRaw,
      verbatimNorm
    } = entry;

    let tier = 0;
    let subTier = 0;

    if (codeNorm === q || codeBody === q) {
      tier = 1;
      subTier = 0;
    } else if (codeNorm.startsWith(q) || codeBody.startsWith(q)) {
      tier = 1;
      subTier = 1;
    } else if (codeNorm.includes(q)) {
      tier = 1;
      subTier = 2;
    } else if (titleNorm.startsWith(q)) {
      tier = 2;
      subTier = 0;
    } else if (titleNorm.includes(q)) {
      tier = 2;
      subTier = 1;
    } else if (keywordNorm.includes(q)) {
      tier = 3;
      subTier = 0;
    } else if (twkTipNorm.includes(q)) {
      tier = 3;
      subTier = 1;
    } else if (summaryNorm.includes(q)) {
      tier = 4;
      subTier = 0;
    } else if (verbatimNorm.includes(q)) {
      tier = 4;
      subTier = 1;
    } else if (zoneTitleNorm.includes(q) || zoneSubNorm.includes(q)) {
      tier = 4;
      subTier = 2;
    } else {
      continue;
    }

    let snippetLabel = 'Kata Kunci';
    let snippetSource = locus.keyword || locus.summary || '';
    if (keywordNorm.includes(q)) {
      snippetLabel = 'Kata Kunci';
      snippetSource = locus.keyword;
    } else if (twkTipNorm.includes(q)) {
      snippetLabel = 'Poin TWK';
      snippetSource = locus.twkTip;
    } else if (summaryNorm.includes(q)) {
      snippetLabel = 'Ringkasan';
      snippetSource = locus.summary;
    } else if (verbatimNorm.includes(q)) {
      snippetLabel = 'Teks';
      snippetSource = verbatimRaw;
    } else if (zoneSubNorm.includes(q)) {
      snippetLabel = 'Bab';
      snippetSource = zone.subtitle;
    }

    matches.push({
      zone,
      locus,
      tier,
      subTier,
      idxOrder,
      snippetLabel,
      snippetText: buildExcerptAroundQuery(snippetSource, q)
    });
  }

  matches.sort((a, b) => (
    a.tier - b.tier ||
    a.subTier - b.subTier ||
    a.idxOrder - b.idxOrder
  ));

  return {
    totalCount: matches.length,
    items: matches.slice(0, SEARCH_MAX_RESULTS)
  };
}

function getSrsBadgeInfo(locusId) {
  const status = getLocusStatus(locusId);
  if (status === 'new') {
    return { label: 'Baru', className: 'is-new' };
  }
  if (status === 'due') {
    return { label: 'Siap Patroli', className: 'is-due' };
  }
  const rec = getLocusRecord(locusId);
  return { label: `Level ${rec.level}`, className: 'is-fresh' };
}

function isRunningStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

/**
 * Mengelola Modal Peta Istana:
 * - Statistik progres global & akurasi TWK
 * - Pencarian instan lintas 21 zona
 * - Filter ruangan, Mode Hemat Baterai, Backup/Restore JSON, & pemasangan PWA
 */
export function createZoneModal({
  ui,
  state,
  controls,
  hud,
  podiumLabels,
  sheetManager,
  showToast,
  actions
}) {
  function syncInstallButton() {
    ui.btnInstallPwa.classList.toggle(
      'hidden',
      !state.deferredInstallPrompt || isRunningStandalone()
    );
  }

  function updateOnlineBadge() {
    const online = navigator.onLine !== false;
    ui.zoneOnlineBadge.textContent = online ? 'Siap Offline' : 'Mode Offline';
    ui.zoneOnlineBadge.classList.toggle('is-offline', !online);
  }

  function isTwkSearchRestricted() {
    return state.activeMode === 'twk' && Boolean(state.twk.session && !state.twk.session.finished);
  }

  function renderSummary() {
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

  function renderSearchResults(normQuery) {
    const { totalCount, items } = searchLociAcrossZones(normQuery);

    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'zone-empty-msg';
      empty.textContent = 'Tidak ditemukan pasal yang cocok dengan kueri tersebut.';
      ui.zoneList.appendChild(empty);
      return;
    }

    const meta = document.createElement('div');
    meta.className = 'zone-search-meta';
    meta.textContent = totalCount > items.length
      ? `Menampilkan ${items.length} hasil teratas dari ${totalCount} kecocokan`
      : `${items.length} pasal ditemukan`;
    ui.zoneList.appendChild(meta);

    items.forEach(({ zone, locus, snippetLabel, snippetText }) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'zone-search-card';

      const top = document.createElement('div');
      top.className = 'zone-search-card-top';

      const codeEl = document.createElement('span');
      codeEl.className = 'zone-search-code';
      appendHighlightedText(codeEl, locus.code, normQuery);

      const srs = getSrsBadgeInfo(locus.id);
      const badgeEl = document.createElement('span');
      badgeEl.className = `zone-srs-badge ${srs.className}`;
      badgeEl.textContent = srs.label;

      top.append(codeEl, badgeEl);

      const titleEl = document.createElement('div');
      titleEl.className = 'zone-search-title';
      appendHighlightedText(titleEl, locus.title, normQuery);

      const zoneLabel = zone.title.replace(/:\s*/, ' • ');
      const zoneEl = document.createElement('div');
      zoneEl.className = 'zone-search-zone';
      appendHighlightedText(zoneEl, zoneLabel, normQuery);

      card.append(top, titleEl, zoneEl);

      if (snippetText) {
        const snippetEl = document.createElement('div');
        snippetEl.className = 'zone-search-snippet';
        const prefixEl = document.createElement('strong');
        prefixEl.textContent = `${snippetLabel}: `;
        snippetEl.appendChild(prefixEl);
        appendHighlightedText(snippetEl, snippetText, normQuery);
        card.appendChild(snippetEl);
      }

      card.addEventListener('click', () => {
        close();
        actions.visitLocusInPalace(zone.id, locus.id);
      });

      ui.zoneList.appendChild(card);
    });
  }

  function renderList() {
    ui.zoneList.replaceChildren();
    renderSummary();
    updateOnlineBadge();
    syncInstallButton();
    hud.syncBackupReminderUI();

    const restrictedForTwk = isTwkSearchRestricted();
    const normQuery = restrictedForTwk ? '' : normalizeSearchText(state.zoneSearchQuery);
    const isSearching = Boolean(normQuery);

    ui.zoneSearchWrap.classList.toggle('hidden', restrictedForTwk);
    ui.zoneGlobalSummary.classList.toggle('hidden', isSearching);
    ui.zoneFilterBar.classList.toggle('hidden', restrictedForTwk || isSearching);
    if (isSearching) {
      ui.zoneBackupReminder.classList.add('hidden');
      renderSearchResults(normQuery);
      return;
    }

    const defaultGroups = {
      zona0: 'Pembukaan',
      zona1: 'Bab I–II',
      zona2: 'Bab I–II'
    };
    const activeFilter = restrictedForTwk ? 'all' : state.zoneModalFilter;
    let lastGroup = null;
    let renderedCount = 0;

    ZONES.forEach((z) => {
      const stats = getZoneStats(z);
      if (activeFilter === 'due' && stats.due === 0) return;
      if (activeFilter === 'incomplete' && stats.learned >= stats.total) return;

      const groupName = z.group || defaultGroups[z.id] || 'Lainnya';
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
      btn.className = `zone-item${z.id === state.activeZone.id ? ' is-active' : ''}`;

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

      if (z.id === state.activeZone.id) {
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
        close();
        actions.requestZoneChange(z.id);
      });
      wrap.appendChild(btn);

      ui.zoneList.appendChild(wrap);
    });

    if (renderedCount === 0) {
      const empty = document.createElement('div');
      empty.className = 'zone-empty-msg';
      empty.textContent = 'Tidak ada ruangan pada kategori filter ini.';
      ui.zoneList.appendChild(empty);
    }
  }

  function setSearchQuery(nextQuery) {
    state.zoneSearchQuery = nextQuery;
    ui.inputZoneSearch.value = nextQuery;
    ui.btnClearZoneSearch.classList.toggle('hidden', nextQuery.length === 0);
    renderList();
    if (ui.zoneModalBody) ui.zoneModalBody.scrollTop = 0;
  }

  function open() {
    actions.stopAutoWalk({ restoreControls: false });
    if (state.openedLocus || state.openedTwkSheet) sheetManager.closeSheet();
    actions.closeTwkConfirm(false);
    controls.enabled = false;
    podiumLabels.clearFocusUI();

    if (isTwkSearchRestricted()) {
      state.zoneSearchQuery = '';
      ui.inputZoneSearch.value = '';
      ui.btnClearZoneSearch.classList.add('hidden');
    } else {
      ui.btnClearZoneSearch.classList.toggle('hidden', state.zoneSearchQuery.length === 0);
    }

    ui.zoneFilterBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === state.zoneModalFilter);
    });

    renderList();
    if (ui.zoneModalBody) ui.zoneModalBody.scrollTop = 0;
    ui.zoneModal.classList.add('is-open');
    ui.zoneModal.setAttribute('aria-hidden', 'false');
  }

  function close() {
    ui.zoneModal.classList.remove('is-open');
    ui.zoneModal.setAttribute('aria-hidden', 'true');
    controls.enabled = true;
  }

  function bindEvents() {
    ui.btnZones.addEventListener('click', open);
    ui.btnCloseModal.addEventListener('click', close);
    ui.zoneModal.addEventListener('click', (e) => {
      if (e.target === ui.zoneModal) close();
    });

    ui.inputZoneSearch.addEventListener('input', () => {
      setSearchQuery(ui.inputZoneSearch.value);
    });

    ui.inputZoneSearch.addEventListener('search', () => {
      if (ui.inputZoneSearch.value !== state.zoneSearchQuery) {
        setSearchQuery(ui.inputZoneSearch.value);
      }
    });

    ['keydown', 'keyup', 'keypress'].forEach((evtName) => {
      ui.inputZoneSearch.addEventListener(evtName, (e) => {
        if (evtName === 'keydown' && e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (ui.inputZoneSearch.value) {
            setSearchQuery('');
          } else {
            close();
          }
          return;
        }
        e.stopPropagation();
      });
    });

    ui.btnClearZoneSearch.addEventListener('click', () => {
      setSearchQuery('');
      ui.inputZoneSearch.focus();
    });

    ui.zoneFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.zoneModalFilter = btn.dataset.filter || 'all';
        ui.zoneFilterBtns.forEach((b) => {
          b.classList.toggle('active', b.dataset.filter === state.zoneModalFilter);
        });
        renderList();
        if (ui.zoneModalBody) ui.zoneModalBody.scrollTop = 0;
      });
    });

    window.addEventListener('online', updateOnlineBadge);
    window.addEventListener('offline', updateOnlineBadge);
    updateOnlineBadge();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      syncInstallButton();
    });

    window.addEventListener('appinstalled', () => {
      state.deferredInstallPrompt = null;
      syncInstallButton();
      showToast('Aplikasi Istana UUD berhasil dipasang ke layar beranda!');
    });

    ui.btnInstallPwa.addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      try {
        const choice = await state.deferredInstallPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          state.deferredInstallPrompt = null;
          syncInstallButton();
        }
      } catch {
        // Abaikan jika browser membatalkan dialog pemasangan
      }
    });

    ui.btnExportBackup.addEventListener('click', hud.triggerJsonBackupDownload);
    ui.btnReminderExport.addEventListener('click', hud.triggerJsonBackupDownload);

    ui.btnReminderSnooze.addEventListener('click', () => {
      snoozeBackupReminder(3);
      hud.syncBackupReminderUI();
      soundFX.playInspect();
      showToast('Pengingat backup ditunda selama 3 hari.');
    });

    ui.btnBatterySaver.addEventListener('click', () => {
      const next = state.graphicsMode === 'battery_saver' ? 'standard' : 'battery_saver';
      actions.applyGraphicsMode(next, { persist: true });
      soundFX.playInspect();
      showToast(
        next === 'battery_saver'
          ? 'Mode Hemat Baterai aktif: blur & partikel dinonaktifkan.'
          : 'Kualitas grafis standar aktif.'
      );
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
        hud.syncBackupReminderUI();
        actions.syncRoomModeVisuals(false);
        hud.updateProgressHUD();
        renderList();
        soundFX.playCorrect();
        showToast(`Backup dimuat (${count} data locus).`);
      } catch (err) {
        soundFX.playWrong();
        showToast(err.message || 'Gagal memuat file backup.', true);
      }
    });
  }

  return { open, close, renderList, bindEvents };
}
