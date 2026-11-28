export class Sound {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  _ctx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  _note(freq, at, dur, type = 'sine', vol = 0.05) {
    const ctx = this._ctx();
    if (!ctx) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  play(kind) {
    if (!this.enabled) return;
    try {
      switch (kind) {
        case 'move':
          this._note(300, 0, 0.07, 'triangle', 0.035);
          break;
        case 'capture':
          this._note(150, 0, 0.09, 'square', 0.028);
          this._note(220, 0.01, 0.06, 'triangle', 0.025);
          break;
        case 'check':
          this._note(740, 0, 0.08, 'triangle', 0.04);
          this._note(990, 0.08, 0.11, 'triangle', 0.035);
          break;
        case 'success':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._note(f, i * 0.09, 0.22, 'sine', 0.045));
          break;
        case 'error':
          this._note(170, 0, 0.13, 'sawtooth', 0.03);
          this._note(120, 0.09, 0.18, 'sawtooth', 0.028);
          break;
        case 'fall':
          this._note(160, 0, 0.25, 'sine', 0.04);
          this._note(110, 0.14, 0.4, 'sine', 0.035);
          break;
        case 'click':
          this._note(520, 0, 0.035, 'sine', 0.02);
          break;
        default:
          break;
      }
    } catch {
      /* el audio no es crítico */
    }
  }
}
