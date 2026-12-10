const AUDIO_PREF_KEY = 'uud_palace_audio_muted_v1';
const TTS_RATE_KEY = 'uud_palace_tts_rate_v1';
const TTS_RATES = [0.85, 1.0, 1.15];
const TTS_CHUNK_MAX_CHARS = 210;
const TTS_CHUNK_MIN_BREAK = 90;

class MnemonicAudio {
  constructor(onMute = null) {
    this.ctx = null;
    this.muted = this._loadMutedPref();
    this._onMute = onMute;
  }

  _loadMutedPref() {
    try {
      return localStorage.getItem(AUDIO_PREF_KEY) === '1';
    } catch {
      return false;
    }
  }

  _saveMutedPref() {
    try {
      localStorage.setItem(AUDIO_PREF_KEY, this.muted ? '1' : '0');
    } catch {
      // Abaikan jika penyimpanan dibatasi browser
    }
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    if (this.muted) return;
    this._ensureContext();
  }

  isMuted() {
    return this.muted;
  }

  setMuted(value) {
    this.muted = Boolean(value);
    this._saveMutedPref();
    if (this.muted) {
      this._onMute?.();
    } else {
      this._ensureContext();
    }
    return this.muted;
  }

  toggleMuted() {
    return this.setMuted(!this.muted);
  }

  _tone(freqStart, freqEnd, duration, { type = 'sine', gain = 0.12, delay = 0 } = {}) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playInspect() {
    this._tone(520, 740, 0.08, { type: 'sine', gain: 0.1 });
  }

  playCorrect() {
    this._tone(523.25, 523.25, 0.12, { type: 'sine', gain: 0.11, delay: 0 });
    this._tone(659.25, 659.25, 0.14, { type: 'sine', gain: 0.11, delay: 0.075 });
    this._tone(783.99, 783.99, 0.2, { type: 'triangle', gain: 0.1, delay: 0.15 });
  }

  playWrong() {
    this._tone(220, 175, 0.13, { type: 'triangle', gain: 0.11, delay: 0 });
    this._tone(175, 140, 0.16, { type: 'triangle', gain: 0.1, delay: 0.1 });
  }

  playPortal() {
    this._tone(330, 660, 0.28, { type: 'sine', gain: 0.11, delay: 0 });
    this._tone(495, 742, 0.25, { type: 'triangle', gain: 0.07, delay: 0.05 });
  }

  playZoneClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this._tone(freq, freq, idx === notes.length - 1 ? 0.3 : 0.14, {
        type: idx === notes.length - 1 ? 'triangle' : 'sine',
        gain: 0.12,
        delay: idx * 0.085
      });
    });
  }
}

class SpeechNarration {
  constructor() {
    this.rate = this._loadRatePref();
    this._speaking = false;
    this._sessionId = 0;
    this._currentUtterance = null;
    this._activeCallbacks = null;
    this._cleanupWait = null;

    if (this.isSupported()) {
      try {
        window.speechSynthesis.getVoices?.();
      } catch {
        // Abaikan jika daftar suara belum siap
      }
    }
  }

