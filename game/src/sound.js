// Synthesised WebAudio sounds: no audio files, no network.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur, type = 'sine', vol = 0.15, slide = 0, delay = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  noise(dur, vol = 0.1, freq = 800, delay = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  }
  cast() { this.noise(0.25, 0.08, 1200); this.tone(300, 0.18, 'sine', 0.05, -140); }
  splash() { this.noise(0.3, 0.16, 900); }
  bite() { this.tone(880, 0.09, 'sine', 0.14); this.tone(1180, 0.12, 'sine', 0.12, 0, 0.08); }
  hookPerfect() { this.tone(660, 0.1, 'triangle', 0.16); this.tone(990, 0.16, 'triangle', 0.16, 0, 0.07); }
  reel() { this.tone(1400 + Math.random() * 300, 0.03, 'square', 0.03); }
  snap() { this.noise(0.15, 0.2, 2500); this.tone(180, 0.3, 'sawtooth', 0.08, -100); }
  coin() { this.tone(1320, 0.08, 'square', 0.07); this.tone(1760, 0.14, 'square', 0.06, 0, 0.06); }
  catchFanfare(rarity) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.14, 0, i * 0.09));
    if (rarity >= 4) [1319, 1568].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.14, 0, 0.36 + i * 0.1));
    this.coin();
  }
  quest() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.12, 0, i * 0.08)); }
  click() { this.tone(700, 0.05, 'square', 0.05); }
  travel() { this.noise(0.4, 0.08, 600); this.tone(440, 0.2, 'sine', 0.06, 120); }
}
