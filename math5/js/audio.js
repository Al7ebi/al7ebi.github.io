// أصوات مولّدة بالكامل عبر Web Audio — Synthesized sounds, no audio files.

export const Sound = {
  muted: localStorage.getItem('abq.muted') === '1',
  volume: Number(localStorage.getItem('abq.volume') ?? 75),
  correctId: Number(localStorage.getItem('abq.sndC') ?? 0),
  wrongId: Number(localStorage.getItem('abq.sndW') ?? 0),
  ctx: null,

  save() {
    localStorage.setItem('abq.muted', this.muted ? '1' : '0');
    localStorage.setItem('abq.volume', String(this.volume));
    localStorage.setItem('abq.sndC', String(this.correctId));
    localStorage.setItem('abq.sndW', String(this.wrongId));
  },

  ac() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  gain(at = 0) {
    const c = this.ac();
    const g = c.createGain();
    g.gain.value = (this.volume / 100) * 0.6;
    g.connect(c.destination);
    return { c, g, t0: c.currentTime + at };
  },

  tone(freq, start, dur, type = 'sine', vol = 1) {
    const { c, g, t0 } = this.gain(start);
    const o = c.createOscillator();
    const e = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    e.gain.setValueAtTime(0.0001, t0);
    e.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    e.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(e).connect(g);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  },

  clap(start, vol = 0.8) {
    const { c, g, t0 } = this.gain(start);
    const len = 0.12;
    const buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const s = c.createBufferSource();
    s.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1400 + Math.random() * 600;
    const e = c.createGain();
    e.gain.value = vol;
    s.connect(f).connect(e).connect(g);
    s.start(t0);
  },

  applause(dur = 1.4) {
    for (let i = 0; i < dur * 28; i++) this.clap(Math.random() * dur, 0.4 + Math.random() * 0.5);
  },

  play(kind, id) {
    if (this.muted) return;
    try {
      if (kind === 'correct') {
        const v = id ?? this.correctId;
        if (v === 0) this.applause(1.3);
        else if (v === 1) { this.applause(1.1); [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.1, 0.3, 'triangle', 0.5)); }
        else if (v === 2) [392, 494, 587, 784].forEach((f, i) => this.tone(f, i * 0.09, 0.35, 'square', 0.18));
        else if (v === 3) [1319, 1760].forEach((f, i) => this.tone(f, i * 0.12, 0.8, 'sine', 0.5));
        else this.tone(880, 0, 0.35, 'sine', 0.6);
      } else if (kind === 'wrong') {
        const v = id ?? this.wrongId;
        if (v === 0) this.tone(330, 0, 0.35, 'sine', 0.45);
        else if (v === 1) { this.tone(220, 0, 0.25, 'triangle', 0.6); this.tone(165, 0.22, 0.35, 'triangle', 0.6); }
        else if (v === 2) this.tone(140, 0, 0.5, 'sawtooth', 0.25);
      } else if (kind === 'tick') this.tone(1200, 0, 0.06, 'square', 0.12);
      else if (kind === 'click') this.tone(660, 0, 0.07, 'triangle', 0.25);
      else if (kind === 'open') { this.tone(440, 0, 0.15, 'triangle', 0.3); this.tone(660, 0.08, 0.2, 'triangle', 0.3); }
      else if (kind === 'timeup') { this.tone(300, 0, 0.3, 'square', 0.2); this.tone(200, 0.25, 0.5, 'square', 0.2); }
      else if (kind === 'win') { this.applause(2.4); [523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.16, 0.4, 'triangle', 0.45)); }
    } catch { /* الصوت غير مدعوم */ }
  },
};
