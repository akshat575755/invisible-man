// Pictures the swords can become. Every one is drawn here, on a 2 x 2 board (-1..1), one canvas per moving layer.
// A layer's move(t) gives {x, y, r, px, py}: shift, turn, and the point it turns around. t = seconds since its moment began.
const PICS = (() => {
  const el = (c, x, y, rx, ry, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fill(); };
  const poly = (c, f, ...p) => { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fill(); };
  const path = (c, f, d) => { c.fillStyle = f; c.fill(new Path2D(d)); };
  const line = (c, s, w, d) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
  const limb = (c, s, w, ...p) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.stroke(); };
  const spring = (t, a, f, d) => a * Math.sin(t * f) * Math.exp(-t * d);
  return {
    Santa: { bg: ['#0f5a4a', '#04251f'], layers: [
      { draw(c) {
        path(c, '#f4f7fb', 'M-.62 .1C-.78 .5-.5 .98 0 .98S.78 .5 .62 .1C.5-.1-.5-.1-.62 .1Z');            // beard
        path(c, '#cfdcea', 'M-.5 .5C-.4 .85-.15 .97 0 .98C-.25 .8-.35 .6-.4 .36ZM.5 .5C.4 .85 .15 .97 0 .98C.25 .8 .35 .6 .4 .36Z');
        el(c, 0, -.03, .47, .37, '#f2b58c'); el(c, -.27, .1, .12, .1, '#ec7f6c'); el(c, .27, .1, .12, .1, '#ec7f6c');
        path(c, '#ffffff', 'M0 .13C-.1 .04-.32 .1-.46 .3C-.3 .42-.08 .4 0 .27C.08 .4 .3 .42 .46 .3C.32 .1 .1 .04 0 .13Z'); line(c, '#b9c9da', .025, 'M0 .16V.27');
        path(c, '#8e1f2c', 'M-.13 .39C-.06 .43 .06 .43 .13 .39C.1 .52-.1 .52-.13 .39Z');
        el(c, 0, .07, .1, .085, '#e4746a'); el(c, -.18, -.08, .055, .075, '#1b1013'); el(c, .18, -.08, .055, .075, '#1b1013'); el(c, -.165, -.105, .02, .025, '#fff'); el(c, .195, -.105, .02, .025, '#fff');
        line(c, '#fff', .055, 'M-.28-.21Q-.18-.27-.08-.21M.28-.21Q.18-.27 .08-.21'); } },
      { draw(c) { path(c, '#d3192b', 'M-.52-.34C-.5-.8-.1-1 .22-.93C.5-.88 .72-.7 .78-.38C.66-.6 .55-.66 .44-.66C.52-.56 .53-.44 .52-.34Z'); path(c, '#8f0d1d', 'M.44-.66C.3-.68 .16-.74 .06-.84C.3-.74 .52-.76 .78-.38C.66-.6 .55-.66 .44-.66Z'); path(c, '#ffffff', 'M-.6-.42Q0-.58 .6-.42Q.68-.3 .58-.22Q0-.38-.58-.22Q-.68-.3-.6-.42Z'); }, move: t => ({ r: spring(t, .08, 9, 1.4), px: 0, py: -.3 }) },
      { draw(c) { el(c, .8, -.3, .13, .13, '#fff'); el(c, .84, -.26, .07, .07, '#d5e2ee'); }, move: t => ({ r: spring(t, .55, 9, 1), px: .5, py: -.66 }) }],
      go() { Sfx.bells(); say3('Ho ho ho! Merry Christmas!', .55, .85); }, fx: 'snow' },

    Sixer: { bg: ['#1c7a3a', '#052813'], layers: [
      { draw(c) {
        poly(c, '#d9b878', [-.75, .84], [.75, .84], [.9, .98], [-.9, .98]); for (const x of [-.72, -.65, -.58]) limb(c, '#f2d9a0', .035, [x, .3], [x, .82]); limb(c, '#c98a35', .025, [-.74, .29], [-.56, .29]);
        limb(c, '#f3f6fa', .17, [-.05, .2], [-.26, .5], [-.3, .74]); limb(c, '#f3f6fa', .17, [.05, .2], [.26, .46], [.42, .74]); limb(c, '#b9c7d6', .05, [-.32, .5], [-.36, .74]); limb(c, '#b9c7d6', .05, [.33, .46], [.48, .72]);
        el(c, -.24, .83, .13, .055, '#22262e'); el(c, .5, .82, .13, .055, '#22262e');
        path(c, '#ff8a1f', 'M-.24-.34C-.1-.42 .12-.42 .22-.32L.16 .2C.05 .27-.1 .27-.18 .2Z'); path(c, '#c85a06', 'M-.24-.34L-.18 .2C-.14 .24-.1 .25-.06 .25L-.12-.38Z'); limb(c, '#fff', .03, [-.19, .15], [.17, .15]);
        el(c, .02, -.55, .15, .17, '#a9683f'); path(c, '#123a7a', 'M-.17-.52C-.2-.8 .22-.84 .22-.58L.34-.55L.32-.5L.06-.54L.02-.42L-.12-.42Z'); line(c, '#dfe8f2', .02, 'M.1-.5H.24M.1-.44H.23M.1-.39H.2M.24-.52L.2-.37'); } },
      { draw(c) { limb(c, '#ff8a1f', .13, [-.14, -.28], [.06, -.1]); limb(c, '#ff8a1f', .13, [.14, -.28], [.2, -.12]); limb(c, '#f3f6fa', .11, [.12, -.08], [.26, -.12]); limb(c, '#22262e', .05, [.2, -.1], [.38, -.24]); limb(c, '#f0c77f', .15, [.44, -.29], [.78, -.57]); limb(c, '#c08a3e', .035, [.49, -.26], [.83, -.53]); limb(c, '#d3192b', .1, [.56, -.38], [.62, -.43]); }, move: t => ({ r: t < .28 ? lerp(0, 1.55, t / .28) : t < .42 ? lerp(1.55, -.35, (t - .28) / .14) : lerp(-.35, 0, clamp((t - 1.6) / .9, 0, 1)), px: .02, py: -.2 }) },
      { draw(c) { el(c, .86, -.12, .075, .075, '#e02434'); line(c, '#fff', .018, 'M.82-.18Q.88-.12 .84-.06'); }, move: t => t < .36 ? { x: lerp(.5, -.05, t / .36), y: lerp(-.1, 0, t / .36) } : t < 2.3 ? { x: (t - .36) * .9, y: -(t - .36) * 2.6 } : { x: lerp(1.2, 0, clamp((t - 2.3) / .5, 0, 1)), y: lerp(-1.6, 0, clamp((t - 2.3) / .5, 0, 1)) } }],
      go() { Sfx.six(); setTimeout(() => say3('What a shot! That is a massive six!', 1.18, 1.05), 520); }, fx: 'six' },

    Superstar: { bg: ['#8d1f63', '#230722'], layers: [
      { draw(c) { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i & 1 ? .6 : 1; p.push([Math.cos(a) * r, Math.sin(a) * r + .05]); } poly(c, '#ffb81f', ...p); el(c, 0, .03, .5, .5, '#ffd968'); }, move: t => ({ r: t < 1.2 ? TAU / 5 * (1 - (1 - t / 1.2) ** 3) : 0, px: 0, py: .05 }) },
      { draw(c) {
        path(c, '#1a1b26', 'M-.72 1C-.68 .62-.42 .5-.2 .46L.2 .46C.42 .5 .68 .62 .72 1Z'); path(c, '#c21f3a', 'M-.2 .45L0 1L.2 .45Z'); path(c, '#393b52', 'M-.2 .44L-.34 .62L-.2 .68L-.06 1L0 1ZM.2 .44L.34 .62L.2 .68L.06 1L0 1Z');
        poly(c, '#b8794c', [-.13, .2], [.13, .2], [.14, .5], [0, .64], [-.14, .5]); path(c, '#d6965f', 'M-.29-.3C-.31 .1-.2 .34 0 .38C.2 .34 .31 .1 .29-.3C.2-.52-.2-.52-.29-.3Z'); el(c, -.3, -.03, .05, .08, '#c98853'); el(c, .3, -.03, .05, .08, '#c98853');
        path(c, '#17100f', 'M-.33-.1C-.42-.45-.34-.74-.05-.78C.2-.88 .46-.7 .36-.44C.37-.3 .35-.2 .32-.1L.27-.28C.2-.4 .05-.36-.08-.46C-.12-.38-.24-.36-.27-.28Z'); line(c, '#5a4038', .025, 'M-.2-.6C-.05-.72 .15-.72 .26-.6M-.22-.5C-.05-.62 .1-.62 .2-.52');
        path(c, '#0c0d14', 'M-.27-.12H-.03C-.02 .04-.08 .09-.15 .09S-.28 .02-.27-.12ZM.27-.12H.03C.02 .04 .08 .09 .15 .09S.28 .02 .27-.12Z'); line(c, '#f2c14a', .025, 'M-.32-.12H.32'); line(c, '#6b7bb0', .03, 'M-.21-.05L-.15 .02M.09-.05L.15 .02');
        line(c, '#b0703f', .03, 'M0 .02L-.03 .12H.03'); path(c, '#17100f', 'M0 .16C-.06 .13-.15 .15-.18 .22C-.1 .21-.05 .22 0 .2C.05 .22 .1 .21 .18 .22C.15 .15 .06 .13 0 .16Z'); line(c, '#8c3b34', .03, 'M-.08 .26Q0 .3 .1 .25'); }, move: t => ({ y: spring(t, -.04, 10, 1.6) }) }],
      go() { Sfx.fans(); setTimeout(() => say3('Ladies and gentlemen, the superstar is here!', 1.05, .9), 350); }, fx: 'flash' },

    Tiger: { bg: ['#1f6e53', '#06251d'], layers: [
      { draw(c) {
        el(c, -.58, -.6, .24, .24, '#f08a1c'); el(c, .58, -.6, .24, .24, '#f08a1c'); el(c, -.58, -.6, .13, .13, '#33160c'); el(c, .58, -.6, .13, .13, '#33160c');
        path(c, '#f59324', 'M0-.86C.5-.86 .86-.5 .84 0C.82 .5 .5 .9 0 .92C-.5 .9-.82 .5-.84 0C-.86-.5-.5-.86 0-.86Z');
        for (const s of [-1, 1]) { c.save(); c.scale(s, 1); path(c, '#fff3df', 'M.12-.12C.2-.42 .5-.42 .56-.2C.5-.05 .3 0 .14 .02Z'); path(c, '#fff3df', 'M.84 .1C.7 .1 .6 .3 .4 .3C.5 .6 .4 .8 .2 .88C.55 .82 .8 .5 .84 .1Z'); path(c, '#1d0d08', 'M.84-.2C.68-.2 .58-.14 .5-.06C.62-.06 .74-.06 .85-.04ZM.82 .22C.68 .16 .6 .18 .5 .24C.62 .28 .7 .34 .78 .38ZM.7 .56C.6 .46 .52 .46 .44 .48C.52 .56 .56 .62 .6 .7ZM.7-.52C.58-.46 .5-.42 .44-.34C.56-.36 .68-.36 .78-.36Z'); path(c, '#1d0d08', 'M.06-.86C.08-.7 .1-.6 .2-.5C.2-.64 .2-.74 .18-.84ZM.3-.8C.28-.68 .3-.6 .38-.52C.4-.62 .42-.7 .42-.75Z'); path(c, '#1d0d08', 'M.14-.1C.22-.28 .42-.28 .5-.14C.42 .02 .24 .02 .14-.1Z'); el(c, .32, -.13, .085, .085, '#ffe24a'); el(c, .32, -.13, .035, .07, '#120805'); c.restore(); }
        el(c, -.19, .4, .24, .2, '#fff3df'); el(c, .19, .4, .24, .2, '#fff3df'); path(c, '#f7b066', 'M-.12-.1H.12L.17 .24H-.17Z'); path(c, '#e0605a', 'M-.17 .18Q0 .1 .17 .18Q.12 .34 0 .38Q-.12 .34-.17 .18Z'); line(c, '#1d0d08', .035, 'M0 .37V.47Q-.14 .6-.28 .5M0 .47Q.14 .6 .28 .5'); for (const x of [-.3, -.22, .22, .3]) el(c, x, .39, .02, .02, '#5b2a14'); } },
      { draw(c) { path(c, '#7d1420', 'M-.2 .56Q0 .5 .2 .56Q.17 .84 0 .86Q-.17 .84-.2 .56Z'); el(c, 0, .77, .1, .06, '#f07a80'); poly(c, '#fff', [-.17, .56], [-.08, .545], [-.12, .67]); poly(c, '#fff', [.17, .56], [.08, .545], [.12, .67]); }, move: t => ({ y: t < 1.5 ? .06 * Math.sin(clamp(t / 1.5, 0, 1) * Math.PI) + .008 * Math.sin(t * 60) * (t < 1.3) : 0 }) }],
      go() { Sfx.roar(); }, fx: 'shake' },

    Peacock: { bg: ['#d9781c', '#7c2409'], layers: [
      ...[-3, -2, -1, 0, 1, 2, 3].map(k => ({ draw(c) { for (const [r, o] of [[.98, 0], [.7, .5]]) { if (o && k === 3) continue; const a = (k + o) * .42, x = Math.sin(a) * r, y = .42 - Math.cos(a) * r * 1.32; limb(c, '#0f7a4e', o ? .12 : .16, [0, .42], [x * .82, .42 + (y - .42) * .82]); c.save(); c.translate(x * .9, .42 + (y - .42) * .9); c.rotate(a); el(c, 0, 0, .155, .2, '#19a566'); el(c, 0, .01, .115, .145, '#f3c437'); el(c, 0, .025, .085, .1, '#12b5c9'); el(c, 0, .04, .05, .058, '#14207a'); c.restore(); } }, move: t => ({ r: k * (.12 * Math.exp(-t * .9) * Math.sin(t * 5) - .3 * Math.exp(-t * 3.2)), px: 0, py: .42 }) })),
      { draw(c) { limb(c, '#8a5a1c', .035, [-.07, .78], [-.09, .97], [-.17, .98]); limb(c, '#8a5a1c', .035, [.07, .78], [.09, .97], [.17, .98]); path(c, '#1237b8', 'M0-.36C.16-.36 .16-.2 .11-.1C.1 .1 .3 .3 .26 .55C.22 .8 .1 .84 0 .84S-.22 .8-.26 .55C-.3 .3-.1 .1-.11-.1C-.16-.2-.16-.36 0-.36Z'); path(c, '#2f7bf0', 'M0 .1C.1 .2 .16 .38 .14 .56C.1 .7-.1 .7-.14 .56C-.16 .38-.1 .2 0 .1Z'); for (const x of [-.09, 0, .09]) { limb(c, '#0b2f9e', .018, [x * .4, -.36], [x, -.5]); el(c, x, -.52, .03, .03, '#19d0d8'); } el(c, -.06, -.24, .045, .045, '#fff'); el(c, .06, -.24, .045, .045, '#fff'); el(c, -.06, -.24, .022, .022, '#000'); el(c, .06, -.24, .022, .022, '#000'); poly(c, '#ffc83a', [-.04, -.19], [.04, -.19], [0, -.09]); }, move: t => ({ y: spring(t, .03, 10, 1) }) }],
      go() { Sfx.tune([[4, 0], [7, .3], [9, .6], [11, 1], [9, 1.5], [7, 1.7], [9, 2]], 'Flute'); } },

    'Taj Mahal': { bg: ['#27357f', '#0a0e30'], layers: [
      { draw(c) { el(c, .55, -.68, .19, .19, '#ffe9ae'); }, move: t => ({ y: -.06 * Math.sin(clamp(t / 3, 0, 1) * Math.PI) }) },
      { draw(c) {
        const W = '#f6efe2', S1 = '#cdbfb0', D = '#5e4a6b';
        for (const x of [-.86, -.62, .62, .86]) { const k = Math.abs(x) > .7 ? 0 : .06; poly(c, W, [x - .045, .5], [x - .032, -.3 + k], [x + .032, -.3 + k], [x + .045, .5]); poly(c, S1, [x + .012, .5], [x + .01, -.3 + k], [x + .032, -.3 + k], [x + .045, .5]); for (const y of [-.28, 0, .24]) poly(c, S1, [x - .06, y + k], [x + .06, y + k], [x + .05, y + k + .035], [x - .05, y + k + .035]); el(c, x, -.33 + k, .055, .07, W); }
        poly(c, W, [-.5, .5], [-.5, .02], [-.42, -.06], [.42, -.06], [.5, .02], [.5, .5]); poly(c, S1, [.4, .5], [.4, -.06], [.42, -.06], [.5, .02], [.5, .5]);
        path(c, W, 'M-.18-.06V-.2C-.36-.36-.24-.62 0-.78C.24-.62 .36-.36 .18-.2V-.06Z'); path(c, S1, 'M.05-.06V-.2C.2-.36 .12-.6 0-.78C.24-.62 .36-.36 .18-.2V-.06Z'); limb(c, '#f2c14a', .025, [0, -.78], [0, -.93]); el(c, 0, -.88, .025, .025, '#f2c14a');
        for (const x of [-.33, .33]) { path(c, W, `M${x - .08}-.06V-.14C${x - .13}-.24 ${x - .04}-.32 ${x}-.36C${x + .04}-.32 ${x + .13}-.24 ${x + .08}-.14V-.06Z`); }
        const arch = (x, y, w, h, f) => path(c, f, `M${x - w} ${y}V${y - h * .6}Q${x - w} ${y - h * .85} ${x} ${y - h}Q${x + w} ${y - h * .85} ${x + w} ${y - h * .6}V${y}Z`);
        poly(c, '#e9dccb', [-.19, .5], [-.19, -.1], [.19, -.1], [.19, .5]); arch(0, .5, .13, .5, D); arch(0, .5, .06, .28, '#2b2145'); for (const x of [-.36, .33]) { arch(x, .2, .07, .2, D); arch(x, .48, .07, .21, D); }
        poly(c, '#b86a4a', [-.95, .5], [.95, .5], [.95, .57], [-.95, .57]); poly(c, '#2f6fae', [-.17, .6], [.17, .6], [.36, .97], [-.36, .97]); poly(c, '#9cc4e6', [-.05, .62], [.05, .62], [.08, .9], [-.08, .9]); poly(c, '#1f8a55', [-.95, .6], [-.22, .6], [-.42, .97], [-.95, .97]); poly(c, '#1f8a55', [.95, .6], [.22, .6], [.42, .97], [.95, .97]); for (const s of [-1, 1]) for (const [x, y] of [[.28, .72], [.36, .86], [.33, .6]]) el(c, s * (x + .1), y - .02, .035, .09, '#0c5a36'); } }],
      go() { Sfx.tune([[0, 0], [2, .22], [4, .44], [5, .66], [7, .88], [9, 1.1], [10, 1.4], [9, 1.8], [7, 2], [10, 2.4]], 'Santoor'); }, fx: 'stars' }
  };
})();
// a short spoken line, using the phone's own voice
function say3(text, pitch = 1, rate = 1) { if (Snd.virtual || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices(); u.voice = v.find(o => /en[-_]IN/i.test(o.lang)) || v.find(o => /^en/i.test(o.lang)) || null; u.lang = u.voice ? u.voice.lang : 'en-IN'; u.pitch = pitch; u.rate = rate; speechSynthesis.speak(u); } catch {} }
const Sfx = {
  crowd(t, d, v) { for (const [f, k] of [[520, 1], [950, .8], [1700, .45]]) { const s = Snd.c.createBufferSource(), b = Snd.c.createBiquadFilter(), g = Snd.c.createGain(); s.buffer = Snd.noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.1; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * k, t + .35); g.gain.setValueAtTime(v * k, t + d * .5); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(Snd.out); s.start(t, Math.random()); s.stop(t + d); } for (let i = 0; i < 7; i++) { const a = t + .3 + Math.random() * d * .6, f = 1500 + Math.random() * 900; Snd.osc(f, a, .3, .025, 'sine', .05, .8, f * 1.5); } },
  six() { if (!Snd.live) return; const t = Snd.now; Snd.hiss(t + .28, .05, .9, 1900, .8); Snd.osc(420, t + .3, .09, .7, 'triangle', .001, .3, 170); this.crowd(t + .42, 3.8, .3); },
  fans() { if (!Snd.live) return; const t = Snd.now; this.crowd(t, 3.4, .22); for (let i = 0; i < 9; i++) Snd.hiss(t + .2 + i * .26 + Math.random() * .12, .06, .2, 5200, 1); [0, 2, 4, 7].forEach((d, i) => Snd.note(d + 3, .5, 'Bells', t + i * .11)); },
  bells() { if (!Snd.live) return; const t = Snd.now; for (let i = 0; i < 16; i++) for (const f of [3100, 4150, 5230]) Snd.osc(f, t + i * .2, .13, i % 2 ? .02 : .04, 'triangle', .001, .4); },
  roar() { if (!Snd.live) return; const t = Snd.now, c = Snd.c; const g = Snd.gain(.55, t, .18, 1.3, .5), f = c.createBiquadFilter(), am = c.createGain(), l = c.createOscillator(), lg = c.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1100, t + .35); f.frequency.linearRampToValueAtTime(300, t + 1.5); am.gain.value = .6; l.frequency.value = 27; lg.gain.value = .45; l.connect(lg); lg.connect(am.gain); f.connect(am); am.connect(g); const n = c.createBufferSource(); n.buffer = Snd.noise; n.loop = true; n.connect(f); n.start(t); n.stop(t + 1.8); for (const q of [62, 81, 93]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(q, t); o.frequency.linearRampToValueAtTime(q * 1.35, t + .4); o.frequency.linearRampToValueAtTime(q * .7, t + 1.6); o.connect(f); o.start(t); o.stop(t + 1.8); } l.start(t); l.stop(t + 1.8); },
  tune(n, inst) { if (!Snd.live) return; const t = Snd.now; for (const [d, a] of n) Snd.note(d, .55, inst, t + a, .3); }
};
