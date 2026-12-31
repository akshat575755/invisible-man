'use strict';
const $ = i => document.getElementById(i), cv = $('c'), g = cv.getContext('2d'), Q = new URLSearchParams(location.search), REC = Q.has('rec');
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), rnd = n => Math.floor(Math.random() * n);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// columns, rows, moves, milliseconds per move, moves at the same time
const LEVELS = [[3, 2, 4, 950, 1], [3, 3, 5, 850, 1], [3, 3, 7, 720, 1], [3, 4, 7, 760, 2], [4, 4, 8, 700, 2], [4, 4, 10, 600, 2], [4, 5, 10, 580, 2], [4, 5, 12, 500, 3]];
let W, H, D, T = 0, level = 0, fish = [], state = 'idle', at = 0, moves = 0, cur = null, rings = [], tile, numA = 0, picked = null, L = LEVELS[1], cell, ox, oy, best = 0;
try { best = +localStorage.getItem('yellowfish-best') || 0; } catch (e) {}
const spec = n => n < LEVELS.length ? LEVELS[n] : [4, 5, 12 + (n - 7), Math.max(330, 500 - (n - 7) * 25), 3];

function water() { // one seamless tile of light on a pond floor
  const n = 256, p = [], c = document.createElement('canvas'); c.width = c.height = n;
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) p.push([r() * n, r() * n]);
  const x = c.getContext('2d'), d = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let a = 1e9, b = 1e9;
    for (const q of p) { let u = Math.abs(i - q[0]), v = Math.abs(j - q[1]); if (u > n / 2) u = n - u; if (v > n / 2) v = n - v; const e = Math.hypot(u, v); if (e < a) { b = a; a = e; } else if (e < b) b = e; }
    const k = (j * n + i) * 4; d.data[k] = 205; d.data[k + 1] = 255; d.data[k + 2] = 240; d.data[k + 3] = 255 * Math.pow(cl(1 - (b - a) / 17), 3);
  }
  x.putImageData(d, 0, 0); return c;
}
function size() {
  D = REC ? 1 : Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; place();
}
function place() {
  const top = 132, bot = 100; cell = Math.min((W - 20) / L[0], (H - top - bot) / L[1], 190);
  ox = W / 2 - cell * (L[0] - 1) / 2; oy = top + (H - top - bot) / 2 - cell * (L[1] - 1) / 2;
}
const pos = (c, r) => [ox + c * cell, oy + r * cell];
function deal() {
  fish = []; for (let r = 0; r < L[1]; r++) for (let c = 0; c < L[0]; c++) fish.push({ c, r, a: -Math.PI / 2, w: 0, ph: Math.random() * TAU, go: 0, wob: 0, path: null });
  const o = fish[rnd(fish.length)]; o.mine = true; o.w = 1;
}
function begin(n) {
  level = n; L = spec(n); place(); deal(); moves = 0; numA = 0; picked = null; cur = null; set('show');
  $('start').hidden = $('end').hidden = true; $('top').hidden = false; $('top').textContent = 'Level ' + (n + 1); say('This one is yours');
}
function set(s) { state = s; at = T; }
function say(t) { $('say').textContent = t; }

