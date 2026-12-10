import { findLocusEntry, getZoneById } from '../data/zones/index.js';
import { TWK_CASES, getTwkCasesByZone } from '../data/twkCases.js';
import { soundFX } from '../engine/audio.js';
import { getLocusVerses } from '../engine/cloze.js';
import { getTwkStats, recordTwkAnswer, recordTwkSessionComplete } from '../engine/storage.js';
import { shuffleArray } from '../utils/array.js';
import { createMetricsGrid } from '../utils/dom.js';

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

/**
 * Mengelola Mode Kasus TWK 3D Spasial & Hub Pemilihan Mode TWK:
 * - Kartu skenario mengambang, bar konfirmasi podium, evaluasi jawaban, & ringkasan sesi
 * - Modal Hub TWK (Kasus Zona Ini, Simulasi CAT, Mistake Drill)
 * - Konfirmasi perpindahan zona saat simulasi zona aktif berlangsung
 */
export function createTwkSpatial({
  ui,
  state,
  controls,
  roomBuilder,
  hud,
  podiumLabels,
  sheetManager,
  showToast,
  actions
}) {
  function syncTwkCard() {
    const sess = state.twk.session;
    const shouldShow = state.activeMode === 'twk' && Boolean(sess) && !sess.finished;

    if (!shouldShow) {
      ui.twkCard.classList.add('hidden');
      document.body.classList.remove('twk-card-expanded', 'twk-card-collapsed');
      return;
    }

    const currentCase = sess.cases[sess.index];
    ui.twkCard.classList.remove('hidden');
    ui.twkCard.classList.toggle('is-collapsed', state.twk.cardCollapsed);
    document.body.classList.toggle('twk-card-expanded', !state.twk.cardCollapsed);
    document.body.classList.toggle('twk-card-collapsed', state.twk.cardCollapsed);

    ui.btnTwkToggle.textContent = state.twk.cardCollapsed ? 'Lihat Soal ▾' : 'Lipat ▴';
    ui.btnTwkToggle.setAttribute('aria-expanded', String(!state.twk.cardCollapsed));

    ui.twkQProgress.textContent = `Soal ${sess.index + 1} / ${sess.cases.length}`;
    ui.twkQScore.textContent = `Skor: ${sess.score}`;
    ui.twkQScope.textContent = sess.scope === 'allZones' ? 'Lintas Zona' : state.activeZone.title.split(':')[0];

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

  function openConfirm(locus) {
    const sess = state.twk.session;
    if (!sess || sess.finished || sess.questionResolved) return;
    actions.stopAutoWalk({ restoreControls: false });
    state.twk.pendingLocus = locus;
    controls.enabled = false;
    podiumLabels.clearFocusUI();
    soundFX.playInspect();
    ui.twkConfirmBar.classList.remove('hidden');
  }

  function closeConfirm(restoreControls = true) {
    state.twk.pendingLocus = null;
    ui.twkConfirmBar.classList.add('hidden');
    if (restoreControls) controls.enabled = true;
  }

  function openZoneConfirm(nextZoneId) {
    const nextZone = getZoneById(nextZoneId);
    if (!nextZone) return;
    actions.stopAutoWalk({ restoreControls: false });
    state.twk.pendingZoneMove = nextZoneId;
    controls.enabled = false;
    podiumLabels.clearFocusUI();
    ui.twkZoneConfirmText.textContent = `Simulasi cakupan Zona Aktif sedang berlangsung di ${state.activeZone.title}. Pindah ke ${nextZone.title} akan menyesuaikan daftar soal ke ruangan baru.`;
    ui.twkZoneConfirmModal.classList.add('is-open');
    ui.twkZoneConfirmModal.setAttribute('aria-hidden', 'false');
  }

  function closeZoneConfirm(restoreControls = true) {
    state.twk.pendingZoneMove = null;
    ui.twkZoneConfirmModal.classList.remove('is-open');
    ui.twkZoneConfirmModal.setAttribute('aria-hidden', 'true');
    if (restoreControls) controls.enabled = true;
  }

  function advanceQuestion() {
    const sess = state.twk.session;
    if (!sess) return;
    if (sess.index + 1 >= sess.cases.length) {
      openSummarySheet();
      return;
    }
    sess.index += 1;
    sess.hintUsedCurrent = false;
    sess.attemptsCurrent = 0;
    sess.questionResolved = false;
    sess.sheetView = null;
    sess.wrongLocusPicked = null;
    sess.revealedLocusIds.clear();
    state.twk.cardCollapsed = false;

    if (state.openedTwkSheet) sheetManager.closeSheet();
    actions.syncRoomModeVisuals(false);
    hud.updateProgressHUD();
    syncTwkCard();
  }

  function renderKeyAndFooter(currentCase, {
    bannerTitle = 'Kunci Jawaban',
    bannerVariant = '',
    bannerMessage = null
  } = {}) {
    const sess = state.twk.session;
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
        sheetManager.closeSheet();
        if (targetEntry.zone.id !== state.activeZone.id) {
          soundFX.playPortal();
          actions.loadZone(targetEntry.zone.id);
        } else {
          actions.syncRoomModeVisuals(false);
        }
        actions.facePodiumInRoom(targetEntry.locus);
        showToast(`Podium ${targetEntry.locus.code} dibuka di ${targetEntry.zone.title}.`);
      });
      footerBtns.push(btnVisit);
    }

    const btnNext = document.createElement('button');
    btnNext.type = 'button';
    btnNext.className = 'patrol-btn-primary';
    btnNext.textContent = sess.index + 1 >= sess.cases.length ? 'Lihat Ringkasan Sesi' : 'Soal Berikutnya';
    btnNext.addEventListener('click', advanceQuestion);
    footerBtns.push(btnNext);

    ui.twkBody.replaceChildren(...bodyNodes);
    ui.twkBody.scrollTop = 0;
    ui.twkFooter.replaceChildren(...footerBtns);
  }

  function openSummarySheet() {
    const sess = state.twk.session;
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

    state.openedLocus = null;
    state.openedTwkSheet = true;
    controls.enabled = false;
    podiumLabels.clearFocusUI();
    syncTwkCard();
    hud.updateProgressHUD();

    ui.explorePanel.classList.add('hidden');
    ui.patrolPanel.classList.add('hidden');
    ui.twkPanel.classList.remove('hidden');

    ui.sheetBadge.textContent = sess.scope === 'allZones' ? 'Simulasi Lintas Zona' : `Simulasi ${state.activeZone.title}`;
    ui.sheetTitle.textContent = 'Ringkasan Sesi Kasus TWK';
    ui.twkResultPill.className = `patrol-step-pill ${accuracy >= 70 ? 'is-correct' : ''}`;
    ui.twkResultPill.textContent = `Simulasi Selesai • Akurasi ${accuracy}%`;

    const metrics = createMetricsGrid([
      { val: `${sess.score} / ${total}`, lbl: 'Skor Akhir' },
      { val: `${accuracy}%`, lbl: 'Akurasi' },
      { val: `${sess.firstTryCorrect}`, lbl: 'Benar ke-1' }
    ]);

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
          actions.setMode('explore');
          if (entry.zone.id !== state.activeZone.id) {
            actions.loadZone(entry.zone.id);
          }
          actions.facePodiumInRoom(entry.locus);
          actions.openLocusSheet(entry.locus);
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
      sheetManager.closeSheet();
      openSetupModal(false);
    });

    const btnExplore = document.createElement('button');
    btnExplore.type = 'button';
    btnExplore.className = 'patrol-btn-primary';
    btnExplore.textContent = 'Mode Eksplorasi';
    btnExplore.addEventListener('click', () => actions.setMode('explore'));

    ui.twkFooter.replaceChildren(btnReplay, btnExplore);
    sheetManager.openSheet();
  }

  function evaluatePick(pickedLocus) {
    const sess = state.twk.session;
    if (!sess || sess.finished || sess.questionResolved) return;

    const currentCase = sess.cases[sess.index];
    const isCorrect = pickedLocus.id === currentCase.targetLocusId;

    state.openedLocus = null;
    state.openedTwkSheet = true;
    controls.enabled = false;
    podiumLabels.clearFocusUI();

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
      hud.syncBackupReminderUI();

      actions.syncRoomModeVisuals(false);
      hud.updateProgressHUD();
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
      btnNext.addEventListener('click', advanceQuestion);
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
          createTwkInfoBox(`Ringkasan ${pickedLocus.code}`, pickedLocus.summary, 'is-wrong'),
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
        btnRetry.addEventListener('click', sheetManager.closeSheet);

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
          hud.syncBackupReminderUI();
          actions.syncRoomModeVisuals(false);
          hud.updateProgressHUD();
          syncTwkCard();

          const targetEntry = findLocusEntry(currentCase.targetLocusId);
          ui.sheetBadge.textContent = 'Kunci Jawaban & Pembahasan';
          ui.sheetTitle.textContent = targetEntry
            ? `${targetEntry.locus.code} — ${targetEntry.locus.title}`
            : currentCase.citation;
          ui.twkResultPill.className = 'patrol-step-pill is-wrong';
          ui.twkResultPill.textContent = 'Dicatat sebagai kasus untuk diulang';

          renderKeyAndFooter(currentCase);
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
        hud.syncBackupReminderUI();
        actions.syncRoomModeVisuals(false);
        hud.updateProgressHUD();
        syncTwkCard();

        const targetEntry = findLocusEntry(currentCase.targetLocusId);
        ui.sheetBadge.textContent = 'Percobaan Habis • Kunci Jawaban';
        ui.sheetTitle.textContent = targetEntry
          ? `${targetEntry.locus.code} — ${targetEntry.locus.title}`
          : currentCase.citation;
        ui.twkResultPill.className = 'patrol-step-pill is-wrong';
        ui.twkResultPill.textContent = `Soal ${sess.index + 1} / ${sess.cases.length} • Pelajari Kuncinya`;

        renderKeyAndFooter(currentCase, {
          bannerTitle: 'Pilihan kedua juga keliru',
          bannerVariant: 'is-wrong',
          bannerMessage: `Kamu memilih ${pickedLocus.code} — ${pickedLocus.title}. Simak kunci dan pembahasan berikut.`
        });
      }
    }

    sheetManager.openSheet();
  }

  function renderSetupModal() {
    const stats = getTwkStats();
    if (stats.totalAnswered > 0) {
      const acc = Math.round((stats.totalCorrect / stats.totalAnswered) * 100);
      const bestCatPart = stats.bestCatAccuracy > 0 ? ` • CAT Terbaik ${stats.bestCatAccuracy}%` : '';
      ui.twkSetupHistory.textContent = `Riwayat: ${stats.totalSessions} sesi selesai • Akurasi ${acc}% (${stats.totalCorrect}/${stats.totalAnswered})${bestCatPart} • ${stats.missedCaseIds.length} soal salah`;
      ui.twkSetupHistory.classList.remove('hidden');
    } else {
      ui.twkSetupHistory.classList.add('hidden');
    }

    const pausedCat = state.cat.session && !state.cat.session.finished ? state.cat.session : null;
    if (pausedCat) {
      const modeLabel = pausedCat.mode === 'mistake_drill' ? 'Mistake Drill' : 'Simulasi CAT';
      ui.twkResumeCatTitle.textContent = `${modeLabel} Tertunda`;
      ui.twkResumeCatSub.textContent = `Soal ${pausedCat.index + 1} / ${pausedCat.questions.length} • Skor ${pausedCat.score}`;
      ui.twkResumeCatWrap.classList.remove('hidden');
    } else {
      ui.twkResumeCatWrap.classList.add('hidden');
    }

    const activePool = getTwkCasesByZone(state.activeZone.id);
    ui.twkScopeActiveName.textContent = state.activeZone.title;
    ui.twkScopeActiveCount.textContent = `${activePool.length} kasus`;
    ui.btnTwkStartSpatial.disabled = activePool.length === 0;

    ui.twkScopeAllCount.textContent = `Semua Bab (${TWK_CASES.length} kasus)`;
    ui.catCountBtns.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.catCount) === state.cat.count);
    });
    ui.btnCatTimerToggle.classList.toggle('active', state.cat.useTimer);
    ui.btnCatTimerToggle.setAttribute('aria-pressed', String(state.cat.useTimer));
    ui.btnCatTimerToggle.textContent = state.cat.useTimer ? 'Timer CAT: 1 mnt/soal' : 'Santai Tanpa Timer';
    ui.btnCatStart.disabled = TWK_CASES.length === 0;

    const missedCount = stats.missedCaseIds.length;
    ui.twkMissedBadge.textContent = `${missedCount} Kasus`;
    ui.twkMissedBadge.classList.toggle('has-missed', missedCount > 0);
    if (missedCount === 0) {
      ui.btnDrillStart.disabled = true;
      ui.btnDrillStart.className = 'patrol-btn-secondary twk-card-cta';
      ui.btnDrillStart.textContent = 'Belum ada soal salah — pertahankan!';
    } else {
      ui.btnDrillStart.disabled = false;
      ui.btnDrillStart.className = 'patrol-btn-primary twk-card-cta';
      ui.btnDrillStart.textContent = `Ulangi ${missedCount} Soal Salah`;
    }
  }

  function openSetupModal(fromModeSwitch = false) {
    actions.stopAutoWalk({ restoreControls: false });
    if (state.openedLocus || state.openedTwkSheet) sheetManager.closeSheet();
    closeConfirm(false);
    state.twk.openedFromModeSwitch = fromModeSwitch;
    controls.enabled = false;
    podiumLabels.clearFocusUI();
    renderSetupModal();
    ui.twkSetupModal.classList.add('is-open');
    ui.twkSetupModal.setAttribute('aria-hidden', 'false');
  }

  function closeSetupModal(restoreControls = true) {
    ui.twkSetupModal.classList.remove('is-open');
    ui.twkSetupModal.setAttribute('aria-hidden', 'true');
    if (restoreControls) controls.enabled = true;
  }

  function cancelSetupModal() {
    closeSetupModal(true);
    if (state.twk.openedFromModeSwitch && state.activeMode !== 'twk') {
      hud.syncModeButtonsUI();
    }
  }

  function startSession({ scope = 'activeZone' } = {}) {
    const pool = getTwkCasesByZone(state.activeZone.id);
    if (pool.length === 0) {
      showToast('Belum ada soal yang tersedia untuk zona ini.', true);
      return;
    }

    const pickedCases = shuffleArray(pool);

    state.cat.session = null;
    actions.stopCatTimer();

    state.activeMode = 'twk';
    hud.syncModeButtonsUI();

    state.twk.cardCollapsed = false;
    state.twk.pendingLocus = null;
    state.twk.session = {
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

    closeSetupModal(true);
    actions.syncRoomModeVisuals(false);
    hud.updateProgressHUD();
    syncTwkCard();
    soundFX.playInspect();
  }

  function bindEvents() {
    ui.btnTwkToggle.addEventListener('click', () => {
      state.twk.cardCollapsed = !state.twk.cardCollapsed;
      syncTwkCard();
    });

    ui.btnTwkHint.addEventListener('click', () => {
      const sess = state.twk.session;
      if (!sess || sess.finished || sess.questionResolved) return;
      sess.hintUsedCurrent = true;
      soundFX.playInspect();
      syncTwkCard();
    });

    ui.btnTwkNextInline.addEventListener('click', advanceQuestion);
    ui.btnTwkConfig.addEventListener('click', () => openSetupModal(false));

    ui.btnTwkCancel.addEventListener('click', () => closeConfirm(true));
    ui.btnTwkConfirm.addEventListener('click', () => {
      const picked = state.twk.pendingLocus;
      if (!picked) {
        closeConfirm(true);
        return;
      }
      closeConfirm(false);
      evaluatePick(picked);
    });

    ui.btnTwkStartSpatial.addEventListener('click', () => {
      startSession({ scope: 'activeZone' });
    });

    ui.catCountBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.catCount);
        if (val === 15 || val === 30) {
          state.cat.count = val;
          renderSetupModal();
        }
      });
    });

    ui.btnCatTimerToggle.addEventListener('click', () => {
      state.cat.useTimer = !state.cat.useTimer;
      renderSetupModal();
    });

    ui.btnCatStart.addEventListener('click', () => {
      actions.startCatSimulation({
        mode: 'cat_all',
        count: state.cat.count,
        useTimer: state.cat.useTimer
      });
    });

    ui.btnDrillStart.addEventListener('click', () => {
      if (ui.btnDrillStart.disabled) return;
      actions.startCatSimulation({ mode: 'mistake_drill', useTimer: false });
    });

    ui.btnResumeCat.addEventListener('click', actions.resumePausedCatSession);

    ui.btnTwkSetupCancel.addEventListener('click', cancelSetupModal);
    ui.btnCloseTwkSetup.addEventListener('click', cancelSetupModal);
    ui.twkSetupModal.addEventListener('click', (e) => {
      if (e.target === ui.twkSetupModal) cancelSetupModal();
    });

    ui.btnTwkZoneStay.addEventListener('click', () => closeZoneConfirm(true));
    ui.btnTwkZoneMove.addEventListener('click', () => {
      const nextId = state.twk.pendingZoneMove;
      closeZoneConfirm(true);
      if (!nextId) return;
      soundFX.playPortal();
      actions.loadZone(nextId);
      startSession({ scope: 'activeZone' });
      showToast(`Soal Kasus TWK disesuaikan ke ${state.activeZone.title}.`);
    });
  }

  return {
    syncTwkCard,
    openConfirm,
    closeConfirm,
    openZoneConfirm,
    closeZoneConfirm,
    openSetupModal,
    closeSetupModal,
    cancelSetupModal,
    startSession,
    bindEvents
  };
}
