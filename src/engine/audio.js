const AUDIO_PREF_KEY = 'uud_palace_audio_muted_v1';

class MnemonicAudio {
  constructor() {
    this.ctx = null;
    this.muted = this._loadMutedPref();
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
    if (!this.muted) this._ensureContext();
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

export const soundFX = new MnemonicAudio();