function shift() { // slide whole rows or whole columns; the last fish swims round to the other end
  const row = L[1] < 2 || Math.random() < .5, lines = row ? L[1] : L[0], len = row ? L[0] : L[1], used = new Set();
  const n = Math.min(L[4], lines); while (used.size < n) used.add(rnd(lines));
  // the first line moved is often yours, so every move matters
  if (Math.random() < .6) { const m = fish.find(f => f.mine), l = row ? m.r : m.c; if (!used.has(l)) { used.delete([...used][0]); used.add(l); } }
  for (const l of used) {
    const d = Math.random() < .5 ? 1 : -1;
    for (const f of fish) if ((row ? f.r : f.c) === l) {
      const k = row ? f.c : f.r, t = (k + d + len) % len, wrap = Math.abs(t - k) > 1 || (len === 2 && t < k);
      f.path = { c0: f.c, r0: f.r, c1: row ? t : f.c, r1: row ? f.r : t, wrap, row };
    }
  }
  cur = T; moves++; note(moves);
}
function track(f, u) {
  const p = f.path; if (!p) return pos(f.c, f.r);
  const e = ease(u); let [x, y] = pos(mix(p.c0, p.c1, e), mix(p.r0, p.r1, e));
  if (p.wrap) { const s = Math.sin(Math.PI * e) ** .7 * cell * .5; if (p.row) y += s; else x += s; }
  return [x, y];
}
function update(dt) {
  T += dt; const el = T - at;
  if (state === 'show' && el > 1700) { set('turn'); say('Keep watching'); }
  else if (state === 'turn') { const m = fish.find(f => f.mine); m.w = 1 - ease(cl(el / 700)); if (el > 1100) { set('mix'); shift(); } }
  else if (state === 'mix') {
    if (T - cur >= L[3]) { for (const f of fish) if (f.path) { f.c = f.path.c1; f.r = f.path.r1; f.path = null; } if (T - cur >= L[3] + 110) { if (moves < L[2]) shift(); else { set('pick'); fish.slice().sort((a, b) => a.r - b.r || a.c - b.c).forEach((f, i) => f.n = i + 1); say('Which one is yours?'); } } }
  } else if (state === 'pick') numA = cl(el / 400);
  else if (state === 'done') { const m = fish.find(f => f.mine); m.w = Math.max(m.w, ease(cl(el / 500))); }
  const u = cur === null ? 1 : cl((T - cur) / L[3]);
  for (const f of fish) {
    const [x, y] = track(f, u), vx = x - (f.x ?? x), vy = y - (f.y ?? y), v = Math.hypot(vx, vy) / dt;
    f.x = x; f.y = y; const to = v > .03 ? Math.atan2(vy, vx) : -Math.PI / 2 + Math.sin(T / 1300 + f.ph) * .1;
    let d = (to - f.a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
    const k = d * (1 - Math.exp(-dt / 85)); f.a += k; f.go = mix(f.go, cl(v * 3), 1 - Math.exp(-dt / 120)); f.ph += dt * (.003 + f.go * .013); f.bend = mix(f.bend || 0, cl(k / dt * 60, -.7, .7), .2);
  }
  rings = rings.filter(r => T - r.t < 1500);
}
const PROF = [[0, .02], [.05, .1], [.14, .165], [.28, .2], [.42, .19], [.58, .145], [.74, .085], [.86, .045], [.92, .04]];
function spine(f, s, k) { // k: 0 nose to 1 tail
  const sw = Math.sin(f.ph - k * 3.4) * (.025 + k * k * .13) * (.55 + f.go * .6) + (f.bend || 0) * (k - .4) ** 2 * -.6; return [(.46 - k) * s, sw * s];
}
function outline(f, s) {
  const l = [], r = []; for (const [k, w] of PROF) { const [x, y] = spine(f, s, k); l.push([x, y - w * s]); r.unshift([x, y + w * s]); }
  const p = [...l, ...r]; g.beginPath(); const n = p.length; g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath();
}
function fins(f, s) {
  const [tx, ty] = spine(f, s, .88), [ex, ey] = spine(f, s, 1.16), [mx, my] = spine(f, s, 1.02), fl = Math.sin(f.ph * .8) * .03 * s;
  g.beginPath(); g.moveTo(tx + .03 * s, ty); g.quadraticCurveTo(mx, my - .06 * s, ex - .04 * s, ey - .17 * s); g.quadraticCurveTo(ex + .06 * s, ey, ex - .04 * s, ey + .17 * s); g.quadraticCurveTo(mx, my + .06 * s, tx + .03 * s, ty); g.fill();
  for (const q of [-1, 1]) { g.beginPath(); g.moveTo(.22 * s, q * .15 * s); g.quadraticCurveTo(.14 * s, q * (.36 * s + fl), -.02 * s, q * (.35 * s + fl)); g.quadraticCurveTo(.03 * s, q * .22 * s, .08 * s, q * .15 * s); g.fill(); }
}
const hue = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t)))})`;
function draw1(f, shadow) {
  const s = cell * .8, w = f.w; g.save();
  if (shadow) { g.translate(f.x + cell * .07, f.y + cell * .13); g.rotate(f.a); g.fillStyle = '#022b3355'; fins(f, s); outline(f, s); g.fill(); g.restore(); return; }
  g.translate(f.x, f.y); g.rotate(f.a);
  g.fillStyle = hue([255, 184, 20], [226, 240, 244], w); g.globalAlpha = .82; fins(f, s); g.globalAlpha = 1;
  const b = g.createLinearGradient(0, -.2 * s, 0, .2 * s); b.addColorStop(0, hue([232, 138, 0], [176, 200, 210], w)); b.addColorStop(.3, hue([255, 200, 22], [246, 250, 252], w)); b.addColorStop(.52, hue([255, 236, 110], [255, 255, 255], w)); b.addColorStop(.75, hue([255, 196, 20], [240, 246, 249], w)); b.addColorStop(1, hue([222, 126, 0], [168, 194, 205], w));
  outline(f, s); g.fillStyle = b; g.fill(); g.save(); g.clip();
  g.strokeStyle = hue([214, 126, 0], [170, 192, 202], w); g.globalAlpha = .38; g.lineWidth = Math.max(.7, s * .009);
  for (let i = 0; i < 8; i++) for (let j = -3; j <= 3; j++) { const k = .3 + i * .075, [x, y] = spine(f, s, k); g.beginPath(); g.arc(x, y + (j + (i % 2) / 2) * .06 * s, .036 * s, Math.PI * .5, Math.PI * 1.5); g.stroke(); }
  g.globalAlpha = .5; g.beginPath(); g.arc(.33 * s, 0, .15 * s, Math.PI * .62, Math.PI * 1.38); g.stroke(); g.restore(); g.globalAlpha = 1;
  g.strokeStyle = hue([240, 150, 0], [200, 216, 224], w); g.lineWidth = s * .028; g.lineCap = 'round'; g.beginPath(); for (let k = .3; k < .68; k += .06) { const [x, y] = spine(f, s, k); k === .3 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  for (const q of [-1, 1]) { const y = spine(f, s, .12)[1] + q * .115 * s; g.fillStyle = '#1c1508'; g.beginPath(); g.arc(.335 * s, y, .03 * s, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(.345 * s, y - .01 * s, .011 * s, 0, TAU); g.fill(); }
  g.restore();
}
function light(a, sc, dx, dy) {
  g.save(); g.globalAlpha = a; g.scale(sc, sc); const m = v => ((v % 256) + 256) % 256; g.translate(m(dx) - 256, m(dy) - 256); g.fillStyle = tile.pat || (tile.pat = g.createPattern(tile, 'repeat')); g.fillRect(0, 0, W / sc + 512, H / sc + 512); g.restore();
}
function pad(x, y, r, a) {
  g.save(); g.translate(x, y); g.rotate(a + (calm ? 0 : Math.sin(T / 2600 + a) * .05)); g.fillStyle = '#022b3355'; g.beginPath(); g.arc(r * .06, r * .12, r, .25, TAU - .25); g.lineTo(0, 0); g.fill();
  const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, '#8fd06a'); q.addColorStop(1, '#2f8a4c'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, .25, TAU - .25); g.lineTo(0, 0); g.fill(); g.strokeStyle = '#c4ee9a70'; g.lineWidth = r * .03; for (let i = 1; i < 9; i++) { const t = .25 + i * (TAU - .5) / 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t) * r * .88, Math.sin(t) * r * .88); g.stroke(); } g.restore();
}
function render() {
  g.setTransform(D, 0, 0, D, 0, 0); const b = g.createRadialGradient(W / 2, H * .42, 0, W / 2, H * .45, Math.hypot(W, H) * .6); b.addColorStop(0, '#29a6a4'); b.addColorStop(.6, '#127a82'); b.addColorStop(1, '#07505c'); g.fillStyle = b; g.fillRect(0, 0, W, H);
  const t = calm ? 0 : T; light(.2, 1.5, t * .006, t * .004); 
  if (fish.length && state !== 'idle' || state === 'idle') { const o = fish.slice().sort((a, c) => (c.path?.wrap ? 1 : 0) - (a.path?.wrap ? 1 : 0)); o.forEach(f => draw1(f, 1)); o.forEach(f => draw1(f)); }
  g.globalCompositeOperation = 'soft-light'; light(.5, 1.05, -t * .008, t * .007); g.globalCompositeOperation = 'source-over';
  for (const r of rings) { const u = (T - r.t) / 1500; if (u < 0) continue; for (const o of [0, .18]) { const v = u - o; if (v <= 0) continue; g.strokeStyle = r.c; g.globalAlpha = (1 - u) * .8; g.lineWidth = 3 * (1 - u) + 1; g.beginPath(); g.arc(r.x, r.y, cell * (.4 + v * 1.6), 0, TAU); g.stroke(); } } g.globalAlpha = 1;
  if (state === 'show') { const m = fish.find(f => f.mine), k = .5 + .5 * Math.sin(T / 170); g.strokeStyle = '#fff'; g.globalAlpha = .4 + k * .5; g.lineWidth = 4; g.beginPath(); g.arc(m.x, m.y, cell * (.47 + k * .02), 0, TAU); g.stroke(); g.globalAlpha = 1; }
  if (numA) for (const f of fish) { const r = cl(cell * .17, 15, 26) * (.6 + .4 * ease(numA)), hit = state === 'done' && (f.mine || f === picked); g.globalAlpha = state === 'done' && !hit ? .35 : numA; g.fillStyle = hit ? (f.mine ? '#0b7a45' : '#b3261e') : '#043840'; g.beginPath(); g.arc(f.x, f.y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.font = `700 ${r * 1.12}px Poppins,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.n, f.x, f.y + r * .07); } g.globalAlpha = 1;
  const p = Math.min(W, H) * .16; pad(-p * .1, H - p * .3, p, -.8); pad(W + p * .05, H - p * .75, p * .8, 2.6);
}
function choose(f) {
  if (state !== 'pick' || T - at < 250) return; picked = f; set('done'); const m = fish.find(q => q.mine), ok = f === m; rings.push({ x: m.x, y: m.y, t: T, c: '#fff' });
  say(ok ? ['Yes! You kept it', 'Sharp eyes', 'Got it!'][level % 3] : `It was number ${m.n}`); $('next').textContent = ok ? 'Next level' : 'Try again'; $('next').dataset.n = ok ? level + 1 : level;
  if (ok && level + 1 > best) { best = level + 1; try { localStorage.setItem('yellowfish-best', best); } catch (e) {} }
  chord(ok); if (!REC) setTimeout(() => { if (state === 'done') { $('end').hidden = false; } }, 650);
}
cv.addEventListener('pointerdown', e => { let b = null, d = cell * .55; for (const f of fish) { const q = Math.hypot(f.x - e.clientX, f.y - e.clientY); if (q < d) { d = q; b = f; } } if (b) choose(b); });
let typed = '', typeT; addEventListener('keydown', e => { if (state === 'pick' && /^\d$/.test(e.key)) { typed += e.key; clearTimeout(typeT); typeT = setTimeout(() => { const f = fish.find(q => q.n === +typed); typed = ''; if (f) choose(f); }, 450); } });

