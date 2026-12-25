// Everything you hear is synthesised here.
const SCALES = { Happy: [0, 2, 4, 7, 9], Dreamy: [0, 3, 5, 7, 10], Mystic: [0, 1, 4, 7, 8] };
const Snd = {
  c: null, scale: 'Happy', root: 57, bufs: {}, beat: false, bpm: 104, next: 0, step: 0,
  unlock() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback' && !(window.Hand && Hand.on)) navigator.audioSession.type = 'playback'; } catch {}      // iPhone: play even in silent mode
    if (!this.c) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A();
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; this.out = c.createGain(); this.out.gain.value = .85; this.out.connect(comp); comp.connect(c.destination);
      const n = c.sampleRate * 2.2 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      this.rev = c.createConvolver(); this.rev.buffer = ir; const w = c.createGain(); w.gain.value = .22; this.rev.connect(w); w.connect(this.out);
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.c.state !== 'running') this.c.resume().catch(() => {});
  },
  get live() { return !!this.virtual || this.c && this.c.state === 'running' && !document.hidden; },
  get now() { return this.virtual ? this.virtual() : this.live ? this.c.currentTime : performance.now() / 1000; },
  midi(deg) { const s = SCALES[this.scale]; return this.root + 12 * Math.floor(deg / 5) + s[((deg % 5) + 5) % 5]; },
  hz(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  // plucked string (Karplus-Strong), made once per note
  string(m) {
    if (this.bufs[m]) return this.bufs[m]; const sr = this.c.sampleRate, f = this.hz(m), N = sr / f, L = Math.floor(N), n = sr * 2.4 | 0, b = this.c.createBuffer(1, n, sr), o = b.getChannelData(0), z = new Float32Array(L); let p = 0, lp = 0;
    for (let i = 0; i < L; i++) { lp += (Math.random() * 2 - 1 - lp) * .55; z[i] = lp; } const fr = N - L, g = Math.pow(.001, 1 / (f * (1.2 + 260 / f)));
    for (let i = 0; i < n; i++) { const a = z[p], q = z[(p + 1) % L]; o[i] = a * Math.min(1, (n - i) / 2000); z[p] = (a * (.5 + fr * .0) + q * .5) * g; p = (p + 1) % L; }
    return this.bufs[m] = b;
  },
  gain(v, t, a, d, wet = .5) { const g = this.c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(this.out); if (wet) { const w = this.c.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.rev); } return g; },
  osc(f, t, d, v, type, a = .004, wet = .5, to) { const o = this.c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d * .6); o.connect(this.gain(v, t, a, d, wet)); o.start(t); o.stop(t + a + d + .05); return o; },
  note(deg, v, inst, t, len) { this.play(this.midi(deg), v, inst, t, len); },
  play(m, v = .5, inst = 'Guitar', t, len = .5) {
    if (!this.live) return; t = Math.max(t || 0, this.now); const f = this.hz(m);
    if (inst === 'Guitar') { const s = this.c.createBufferSource(), g = this.c.createGain(), w = this.c.createGain(); s.buffer = this.string(m); g.gain.value = v * 1.5; w.gain.value = .5; s.connect(g); g.connect(this.out); g.connect(w); w.connect(this.rev); s.start(t); }
    else if (inst === 'Flute') { const o = this.osc(f * 2, t, len + .25, v * .34, 'triangle', .05, .8), l = this.c.createOscillator(), lg = this.c.createGain(); l.frequency.value = 5.4; lg.gain.value = f * .012; l.connect(lg); lg.connect(o.frequency); l.start(t + .12); l.stop(t + len + .4); this.hiss(t, .09, v * .06, 3200, .8); }
    else if (inst === 'Choir') {       // a small voice singing "aah": buzz, vibrato and three mouth resonances
      const c = this.c, g = this.gain(v * .62, t, .07, len + .35, .7), mix = c.createGain(), vib = c.createOscillator(), vg = c.createGain(); if (!this.wave) { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) im[i] = 1 / Math.pow(i, 1.25); this.wave = c.createPeriodicWave(re, im); }
      vib.frequency.value = 5.3 + Math.random() * .6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .011, t + .3); vib.connect(vg);
      for (const r of [.997, 1.004]) { const o = c.createOscillator(); o.setPeriodicWave(this.wave); o.frequency.setValueAtTime(f * r * .97, t); o.frequency.exponentialRampToValueAtTime(f * r, t + .07); vg.connect(o.frequency); o.connect(mix); o.start(t); o.stop(t + len + .5); }
      const hi = clamp((m - 60) / 20, 0, 1); for (const [fr, q, a] of [[720 + hi * 180, 6, 1], [1180 + hi * 160, 8, .55], [2900, 9, .22]]) { const b = c.createBiquadFilter(), k = c.createGain(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; k.gain.value = a; mix.connect(b); b.connect(k); k.connect(g); }
      const lo = c.createBiquadFilter(), lk = c.createGain(); lo.type = 'lowpass'; lo.frequency.value = f * 1.6; lk.gain.value = .3; mix.connect(lo); lo.connect(lk); lk.connect(g); vib.start(t); vib.stop(t + len + .5);
    }
    else if (inst === 'Synth') { const g = this.gain(v * .3, t, .008, Math.max(.28, len * .9), .5), q = this.c.createBiquadFilter(); q.type = 'lowpass'; q.Q.value = 3; q.frequency.setValueAtTime(4200, t); q.frequency.exponentialRampToValueAtTime(700, t + .3); q.connect(g); for (const r of [.5, .994, 1.006]) { const o = this.c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * r * 2; o.connect(q); o.start(t); o.stop(t + len + .4); } }
    else if (inst === 'Bells') { for (const [r, a, d] of [[2, .3, 1.6], [5.4, .11, .8], [8.9, .05, .4]]) this.osc(f * r, t, d, v * a, 'sine', .002, .8); }
    else { for (const [r, a, d] of [[1, .32, .9], [2, .2, .6], [3.01, .1, .35], [6.2, .05, .12]]) this.osc(f * r * 2, t, d, v * a, 'triangle', .001, .6); }     // Santoor
  },
  hiss(t, d, v, f, q = 1) { const s = this.c.createBufferSource(), b = this.c.createBiquadFilter(); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(this.gain(v, t, .004, d, .3)); s.start(t, Math.random() * .5); s.stop(t + d + .1); },
  cling(deg, v) { if (!this.live) return; const t = this.now, f = this.hz(this.midi(deg)) * 4; this.osc(f, t, .5, v, 'sine', .001, 1); this.osc(f * 2.76, t, .22, v * .5, 'sine', .001, 1); },
  whoosh() { if (!this.live) return; const t = this.now; for (let i = 0; i < 5; i++) this.hiss(t + i * .09, .5, .16, 700 + i * 700, 1.4); this.osc(70, t, .7, .5, 'sine', .01, .2, 36); },
  dhol(k, t) { if (k === 'D' || k === 'G') this.osc(112, t, .34, .55, 'sine', .002, .1, 62); if (k === 'D' || k === 'N') { this.osc(this.hz(this.root + 24), t, .22, .13, 'sine', .001, .3); this.hiss(t, .03, .14, 3600, 1); } if (k === 't') this.hiss(t, .035, .1, 2300, 2); },
  kick(t, v = .7) { this.osc(150, t, .2, v, 'sine', .001, .05, 44); },
  // k = half-beat index inside a song
  groove(kind, k, bar, t) { const h = k % (bar * 2);
    if (kind === 'dhol') this.dhol('DGNtNtDN'[k % 8], t);
    else if (kind === 'edm') { if (k % 2 === 0) this.kick(t, .62); else this.hiss(t, .05, .12, 8000, .7); if (k % 4 === 2) this.hiss(t, .11, .2, 1700, .8); }
    else if (kind === 'waltz') { if (h === 0) this.kick(t, .4); else if (h % 2 === 0) this.hiss(t, .05, .07, 4200, .8); }
    else if (kind === 'pop') { if (h === 0 || h === 4) this.kick(t, .45); if (h === 2 || h === 6) this.hiss(t, .1, .11, 2000, .8); if (k % 2) this.hiss(t, .03, .04, 8000, .8); }
    else if (kind === 'soft') { if (h === 0) this.kick(t, .3); if (k % 2) this.hiss(t, .04, .03, 6000, .8); } },
  chord(c, t, v = .2) { const r = 36 + c.r; [r, r + 7, r + 12 + (c.min ? 3 : 4), r + 19].forEach((m, i) => this.play(m < 40 ? m + 12 : m, i ? v * .7 : v * 1.3, 'Guitar', t + i * .018)); },
  pad(ms, t, d, v) { for (const m of ms) { const o = this.c.createOscillator(), g = this.c.createGain(), q = this.c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = this.hz(m) * (1 + (Math.random() - .5) * .004); q.type = 'lowpass'; q.frequency.value = 520; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.linearRampToValueAtTime(.0001, t + d * 1.15); o.connect(q); q.connect(g); g.connect(this.out); g.connect(this.rev); o.start(t); o.stop(t + d * 1.2); } },
  // called every frame: keeps the drum going
  tick() { if (!this.beat || !this.live) { this.next = 0; return; } const sd = 30 / this.bpm; if (!this.next || this.next < this.now - .2) { this.next = this.now + .06; this.step = 0; } while (this.next < this.now + .16) { this.dhol('DGNtNtDN'[this.step % 8], this.next); if (this.onStep) this.onStep(this.step, this.next); this.step++; this.next += sd; } }
};
