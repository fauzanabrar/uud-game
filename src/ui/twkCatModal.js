import { ZONES } from '../data/zones/index.js';
import { soundFX } from '../engine/audio.js';
import { getTwkStats, recordTwkAnswer, recordTwkSessionComplete } from '../engine/storage.js';
import { buildCatSession } from '../engine/twkCat.js';
import { createMetricsGrid } from '../utils/dom.js';
import { formatDurationClock } from '../utils/math.js';

/**
 * Mengelola modal Simulasi CAT Lintas Zona (pilihan ganda A-E) & Latih Soal Salah (Mistake Drill),
 * termasuk timer mundur, konfirmasi keluar sesi, dan tombol teleportasi ke podium 3D.
 */
export function createTwkCatModal({
  ui,
  state,
  controls,
  hud,
  podiumLabels,
  sheetManager,
  showToast,
  actions
}) {
  function stopTimer() {
    if (state.cat.timerId !== null) {
      clearInterval(state.cat.timerId);
      state.cat.timerId = null;
    }
  }

  function pauseSession() {
    stopTimer();
    const sess = state.cat.session;
    if (sess && sess.segmentStartedAt) {
      sess.elapsedAccumulatedMs += Math.max(0, Date.now() - sess.segmentStartedAt);
      sess.segmentStartedAt = null;
    }
  }

  function syncTimerUI() {
    const sess = state.cat.session;
    if (!sess || !sess.useTimer || sess.finished) {
      ui.catTimerPill.classList.add('hidden');
      ui.catTimerPill.classList.remove('is-warning');
      return;
    }
    ui.catTimerPill.textContent = formatDurationClock(sess.remainingSeconds);
    ui.catTimerPill.classList.toggle('is-warning', sess.remainingSeconds < 60);
    ui.catTimerPill.classList.remove('hidden');
  }

  function startTimer() {
    stopTimer();
    const sess = state.cat.session;
    if (!sess || sess.finished) return;
    if (!sess.segmentStartedAt) {
      sess.segmentStartedAt = Date.now();
    }
    syncTimerUI();
    if (!sess.useTimer) return;

    state.cat.lastTickMs = Date.now();
    state.cat.timerId = setInterval(() => {
      const active = state.cat.session;
      if (
        !active ||
        active !== sess ||
        active.finished ||
        state.cat.exitConfirmOpen ||
        !ui.catModal.classList.contains('is-open')
      ) {
        state.cat.lastTickMs = Date.now();
        return;
      }

      const now = Date.now();
      const deltaSec = Math.floor((now - state.cat.lastTickMs) / 1000);
      if (deltaSec <= 0) return;

      state.cat.lastTickMs += deltaSec * 1000;
      active.remainingSeconds = Math.max(0, active.remainingSeconds - deltaSec);
      syncTimerUI();

      if (active.remainingSeconds <= 0) {
        active.timedOut = true;
        openSummary();
      }
    }, 250);
  }

  function hideExitConfirm() {
    state.cat.exitConfirmOpen = false;
    ui.catExitConfirm.classList.add('hidden');
    if (state.cat.session && !state.cat.session.finished && !state.cat.session.segmentStartedAt) {
      state.cat.session.segmentStartedAt = Date.now();
    }
    state.cat.lastTickMs = Date.now();
  }

  function showExitConfirm() {
    const sess = state.cat.session;
    if (!sess || sess.finished) {
      closeModal(true, true);
      return;
    }
    if (sess.segmentStartedAt) {
      sess.elapsedAccumulatedMs += Math.max(0, Date.now() - sess.segmentStartedAt);
      sess.segmentStartedAt = null;
    }
    state.cat.exitConfirmOpen = true;
    ui.catExitConfirm.classList.remove('hidden');
  }

  function openModal() {
    actions.stopAutoWalk({ restoreControls: false });
    if (state.openedLocus || state.openedTwkSheet) sheetManager.closeSheet();
    actions.closeTwkConfirm(false);
    actions.closeTwkZoneConfirm(false);
    controls.enabled = false;
    podiumLabels.clearFocusUI();
    hideExitConfirm();
    ui.catModal.classList.add('is-open');
    ui.catModal.setAttribute('aria-hidden', 'false');
  }

  function closeModal(restoreControls = true, clearSession = false) {
    pauseSession();
    state.cat.exitConfirmOpen = false;
    ui.catExitConfirm.classList.add('hidden');
    ui.catModal.classList.remove('is-open');
    ui.catModal.setAttribute('aria-hidden', 'true');
    if (clearSession) {
      state.cat.session = null;
    }
    if (restoreControls) {
      controls.enabled = true;
    }
  }

  function renderExplanationAndFooter(question, pickedOption, isCorrect) {
    const sess = state.cat.session;
    ui.catFeedbackBox.classList.remove('hidden', 'is-correct', 'is-wrong');
    ui.catFeedbackBox.classList.add(isCorrect ? 'is-correct' : 'is-wrong');

    ui.catFeedbackStatus.textContent = isCorrect
      ? 'Jawaban Benar! +5 Poin'
      : `Kurang Tepat (Dipilih ${pickedOption?.letter || '-'}) • Kunci: ${question.citation}`;
    ui.catFeedbackCitation.textContent = question.citation;
    ui.catFeedbackTopic.textContent = question.topic;
    ui.catFeedbackExplanation.textContent = question.explanation;

    const btnVisit = document.createElement('button');
    btnVisit.type = 'button';
    btnVisit.className = 'patrol-btn-info';
    btnVisit.textContent = 'Kunjungi Lokasi di Istana';
    btnVisit.addEventListener('click', () => {
      actions.visitLocusInPalace(question.zoneId, question.targetLocusId);
    });

    const btnNext = document.createElement('button');
    btnNext.type = 'button';
    btnNext.className = 'patrol-btn-primary';
    btnNext.textContent = sess.index + 1 >= sess.questions.length ? 'Lihat Hasil' : 'Soal Berikutnya';
    btnNext.addEventListener('click', advanceQuestion);

    ui.catFooter.replaceChildren(btnVisit, btnNext);
    ui.catFooter.classList.remove('hidden');
  }

  function handleOptionSelect(optIdx) {
    const sess = state.cat.session;
    if (!sess || sess.finished || sess.currentAnswered) return;

    const question = sess.questions[sess.index];
    const pickedOption = question.options[optIdx];
    if (!pickedOption) return;

    const isCorrect = Boolean(pickedOption.isCorrect);
    sess.currentAnswered = true;
    sess.pickedIndex = optIdx;
    sess.answeredCount += 1;

    if (isCorrect) {
      sess.correctCount += 1;
      sess.score += 5;
      soundFX.playCorrect();
    } else {
      sess.wrongEntries.push({ question, pickedOption });
      soundFX.playWrong();
    }

    recordTwkAnswer(question.id, isCorrect);
    hud.syncBackupReminderUI();

    const buttons = ui.catOptionsList.querySelectorAll('.cat-option-btn');
    buttons.forEach((btn, idx) => {
      const opt = question.options[idx];
      btn.disabled = true;
      btn.classList.remove('is-correct', 'is-wrong', 'is-dimmed');
      if (opt.isCorrect) {
        btn.classList.add('is-correct');
      } else if (idx === optIdx) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dimmed');
      }
    });

    ui.catScoreChip.textContent = `Skor: ${sess.score}`;
    const total = sess.questions.length;
    ui.catProgressFill.style.width = `${total ? Math.round(((sess.index + 1) / total) * 100) : 0}%`;

    renderExplanationAndFooter(question, pickedOption, isCorrect);

    requestAnimationFrame(() => {
      ui.catFeedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  function renderQuestion() {
    const sess = state.cat.session;
    if (!sess || sess.finished) return;

    const total = sess.questions.length;
    const question = sess.questions[sess.index];

    ui.catModeBadge.textContent = sess.mode === 'mistake_drill' ? 'Mistake Drill' : 'Simulasi CAT';
    ui.catProgressChip.textContent = `Soal ${sess.index + 1} / ${total}`;
    ui.catScoreChip.textContent = `Skor: ${sess.score}`;
    const doneCount = sess.index + (sess.currentAnswered ? 1 : 0);
    ui.catProgressFill.style.width = `${total ? Math.round((doneCount / total) * 100) : 0}%`;
    syncTimerUI();

    ui.catSummaryView.classList.add('hidden');
    ui.catQuestionView.classList.remove('hidden');

    ui.catScenarioText.textContent = question.scenario;
    ui.catOptionsList.replaceChildren();

    question.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-option-btn';

      const letterEl = document.createElement('span');
      letterEl.className = 'cat-opt-letter';
      letterEl.textContent = opt.letter;

      const contentEl = document.createElement('div');
      contentEl.className = 'cat-opt-content';

      const codeEl = document.createElement('span');
      codeEl.className = 'cat-opt-code';
      codeEl.textContent = opt.code;

      const titleEl = document.createElement('span');
      titleEl.className = 'cat-opt-title';
      titleEl.textContent = opt.title;

      contentEl.append(codeEl, titleEl);
      btn.append(letterEl, contentEl);

      if (sess.currentAnswered) {
        btn.disabled = true;
        if (opt.isCorrect) {
          btn.classList.add('is-correct');
        } else if (idx === sess.pickedIndex) {
          btn.classList.add('is-wrong');
        } else {
          btn.classList.add('is-dimmed');
        }
      } else {
        btn.addEventListener('click', () => handleOptionSelect(idx));
      }

      ui.catOptionsList.appendChild(btn);
    });

    if (sess.currentAnswered) {
      const pickedOpt = question.options[sess.pickedIndex];
      renderExplanationAndFooter(question, pickedOpt, Boolean(pickedOpt?.isCorrect));
    } else {
      ui.catFeedbackBox.classList.add('hidden');
      ui.catFooter.replaceChildren();
      ui.catFooter.classList.add('hidden');
      ui.catBody.scrollTop = 0;
    }
  }

  function advanceQuestion() {
    const sess = state.cat.session;
    if (!sess || sess.finished) return;
    if (sess.index + 1 >= sess.questions.length) {
      openSummary();
      return;
    }
    sess.index += 1;
    sess.currentAnswered = false;
    sess.pickedIndex = -1;
    renderQuestion();
  }

  function openSummary() {
    const sess = state.cat.session;
    if (!sess) return;

    pauseSession();
    sess.finished = true;
    state.cat.exitConfirmOpen = false;
    ui.catExitConfirm.classList.add('hidden');

    const total = sess.questions.length;
    const maxScore = total * 5;
    const score = sess.correctCount * 5;
    const accuracy = total ? Math.round((sess.correctCount / total) * 100) : 0;
    const elapsedSeconds = Math.max(0, Math.round(sess.elapsedAccumulatedMs / 1000));
    const unansweredCount = Math.max(0, total - sess.answeredCount);

    if (!sess.sessionRecorded) {
      sess.sessionRecorded = true;
      recordTwkSessionComplete(sess.mode === 'cat_all' ? accuracy : null);
    }
    soundFX.playZoneClear();

    ui.catModeBadge.textContent = sess.mode === 'mistake_drill' ? 'Ringkasan Drill' : 'Ringkasan CAT';
    ui.catProgressChip.textContent = `${sess.correctCount} / ${total} Benar`;
    ui.catScoreChip.textContent = `Skor: ${score} / ${maxScore}`;
    ui.catProgressFill.style.width = '100%';
    syncTimerUI();

    ui.catQuestionView.classList.add('hidden');
    ui.catSummaryView.classList.remove('hidden');

    const nodes = [];

    const banner = document.createElement('div');
    const isPerfect = sess.wrongEntries.length === 0 && unansweredCount === 0;
    banner.className = `cat-summary-banner${sess.timedOut ? ' is-timeout' : isPerfect ? ' is-perfect' : ''}`;

    const bTitle = document.createElement('div');
    bTitle.className = 'cat-summary-banner-title';
    if (sess.timedOut) {
      bTitle.textContent = 'Waktu Habis! Sesi Simulasi CAT Selesai';
    } else if (isPerfect) {
      bTitle.textContent = sess.mode === 'mistake_drill'
        ? 'Mantap! Seluruh Soal Salah Berhasil Diperbaiki'
        : 'Sempurna! Seluruh Soal Terjawab Benar';
    } else {
      bTitle.textContent = sess.mode === 'mistake_drill'
        ? 'Sesi Mistake Drill Selesai'
        : 'Simulasi CAT Lintas Zona Selesai';
    }

    const bSub = document.createElement('div');
    bSub.className = 'cat-summary-banner-sub';
    if (sess.timedOut && unansweredCount > 0) {
      bSub.textContent = `${unansweredCount} soal belum sempat terjawab sebelum batas waktu berakhir.`;
    } else if (sess.wrongEntries.length > 0) {
      bSub.textContent = `${sess.wrongEntries.length} soal tercatat sebagai soal salah untuk dilatih ulang atau ditinjau di istana 3D.`;
    } else {
      bSub.textContent = 'Penguasaan materi UUD NRI 1945 lintas bab sangat baik.';
    }
    banner.append(bTitle, bSub);
    nodes.push(banner);

    nodes.push(createMetricsGrid([
      { val: `${score} / ${maxScore}`, lbl: 'Total Skor' },
      { val: `${accuracy}%`, lbl: 'Akurasi' },
      { val: formatDurationClock(elapsedSeconds), lbl: 'Durasi' }
    ]));

    if (sess.wrongEntries.length > 0) {
      const listTitle = document.createElement('div');
      listTitle.className = 'twk-box-title';
      listTitle.textContent = `Soal yang Dijawab Salah (${sess.wrongEntries.length})`;
      nodes.push(listTitle);

      const list = document.createElement('div');
      list.className = 'twk-missed-list';
      sess.wrongEntries.forEach(({ question, pickedOption }) => {
        const item = document.createElement('div');
        item.className = 'twk-missed-item';

        const info = document.createElement('div');
        info.className = 'twk-missed-item-info';

        const title = document.createElement('div');
        title.className = 'twk-missed-item-title';
        title.textContent = `${question.citation} • ${question.topic}`;

        const sub = document.createElement('div');
        sub.className = 'twk-missed-item-sub';
        sub.textContent = `Pilihanmu (${pickedOption?.letter || '-'}): ${pickedOption?.code || '-'} — ${question.scenario}`;

        info.append(title, sub);

        const visitBtn = document.createElement('button');
        visitBtn.type = 'button';
        visitBtn.className = 'twk-study-btn';
        visitBtn.textContent = 'Kunjungi Lokus';
        visitBtn.addEventListener('click', () => {
          actions.visitLocusInPalace(question.zoneId, question.targetLocusId);
        });

        item.append(info, visitBtn);
        list.appendChild(item);
      });
      nodes.push(list);
    }

    ui.catSummaryView.replaceChildren(...nodes);
    ui.catBody.scrollTop = 0;

    const footerBtns = [];
    if (sess.wrongEntries.length > 0) {
      const btnRetryWrong = document.createElement('button');
      btnRetryWrong.type = 'button';
      btnRetryWrong.className = 'patrol-btn-secondary';
      btnRetryWrong.textContent = 'Ulangi Soal Salah';
      btnRetryWrong.addEventListener('click', () => {
        startSimulation({ mode: 'mistake_drill', useTimer: false });
      });
      footerBtns.push(btnRetryWrong);
    }

    const btnBackToPalace = document.createElement('button');
    btnBackToPalace.type = 'button';
    btnBackToPalace.className = 'patrol-btn-primary';
    btnBackToPalace.textContent = 'Kembali ke Istana';
    btnBackToPalace.addEventListener('click', () => {
      closeModal(true, true);
      hud.syncModeButtonsUI();
      hud.updateProgressHUD();
    });
    footerBtns.push(btnBackToPalace);

    ui.catFooter.replaceChildren(...footerBtns);
    ui.catFooter.classList.remove('hidden');
  }

  function startSimulation({
    mode = 'cat_all',
    count = state.cat.count,
    useTimer = state.cat.useTimer
  } = {}) {
    const missedCaseIds = getTwkStats().missedCaseIds;
    const built = buildCatSession({
      mode,
      count,
      allZones: ZONES,
      missedCaseIds
    });

    if (built.questions.length === 0) {
      showToast('Belum ada soal yang tersedia untuk mode ini.', true);
      return;
    }

    if (state.activeMode === 'twk' || state.twk.session) {
      state.twk.session = null;
      state.activeMode = 'explore';
      hud.syncModeButtonsUI();
      actions.syncTwkCard();
      actions.syncRoomModeVisuals(false);
      hud.updateProgressHUD();
    }

    const timerActive = built.mode === 'cat_all' && Boolean(useTimer);
    const totalSeconds = built.questions.length * 60;

    state.cat.session = {
      mode: built.mode,
      questions: built.questions,
      index: 0,
      score: 0,
      correctCount: 0,
      answeredCount: 0,
      currentAnswered: false,
      pickedIndex: -1,
      wrongEntries: [],
      useTimer: timerActive,
      totalSeconds,
      remainingSeconds: totalSeconds,
      elapsedAccumulatedMs: 0,
      segmentStartedAt: Date.now(),
      timedOut: false,
      finished: false,
      sessionRecorded: false
    };

    actions.closeTwkSetupModal(false);
    openModal();
    renderQuestion();
    startTimer();
    soundFX.playInspect();
  }

  function resumePausedSession() {
    const sess = state.cat.session;
    if (!sess || sess.finished) return;
    actions.closeTwkSetupModal(false);
    openModal();
    renderQuestion();
    startTimer();
    soundFX.playInspect();
  }

  function bindEvents() {
    ui.btnCatClose.addEventListener('click', showExitConfirm);
    ui.btnCatExitStay.addEventListener('click', hideExitConfirm);
    ui.btnCatExitLeave.addEventListener('click', () => {
      closeModal(true, true);
      hud.syncModeButtonsUI();
      hud.updateProgressHUD();
    });
  }

  return {
    stopTimer,
    closeModal,
    showExitConfirm,
    hideExitConfirm,
    startSimulation,
    resumePausedSession,
    bindEvents
  };
}