let ac, on = true; const SC = [0, 2, 4, 7, 9, 12, 14, 16];
function tone(f, t = 0, v = .12, l = 1.1) { if (!ac || !on) return; const o = ac.createOscillator(), h = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime + t; o.frequency.value = f; h.frequency.value = f * 2.01; const q = ac.createGain(); q.gain.value = .22; h.connect(q).connect(a); o.connect(a).connect(ac.destination); a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(v, n + .012); a.gain.exponentialRampToValueAtTime(.0001, n + l); o.start(n); h.start(n); o.stop(n + l); h.stop(n + l); }
const note = i => tone(293.66 * 2 ** (SC[(i * 3) % 8] / 12)), chord = ok => (ok ? [0, 4, 7, 12] : [4, 0]).forEach((s, i) => tone(293.66 * 2 ** (s / 12), i * .1, .11, 1.6));
$('snd').onclick = () => { on = !on; $('snd').textContent = on ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', on); };
$('play').onclick = () => { try { ac = ac || new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch (e) {} begin(0); };
$('next').onclick = () => begin(+$('next').dataset.n);
$('send').onclick = async () => { const d = { title: 'Which fish is yours?', text: best ? `I reached level ${best + 1}. Can you keep your eyes on your fish?` : 'Can you keep your eyes on your fish?', url: 'https://akshat575755.github.io/invisible-man/yellow-fish/' }; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.text + ' ' + d.url); $('send').textContent = 'Link copied'; } } catch (e) {} };
addEventListener('resize', size); tile = water(); size(); deal();
if (REC) { for (const i of ['snd', 'start']) $(i).hidden = true; window.tick = ms => { update(ms); render(); }; window.begin = begin; window.pickMine = () => choose(fish.find(f => f.mine)); window.info = () => ({ state, el: T - at }); }
else { let last = 0; requestAnimationFrame(function f(t) { update(cl(t - last, 1, 50)); last = t; render(); requestAnimationFrame(f); }); }