  isSupported() {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.speechSynthesis) &&
      typeof window.speechSynthesis.speak === 'function' &&
      typeof window.speechSynthesis.cancel === 'function' &&
      typeof window.SpeechSynthesisUtterance === 'function'
    );
  }

  _loadRatePref() {
    try {
      const raw = localStorage.getItem(TTS_RATE_KEY);
      if (!raw) return 1.0;
      const parsed = Number(raw);
      const matched = TTS_RATES.find((r) => Math.abs(r - parsed) < 0.01);
      return matched ?? 1.0;
    } catch {
      return 1.0;
    }
  }

  _saveRatePref() {
    try {
      localStorage.setItem(TTS_RATE_KEY, String(this.rate));
    } catch {
      // Abaikan jika penyimpanan dibatasi browser
    }
  }

  getRate() {
    return this.rate;
  }

  cycleRate() {
    const idx = TTS_RATES.findIndex((r) => Math.abs(r - this.rate) < 0.01);
    const nextIdx = idx === -1 ? 0 : (idx + 1) % TTS_RATES.length;
    this.rate = TTS_RATES[nextIdx];
    this._saveRatePref();
    return this.rate;
  }

  isSpeaking() {
    return this._speaking;
  }

  _splitTextIntoChunks(rawText) {
    const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    if (clean.length <= TTS_CHUNK_MAX_CHARS) return [clean];

    const chunks = [];
    let rest = clean;

    while (rest.length > TTS_CHUNK_MAX_CHARS) {
      const windowText = rest.slice(0, TTS_CHUNK_MAX_CHARS + 1);
      let cutIdx = -1;

      for (const sep of ['. ', '! ', '? ', '; ']) {
        const pos = windowText.lastIndexOf(sep);
        if (pos >= TTS_CHUNK_MIN_BREAK && pos + 1 > cutIdx) {
          cutIdx = pos + 1;
        }
      }

      if (cutIdx === -1) {
        for (const sep of [', ', ': ']) {
          const pos = windowText.lastIndexOf(sep);
          if (pos >= TTS_CHUNK_MIN_BREAK && pos + 1 > cutIdx) {
            cutIdx = pos + 1;
          }
        }
      }

      if (cutIdx === -1) {
        const spacePos = windowText.lastIndexOf(' ');
        if (spacePos >= 40) {
          cutIdx = spacePos;
        }
      }

      if (cutIdx <= 0) {
        cutIdx = TTS_CHUNK_MAX_CHARS;
      }

      const part = rest.slice(0, cutIdx).trim();
      if (part) chunks.push(part);
      rest = rest.slice(cutIdx).trim();
    }

    if (rest) chunks.push(rest);
    return chunks;
  }

  _pickIndonesianVoice() {
    if (!this.isSupported()) return null;
    const voices = window.speechSynthesis.getVoices?.() || [];
    if (!voices.length) return null;

    const idVoices = voices.filter((v) => String(v.lang || '').toLowerCase().startsWith('id'));
    if (!idVoices.length) return null;

    return (
      idVoices.find((v) => v.lang.toLowerCase() === 'id-id' && v.localService) ||
      idVoices.find((v) => v.lang.toLowerCase() === 'id-id') ||
      idVoices[0]
    );
  }

  _whenVoicesReady(sessionId, done) {
    const synth = window.speechSynthesis;
    const currentVoices = synth.getVoices?.() || [];
    if (currentVoices.length > 0) {
      done();
      return;
    }

    let settled = false;
    let timer = null;

    const finish = () => {
      if (settled) return;
      settled = true;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', onVoicesChanged);
      }
      this._cleanupWait = null;
      if (sessionId === this._sessionId && this._speaking) {
        done();
      }
    };

    const onVoicesChanged = () => {
      const updated = synth.getVoices?.() || [];
      if (updated.length > 0) {
        finish();
      }
    };

    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', onVoicesChanged);
    }
    timer = setTimeout(finish, 380);
    this._cleanupWait = () => {
      settled = true;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', onVoicesChanged);
      }
    };
  }

  _clearPendingWait() {
    if (this._cleanupWait) {
      this._cleanupWait();
      this._cleanupWait = null;
    }
  }

  _finishSession(sessionId, { invokeEnd = true, invokeError = null } = {}) {
    if (sessionId !== this._sessionId) return;
    this._clearPendingWait();
    const callbacks = this._activeCallbacks;
    this._activeCallbacks = null;
    this._currentUtterance = null;
    this._speaking = false;

    if (invokeError) {
      callbacks?.onError?.(invokeError);
    } else if (invokeEnd) {
      callbacks?.onEnd?.();
    }
  }

  stop() {
    this._sessionId += 1;
    this._clearPendingWait();
    const wasSpeaking = this._speaking;
    const callbacks = this._activeCallbacks;
    this._activeCallbacks = null;
    this._currentUtterance = null;
    this._speaking = false;

    if (this.isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Abaikan jika browser membatasi cancel
      }
    }

    if (wasSpeaking) {
      callbacks?.onEnd?.();
    }
  }

  speak(segments, { onStart, onSegmentChange, onEnd, onError } = {}) {
    if (!this.isSupported()) {
      onError?.(new Error('Web Speech API tidak didukung di browser ini.'));
      return false;
    }

    const rawList = typeof segments === 'string'
      ? [segments]
      : Array.isArray(segments)
        ? segments
        : [];

    const chunks = [];
    rawList.forEach((segText, segIndex) => {
      const parts = this._splitTextIntoChunks(segText);
      parts.forEach((part) => {
        chunks.push({ segmentIndex: segIndex, text: part });
      });
    });

    if (chunks.length === 0) {
      this.stop();
      onEnd?.();
      return false;
    }

    const synth = window.speechSynthesis;
    const hadActiveSpeech = Boolean(this._speaking || synth.speaking || synth.pending);

    this._sessionId += 1;
    const sessionId = this._sessionId;
    this._clearPendingWait();
    this._currentUtterance = null;
    this._activeCallbacks = { onStart, onSegmentChange, onEnd, onError };
    this._speaking = true;

    if (hadActiveSpeech) {
      try {
        synth.cancel();
      } catch {
        // Abaikan jika cancel gagal
      }
    }

    onStart?.();

    let chunkIndex = 0;
    let lastNotifiedSeg = -1;
    let disableCustomVoice = false;

    const speakNext = () => {
      if (sessionId !== this._sessionId || !this._speaking) return;
      if (chunkIndex >= chunks.length) {
        this._finishSession(sessionId, { invokeEnd: true });
        return;
      }

      const item = chunks[chunkIndex];
      if (item.segmentIndex !== lastNotifiedSeg) {
        lastNotifiedSeg = item.segmentIndex;
        this._activeCallbacks?.onSegmentChange?.(item.segmentIndex);
        if (sessionId !== this._sessionId || !this._speaking) return;
      }

      const utter = new window.SpeechSynthesisUtterance(item.text);
      utter.lang = 'id-ID';
      utter.rate = this.rate;
      const voice = disableCustomVoice ? null : this._pickIndonesianVoice();
      if (voice) {
        utter.voice = voice;
      }

      this._currentUtterance = utter;

      utter.onend = () => {
        if (sessionId !== this._sessionId || !this._speaking) return;
        chunkIndex += 1;
        speakNext();
      };

      utter.onerror = (event) => {
        if (sessionId !== this._sessionId || !this._speaking) return;
        const code = event?.error;
        if (code === 'canceled' || code === 'interrupted') {
          this._finishSession(sessionId, { invokeEnd: true });
          return;
        }
        if (voice && !voice.localService && !disableCustomVoice && (code === 'network' || code === 'synthesis-failed')) {
          disableCustomVoice = true;
          speakNext();
          return;
        }
        this._finishSession(sessionId, { invokeError: event || new Error('Gagal memutar suara.') });
      };

      try {
        synth.speak(utter);
      } catch (err) {
        this._finishSession(sessionId, { invokeError: err });
      }
    };

    const startPlayback = () => {
      if (sessionId !== this._sessionId || !this._speaking) return;
      if (hadActiveSpeech) {
        const delayTimer = setTimeout(() => {
          this._cleanupWait = null;
          if (sessionId === this._sessionId && this._speaking) {
            speakNext();
          }
        }, 35);
        this._cleanupWait = () => clearTimeout(delayTimer);
      } else {
        speakNext();
      }
    };

    this._whenVoicesReady(sessionId, startPlayback);
    return true;
  }
}

export const speechFX = new SpeechNarration();
export const soundFX = new MnemonicAudio(() => speechFX.stop());
