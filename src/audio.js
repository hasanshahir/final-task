class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.humNode = null;
    this.humGain = null;
    this.unlocked = false;
  }

  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.unlocked = true;
    this.startAmbientHum();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.humGain && this.ctx) {
      this.humGain.gain.setTargetAtTime(muted ? 0 : 0.025, this.ctx.currentTime, 0.08);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  startAmbientHum() {
    if (!this.ctx || this.humNode) return;
    try {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.value = 65.4; // C2 warm arcade hum
      osc2.type = 'sine';
      osc2.frequency.value = 130.8; // C3

      filter.type = 'lowpass';
      filter.frequency.value = 220;

      gain.gain.value = this.muted ? 0 : 0.025;

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc2.start();
      this.humNode = osc;
      this.humGain = gain;
    } catch {
      // ignore audio init error
    }
  }

  tone(freq, duration = 0.09, type = 'square', volume = 0.08, slideTo = null) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {
      // ignore
    }
  }

  playBlip(combo = 1) {
    const base = 440 * Math.pow(1.06, Math.min(combo, 12));
    this.tone(base, 0.08, 'square', 0.07, base * 1.25);
  }

  playGood(combo = 1) {
    const base = 523.25 * Math.pow(1.05, Math.min(combo, 10));
    this.tone(base, 0.08, 'triangle', 0.1);
    setTimeout(() => this.tone(base * 1.25, 0.11, 'square', 0.07), 55);
  }

  playBad() {
    this.tone(210, 0.14, 'sawtooth', 0.09, 110);
    setTimeout(() => this.tone(130, 0.16, 'sawtooth', 0.08, 85), 80);
  }

  playJump() {
    this.tone(280, 0.12, 'square', 0.07, 560);
  }

  playEmote() {
    this.tone(587, 0.07, 'triangle', 0.08);
    setTimeout(() => this.tone(784, 0.07, 'triangle', 0.08), 70);
    setTimeout(() => this.tone(1046, 0.12, 'triangle', 0.08), 140);
  }

  playInteract() {
    this.tone(440, 0.06, 'square', 0.07);
    setTimeout(() => this.tone(660, 0.1, 'square', 0.07), 55);
  }

  playWin() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      setTimeout(() => this.tone(n, 0.14, 'square', 0.08), i * 90);
    });
  }

  playLose() {
    const notes = [392, 349, 311, 261];
    notes.forEach((n, i) => {
      setTimeout(() => this.tone(n, 0.16, 'sawtooth', 0.07), i * 110);
    });
  }
}

export const audio = new ArcadeAudio();
