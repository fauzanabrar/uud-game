import { soundFX, speechFX } from '../engine/audio.js';
import { buildExploreCloze, getLocusVerses } from '../engine/cloze.js';
import { getLocusRecord, getLocusStatus, getSrsIntervalDays, markExplored } from '../engine/storage.js';
import { createTtsSvgIcon } from '../utils/dom.js';
import { formatTtsRate } from '../utils/math.js';

/**
 * Mengelola panel Eksplorasi di `#bottom-sheet`:
 * - Tab Makna Visual, Ringkasan & Teks (multi-ayat + cloze preview + TTS), dan Poin TWK
 * - Tombol "Tandai Sudah Dipelajari"
 */
export function createExploreSheet({ ui, state, hud, sheetManager, showToast, syncRoomModeVisuals }) {
  function resetTtsState() {
    state.tts.locusId = null;
    state.tts.mode = null;
    state.tts.activeSegmentIndex = -1;
    state.tts.targetVerseIndex = -1;
    state.tts.segmentOffset = 0;
    state.tts.speaking = false;
  }

  function syncExploreTtsDom({ scrollActiveVerse = false } = {}) {
    const activeForCurrentLocus = Boolean(
      state.tts.speaking && state.openedLocus && state.tts.locusId === state.openedLocus.id
    );

    const playBtn = ui.tabText.querySelector('.tts-play-btn');
    if (playBtn) {
      playBtn.classList.toggle('is-speaking', activeForCurrentLocus);
      playBtn.setAttribute('aria-pressed', String(activeForCurrentLocus));
      const idleLabel = state.exploreClozeMode === 'full' ? 'Bacakan Pasal' : 'Bacakan Teks Utuh';
      const textSpan = document.createElement('span');
      textSpan.textContent = activeForCurrentLocus ? 'Hentikan' : idleLabel;
      playBtn.replaceChildren(
        createTtsSvgIcon(activeForCurrentLocus ? 'stop' : 'speaker', 15),
        textSpan
      );
    }

    const rateBtn = ui.tabText.querySelector('.tts-rate-btn');
    if (rateBtn) {
      const rateText = formatTtsRate(speechFX.getRate());
      rateBtn.textContent = rateText;
      rateBtn.setAttribute('aria-label', `Kecepatan baca ${rateText}`);
    }

    const verseBlocks = ui.tabText.querySelectorAll('.verse-block[data-verse-index]');
    verseBlocks.forEach((block) => {
      const vIdx = Number(block.dataset.verseIndex);
      const isThisVerseActive = activeForCurrentLocus && (
        (state.tts.mode === 'single' && state.tts.targetVerseIndex === vIdx) ||
        (state.tts.mode === 'full' && state.tts.activeSegmentIndex === vIdx)
      );
      const wasActive = block.classList.contains('is-tts-active');
      block.classList.toggle('is-tts-active', isThisVerseActive);

      const vBtn = block.querySelector('.verse-speak-btn');
      if (vBtn) {
        const isSingleActive = activeForCurrentLocus && state.tts.mode === 'single' && state.tts.targetVerseIndex === vIdx;
        const highlightBtn = isSingleActive || isThisVerseActive;
        vBtn.classList.toggle('is-speaking', highlightBtn);
        vBtn.setAttribute('aria-pressed', String(isSingleActive));
        vBtn.replaceChildren(createTtsSvgIcon(isSingleActive ? 'stop' : 'speaker', 13));
      }

      if (scrollActiveVerse && isThisVerseActive && !wasActive && state.tts.mode === 'full') {
        block.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  function startExploreTts(locus, segments, {
    mode = 'full',
    targetVerseIndex = -1,
    segmentOffset = 0
  } = {}) {
    if (!speechFX.isSupported() || !locus) return;

    if (soundFX.isMuted()) {
      soundFX.setMuted(false);
      hud.syncAudioButtonUI();
    }

    state.tts.locusId = locus.id;
    state.tts.mode = mode;
    state.tts.targetVerseIndex = targetVerseIndex;
    state.tts.segmentOffset = segmentOffset;
    state.tts.activeSegmentIndex = mode === 'single' ? targetVerseIndex : segmentOffset;
    state.tts.speaking = true;

    speechFX.speak(segments, {
      onStart: () => {
        syncExploreTtsDom();
      },
      onSegmentChange: (segIdx) => {
        if (state.tts.locusId !== locus.id) return;
        state.tts.activeSegmentIndex = mode === 'single' ? targetVerseIndex : segmentOffset + segIdx;
        syncExploreTtsDom({ scrollActiveVerse: true });
      },
      onEnd: () => {
        resetTtsState();
        syncExploreTtsDom();
      },
      onError: () => {
        resetTtsState();
        syncExploreTtsDom();
        showToast('Gagal memutar pembacaan suara di browser ini.', true);
      }
    });
  }

  function appendExploreClozeTokens(container, rawText) {
    const { tokens } = buildExploreCloze(rawText, state.exploreClozeMode);
    tokens.forEach((tok) => {
      if (!tok.hidden) {
        container.appendChild(document.createTextNode(tok.raw));
        return;
      }

      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'cloze-reveal-chip';
      chip.textContent = tok.hint;
      chip.dataset.revealed = '0';
      chip.addEventListener('click', () => {
        const revealed = chip.dataset.revealed === '1';
        chip.dataset.revealed = revealed ? '0' : '1';
        chip.classList.toggle('is-revealed', !revealed);
        chip.textContent = revealed ? tok.hint : tok.raw;
      });
      container.appendChild(chip);
    });
  }

  function buildVerseBlockElement(locus, verse, verseIdx) {
    const block = document.createElement('div');
    block.className = 'verse-block';
    block.dataset.verseIndex = String(verseIdx);

    const head = document.createElement('div');
    head.className = 'verse-block-head';

    const blockLabel = document.createElement('div');
    blockLabel.className = 'verse-block-label';
    blockLabel.textContent = verse.label;
    head.appendChild(blockLabel);

    if (speechFX.isSupported()) {
      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'verse-speak-btn';
      speakBtn.title = `Bacakan ${verse.label}`;
      speakBtn.setAttribute('aria-label', `Bacakan ${verse.label}`);
      speakBtn.setAttribute('aria-pressed', 'false');
      speakBtn.appendChild(createTtsSvgIcon('speaker', 13));
      speakBtn.addEventListener('click', () => {
        if (!state.openedLocus || state.openedLocus.id !== locus.id) return;
        const isThisPlaying = (
          speechFX.isSpeaking() &&
          state.tts.locusId === locus.id &&
          state.tts.mode === 'single' &&
          state.tts.targetVerseIndex === verseIdx
        );
        if (isThisPlaying) {
          speechFX.stop();
          return;
        }
        startExploreTts(locus, [verse.text], {
          mode: 'single',
          targetVerseIndex: verseIdx
        });
      });
      head.appendChild(speakBtn);
    }

    const blockText = document.createElement('div');
    appendExploreClozeTokens(blockText, verse.text);

    block.append(head, blockText);
    return block;
  }

  function renderExploreTextTab(locus) {
    const nodes = [];
    const summaryP = document.createElement('p');
    summaryP.textContent = locus.summary;
    nodes.push(summaryP);

    const verses = getLocusVerses(locus);
    if (verses.length > 1) {
      if (state.exploreVerseIndex >= verses.length) state.exploreVerseIndex = 0;

      const verseTabs = document.createElement('div');
      verseTabs.className = 'verse-tabs';

      verses.forEach((v, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `verse-tab-btn${state.exploreVerseIndex === idx ? ' active' : ''}`;
        btn.textContent = v.label;
        btn.addEventListener('click', () => {
          if (state.exploreVerseIndex === idx) return;
          speechFX.stop();
          state.exploreVerseIndex = idx;
          renderExploreTextTab(locus);
        });
        verseTabs.appendChild(btn);
      });

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = `verse-tab-btn${state.exploreVerseIndex === -1 ? ' active' : ''}`;
      allBtn.textContent = 'Semua';
      allBtn.addEventListener('click', () => {
        if (state.exploreVerseIndex === -1) return;
        speechFX.stop();
        state.exploreVerseIndex = -1;
        renderExploreTextTab(locus);
      });
      verseTabs.appendChild(allBtn);

      nodes.push(verseTabs);
    } else {
      state.exploreVerseIndex = 0;
    }

    if (speechFX.isSupported()) {
      const ttsBar = document.createElement('div');
      ttsBar.className = 'tts-bar';
      ttsBar.setAttribute('role', 'group');
      ttsBar.setAttribute('aria-label', 'Pembacaan Suara Pasal');

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'tts-play-btn';
      playBtn.addEventListener('click', () => {
        if (!state.openedLocus || state.openedLocus.id !== locus.id) return;
        const isPlayingCurrent = speechFX.isSpeaking() && state.tts.locusId === locus.id;
        if (isPlayingCurrent) {
          speechFX.stop();
          return;
        }

        if (verses.length > 1 && state.exploreVerseIndex !== -1) {
          state.exploreVerseIndex = -1;
          renderExploreTextTab(locus);
        }

        const segmentTexts = verses.map((v) => v.text);
        startExploreTts(locus, segmentTexts, {
          mode: 'full',
          targetVerseIndex: -1,
          segmentOffset: 0
        });
      });

      const rateBtn = document.createElement('button');
      rateBtn.type = 'button';
      rateBtn.className = 'tts-rate-btn';
      rateBtn.title = 'Ubah kecepatan baca';
      rateBtn.addEventListener('click', () => {
        const nextRate = speechFX.cycleRate();
        const rateLabel = formatTtsRate(nextRate);
        rateBtn.textContent = rateLabel;
        rateBtn.setAttribute('aria-label', `Kecepatan baca ${rateLabel}`);

        if (speechFX.isSpeaking() && state.tts.locusId === locus.id) {
          if (state.tts.mode === 'single' && state.tts.targetVerseIndex >= 0 && verses[state.tts.targetVerseIndex]) {
            startExploreTts(locus, [verses[state.tts.targetVerseIndex].text], {
              mode: 'single',
              targetVerseIndex: state.tts.targetVerseIndex
            });
          } else {
            const offset = Math.max(0, Math.min(verses.length - 1, state.tts.activeSegmentIndex));
            startExploreTts(locus, verses.slice(offset).map((v) => v.text), {
              mode: 'full',
              targetVerseIndex: -1,
              segmentOffset: offset
            });
          }
        }
      });

      ttsBar.append(playBtn, rateBtn);
      nodes.push(ttsBar);
    }

    const toolbar = document.createElement('div');
    toolbar.className = 'cloze-toolbar';

    const label = document.createElement('span');
    label.className = 'cloze-toolbar-label';
    label.textContent = 'Latihan:';
    toolbar.appendChild(label);

    const modes = [
      { id: 'full', label: 'Utuh' },
      { id: 'level1', label: '25%' },
      { id: 'level2', label: '50%' },
      { id: 'level3', label: 'Huruf Awal' }
    ];

    modes.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cloze-mode-btn${state.exploreClozeMode === m.id ? ' active' : ''}`;
      btn.textContent = m.label;
      btn.addEventListener('click', () => {
        state.exploreClozeMode = m.id;
        renderExploreTextTab(locus);
      });
      toolbar.appendChild(btn);
    });
    nodes.push(toolbar);

    const box = document.createElement('div');
    box.className = 'verbatim-box';

    if (verses.length > 1 && state.exploreVerseIndex === -1) {
      verses.forEach((v, idx) => {
        box.appendChild(buildVerseBlockElement(locus, v, idx));
      });
    } else {
      const currentIdx = Math.max(0, state.exploreVerseIndex);
      const current = verses[currentIdx];
      if (current) {
        if (verses.length > 1) {
          box.appendChild(buildVerseBlockElement(locus, current, currentIdx));
        } else {
          appendExploreClozeTokens(box, current.text);
        }
      }
    }

    nodes.push(box);
    ui.tabText.replaceChildren(...nodes);
    syncExploreTtsDom();
  }

  function buildExploreVisualAndTwk(locus) {
    const chip = document.createElement('div');
    chip.className = 'keyword-chip';
    const strong = document.createElement('strong');
    strong.textContent = 'Kata Kunci: ';
    chip.append(strong, document.createTextNode(locus.keyword));

    const visualP = document.createElement('p');
    visualP.textContent = locus.visualMeaning;
    ui.tabVisual.replaceChildren(chip, visualP);

    const rec = getLocusRecord(locus.id);
    const status = getLocusStatus(locus.id);
    const twkP = document.createElement('p');
    twkP.textContent = locus.twkTip;

    const srsInfo = document.createElement('div');
    srsInfo.className = 'verbatim-box';
    const statusLabel = status === 'new' ? 'Belum dipelajari' : status === 'due' ? 'Perlu Patroli ulang' : 'Terjadwal';
    const intervalText = rec.level > 0 ? ` • Interval ${getSrsIntervalDays(rec.level)} hari` : '';
    srsInfo.textContent = `Status SRS: ${statusLabel} (Level ${rec.level}/5 • Streak ${rec.streak}${intervalText})`;

    ui.tabTwk.replaceChildren(twkP, srsInfo);
  }

  function renderLocus(locus) {
    const extraTag = locus.isAbolished
      ? ' • ⊘ Dihapus'
      : locus.isAmendmentBranch
        ? ' • ★ Sisipan'
        : '';
    ui.sheetBadge.textContent = `${locus.code} • Urutan #${locus.order}${extraTag}`;
    ui.sheetTitle.textContent = locus.title;

    state.exploreVerseIndex = 0;
    buildExploreVisualAndTwk(locus);
    renderExploreTextTab(locus);

    const status = getLocusStatus(locus.id);
    const isLearned = status !== 'new';
    ui.btnMarkDone.textContent = status === 'due'
      ? 'Perlu Patroli • Tetap Terdaftar ✓'
      : isLearned
        ? 'Sudah Dipelajari ✓'
        : 'Tandai Sudah Dipelajari';
    ui.btnMarkDone.classList.toggle('is-done', isLearned);
    ui.sheetBody.scrollTop = 0;
  }

  function bindEvents() {
    ui.btnMarkDone.addEventListener('click', () => {
      if (!state.openedLocus) return;
      markExplored(state.openedLocus.id);
      hud.syncBackupReminderUI();
      soundFX.playCorrect();
      syncRoomModeVisuals(false);
      hud.updateProgressHUD();
      sheetManager.closeSheet();
    });
  }

  return { renderLocus, bindEvents };
}
