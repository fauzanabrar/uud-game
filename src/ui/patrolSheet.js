import { ALL_LOCI } from '../data/zones/index.js';
import { soundFX } from '../engine/audio.js';
import { buildIdentificationQuiz, buildPatrolCloze } from '../engine/cloze.js';
import { getLocusRecord, getSrsIntervalDays, recordPatrolResult } from '../engine/storage.js';
import { getPatrolSolvedSet } from '../state/appState.js';

/**
 * Mengelola Kuis Mode Patroli 2 Langkah:
 * - Langkah 1: Identifikasi kode & kata kunci dari benda 3D dalam kabut
 * - Langkah 2: Cloze interaktif (bank kata) & pembaruan jadwal SRS
 */
export function createPatrolSheet({ ui, state, hud, sheetManager, showToast, syncRoomModeVisuals }) {
  function setPatrolFeedback(message = '', isSuccess = false, variant = '') {
    if (!message) {
      ui.patrolFeedback.textContent = '';
      ui.patrolFeedback.classList.add('hidden');
      ui.patrolFeedback.classList.remove('is-success', 'is-hint');
      return;
    }
    ui.patrolFeedback.textContent = message;
    ui.patrolFeedback.classList.toggle('is-success', isSuccess);
    ui.patrolFeedback.classList.toggle('is-hint', variant === 'hint');
    ui.patrolFeedback.classList.remove('hidden');
  }

  function startQuiz(locus) {
    let hadMistake = false;

    const showStep1 = () => {
      ui.sheetBadge.textContent = `Patroli Aktif • Objek #${locus.order}`;
      ui.sheetTitle.textContent = 'Identifikasi Benda 3D';
      ui.patrolStepLabel.textContent = 'Langkah 1 dari 2 • Identifikasi Pasal / Alinea';
      setPatrolFeedback('');

      const quiz = buildIdentificationQuiz(locus, ALL_LOCI, state.activeZone.loci);
      const prompt = document.createElement('p');
      prompt.className = 'patrol-prompt';
      prompt.textContent = 'Pasal atau alinea manakah yang diwakili objek 3D ini?';

      const list = document.createElement('div');
      list.className = 'quiz-options';

      quiz.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option-btn';

        const codeEl = document.createElement('span');
        codeEl.className = 'quiz-opt-code';
        codeEl.textContent = opt.code;

        const keyEl = document.createElement('span');
        keyEl.className = 'quiz-opt-key';
        keyEl.textContent = opt.keyword;

        btn.append(codeEl, keyEl);
        btn.addEventListener('click', () => {
          if (opt.isCorrect) {
            soundFX.playCorrect();
            showStep2();
          } else {
            hadMistake = true;
            soundFX.playWrong();
            btn.classList.add('is-wrong');
            btn.disabled = true;
            setPatrolFeedback('Kurang tepat. Amati bentuk benda 3D lalu pilih pasangan kode dan kata kunci yang benar.');
          }
        });

        list.appendChild(btn);
      });

      ui.patrolBody.replaceChildren(prompt, list);
      ui.patrolBody.scrollTop = 0;
      ui.patrolFooter.replaceChildren();
    };

    const showStep2 = () => {
      const rec = getLocusRecord(locus.id);
      const cloze = buildPatrolCloze(locus, ALL_LOCI, rec.level);

      ui.sheetBadge.textContent = `Patroli • Level ${rec.level}`;
      ui.sheetTitle.textContent = `${locus.code} — ${locus.title}`;

      const stepParts = ['Langkah 2 dari 2'];
      if (cloze.verseLabel) stepParts.push(cloze.verseLabel);
      stepParts.push(cloze.useInitialHint ? 'Petunjuk Huruf Awal' : `${cloze.blanks.length} Rumpang`);
      ui.patrolStepLabel.textContent = stepParts.join(' • ');
      setPatrolFeedback('');

      const selections = new Array(cloze.blanks.length).fill(null);
      let activeSlot = 0;
      let verifiedDone = false;
      let visualHintShown = false;

      const box = document.createElement('div');
      box.className = 'verbatim-box patrol-verbatim-box';

      const blankButtons = [];
      cloze.tokens.forEach((tok) => {
        if (!tok.isBlank) {
          box.appendChild(document.createTextNode(tok.raw));
          return;
        }
        const bIdx = tok.blankIndex;
        const blankBtn = document.createElement('button');
        blankBtn.type = 'button';
        blankBtn.className = 'patrol-blank';
        blankBtn.textContent = tok.placeholder;
        blankBtn.addEventListener('click', () => {
          if (verifiedDone) return;
          if (selections[bIdx]) {
            selections[bIdx] = null;
            activeSlot = bIdx;
            visualHintShown = false;
            btnVisualHint.classList.remove('is-active');
            soundFX.playInspect();
            setPatrolFeedback('');
            syncClozeUI();
          } else {
            activeSlot = bIdx;
            syncClozeUI();
          }
        });
        blankButtons[bIdx] = blankBtn;
        box.appendChild(blankBtn);
      });

      const bankLabel = document.createElement('div');
      bankLabel.className = 'patrol-bank-label';
      bankLabel.textContent = 'Pilih Kata Pengisi:';

      const bankWrap = document.createElement('div');
      bankWrap.className = 'word-bank';
      const bankButtons = new Map();

      cloze.wordBank.forEach((item) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'bank-chip';
        chip.textContent = item.word;
        chip.addEventListener('click', () => {
          if (verifiedDone) return;
          const targetIdx = selections[activeSlot] === null ? activeSlot : selections.findIndex((s) => s === null);
          if (targetIdx === -1) return;

          selections[targetIdx] = item;
          visualHintShown = false;
          btnVisualHint.classList.remove('is-active');
          soundFX.playInspect();
          setPatrolFeedback('');

          const nextEmpty = selections.findIndex((s) => s === null);
          activeSlot = nextEmpty !== -1 ? nextEmpty : targetIdx;
          syncClozeUI();
        });
        bankButtons.set(item.bankId, chip);
        bankWrap.appendChild(chip);
      });

      const btnVisualHint = document.createElement('button');
      btnVisualHint.type = 'button';
      btnVisualHint.className = 'patrol-btn-secondary';
      btnVisualHint.textContent = 'Petunjuk Visual';
      btnVisualHint.addEventListener('click', () => {
        if (verifiedDone) return;
        visualHintShown = !visualHintShown;
        btnVisualHint.classList.toggle('is-active', visualHintShown);
        soundFX.playInspect();
        if (visualHintShown) {
          setPatrolFeedback(`Petunjuk Visual: ${locus.visualMeaning}`, false, 'hint');
        } else {
          setPatrolFeedback('');
        }
      });

      const btnCheck = document.createElement('button');
      btnCheck.type = 'button';
      btnCheck.className = 'patrol-btn-primary';
      btnCheck.textContent = 'Periksa Jawaban';
      btnCheck.addEventListener('click', () => {
        if (verifiedDone) {
          sheetManager.closeSheet();
          return;
        }

        let hasError = false;
        cloze.blanks.forEach((blank, idx) => {
          const picked = selections[idx];
          const ok = picked && picked.word.toLowerCase() === blank.answer.toLowerCase();
          blankButtons[idx].classList.remove('is-wrong', 'is-correct');
          if (ok) {
            blankButtons[idx].classList.add('is-correct');
          } else {
            blankButtons[idx].classList.add('is-wrong');
            hasError = true;
          }
        });

        if (hasError) {
          hadMistake = true;
          visualHintShown = false;
          btnVisualHint.classList.remove('is-active');
          soundFX.playWrong();
          setPatrolFeedback('Ada isian yang belum tepat (berwarna merah). Ketuk kotak merah untuk mengganti dengan kata lain.');
          return;
        }

        verifiedDone = true;
        const updatedRec = recordPatrolResult(locus.id, !hadMistake);
        hud.syncBackupReminderUI();
        const solvedSet = getPatrolSolvedSet(state.activeZone.id);
        solvedSet.add(locus.id);

        syncRoomModeVisuals(false);
        hud.updateProgressHUD();

        const allCleared = solvedSet.size >= state.activeZone.loci.length;
        if (allCleared) {
          soundFX.playZoneClear();
          showToast(`Kabut terangkat! Seluruh objek di ${state.activeZone.title} lolos patroli.`);
        } else {
          soundFX.playCorrect();
        }

        const days = getSrsIntervalDays(updatedRec.level);
        const srsMsg = !hadMistake
          ? `Tepat! Level SRS naik ke ${updatedRec.level}/5 (review berikutnya +${days} hari).`
          : `Lolos patroli! Karena sempat keliru, level SRS disesuaikan ke ${updatedRec.level}/5 untuk pengulangan lebih cepat.`;
        setPatrolFeedback(srsMsg, true);

        btnVisualHint.classList.add('hidden');
        btnCheck.textContent = allCleared ? 'Kabut Bersih! Tutup' : 'Lanjut Patroli';
        btnCheck.disabled = false;
      });

      function syncClozeUI() {
        const usedIds = new Set(selections.filter(Boolean).map((s) => s.bankId));
        cloze.blanks.forEach((blank, idx) => {
          const btn = blankButtons[idx];
          const picked = selections[idx];
          btn.classList.remove('is-wrong', 'is-correct');
          btn.classList.toggle('is-active', !verifiedDone && idx === activeSlot && !picked);
          btn.classList.toggle('is-filled', Boolean(picked));
          btn.textContent = picked ? picked.word : blank.placeholder;
        });

        bankButtons.forEach((chip, bankId) => {
          const used = usedIds.has(bankId);
          chip.classList.toggle('is-used', used);
          chip.disabled = used;
        });

        const allFilled = selections.every(Boolean);
        btnCheck.disabled = !allFilled;
      }

      syncClozeUI();
      ui.patrolBody.replaceChildren(box, bankLabel, bankWrap);
      ui.patrolBody.scrollTop = 0;
      ui.patrolFooter.replaceChildren(btnVisualHint, btnCheck);
    };

    showStep1();
  }

  return { startQuiz };
}
