// Shared stage: canvases, pointers (finger, mouse or tracked hand) and small helpers.
const $ = id => document.getElementById(id), TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const cv = $('c'), ctx = cv.getContext('2d'), glc = $('gl');
const S = { w: 0, h: 0, d: 1, cx: 0, cy: 0, m: 0, t: 0 };       // m = drawing unit: the smaller side of the free area
const MODES = {}; let mode = null;
function resize() {
  S.w = innerWidth; S.h = innerHeight; S.d = window.FILM ? devicePixelRatio : Math.min(devicePixelRatio || 1, 2);
  const W = Math.round(S.w * S.d), H = Math.round(S.h * S.d); for (const c of [cv, glc]) if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const top = Math.max(86, document.querySelector('header').getBoundingClientRect().bottom + 10), bottom = Math.max(140, S.h - $('tools').getBoundingClientRect().top + 10); S.top = top; S.bot = bottom; S.cx = S.w / 2; S.cy = top + (S.h - top - bottom) / 2; S.m = Math.min(S.w, S.h - top - bottom);
}
addEventListener('resize', resize); resize();
let msgT = 0; const say = (s, ms = 3500) => { $('msg').textContent = s; $('msg').hidden = !s; clearTimeout(msgT); if (s && ms) msgT = setTimeout(() => $('msg').hidden = true, ms); };

// ---- pointers. down = finger pressed, mouse pressed, or hand pinching. Otherwise the pointer just hovers.
const P = new Map();
function put(id, x, y, down, kind) {
  let p = P.get(id); if (!p) { p = { id, x, y, px: x, py: y, down: false, kind, v: 0 }; P.set(id, p); }
  p.px = p.x; p.py = p.y; p.x = x; p.y = y; p.v = lerp(p.v, Math.hypot(x - p.px, y - p.py), .5);
  if (down && !p.down) { p.down = true; p.px = x; p.py = y; mode.down && mode.down(p); } else if (!down && p.down) { p.down = false; mode.up && mode.up(p); } else mode.move && mode.move(p);
  return p;
}
function drop(id) { const p = P.get(id); if (!p) return; if (p.down) { p.down = false; mode.up && mode.up(p); } P.delete(id); }
cv.addEventListener('pointerdown', e => { Snd.unlock(); try { cv.setPointerCapture(e.pointerId); } catch {} put(e.pointerId, e.clientX, e.clientY, true, e.pointerType); });
cv.addEventListener('pointermove', e => { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of l.length ? l : [e]) put(e.pointerId, q.clientX, q.clientY, e.pointerType === 'mouse' ? !!e.buttons : true, e.pointerType); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (e.pointerType === 'mouse' && n === 'pointerup') put(e.pointerId, e.clientX, e.clientY, false, 'mouse'); else drop(e.pointerId); });
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') drop(e.pointerId); });
// a swipe that begins on the banner or a button still reaches the stage; a plain tap still presses the button
let slip = null;
document.addEventListener('pointerdown', e => { slip = e.target !== cv && e.target.closest && e.target.closest('#tools') ? { id: e.pointerId, x: e.clientX, y: e.clientY, on: false } : null; }, true);
document.addEventListener('pointermove', e => { if (!slip || e.pointerId !== slip.id || (e.pointerType === 'mouse' && !e.buttons)) return; if (!slip.on && Math.hypot(e.clientX - slip.x, e.clientY - slip.y) > 14) { slip.on = true; put(slip.id, slip.x, slip.y, true, e.pointerType); } if (slip.on) put(slip.id, e.clientX, e.clientY, true, e.pointerType); }, true);
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, e => { if (slip && slip.on && e.pointerId === slip.id) { drop(slip.id); const s = slip; setTimeout(() => { if (slip === s) slip = null; }, 350); } }, true);
document.addEventListener('click', e => { if (slip && slip.on) { e.preventDefault(); e.stopPropagation(); slip = null; } }, true);
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('dialog')) e.preventDefault(); }, { passive: false });

// draws the finger dots used in the demo film
const Hand = { on: false, tick() {}, stop() {},
  draw() { for (const p of P.values()) if (p.kind === 'hand' || p.kind === 'ghost') { if (p.kind === 'ghost') { ctx.globalAlpha = .3; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.down ? 30 : 20, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.fillStyle = p.down ? '#fff' : 'transparent'; ctx.beginPath(); ctx.arc(p.x, p.y, p.down ? 9 : 17, 0, TAU); ctx.fill(); ctx.stroke(); } }
};
