// Shared stage: canvases, pointers (finger, mouse or tracked hand) and small helpers.
const $ = id => document.getElementById(id), TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const cv = $('c'), ctx = cv.getContext('2d'), glc = $('gl');
const S = { w: 0, h: 0, d: 1, cx: 0, cy: 0, m: 0, t: 0 };       // m = drawing unit: the smaller side of the free area
const MODES = {}; let mode = null;
function resize() {
  S.w = innerWidth; S.h = innerHeight; S.d = Math.min(devicePixelRatio || 1, 2);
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
document.addEventListener('pointerdown', e => { slip = e.target !== cv && e.target.closest && e.target.closest('#banner,#tools') ? { id: e.pointerId, x: e.clientX, y: e.clientY, on: false } : null; }, true);
document.addEventListener('pointermove', e => { if (!slip || e.pointerId !== slip.id || (e.pointerType === 'mouse' && !e.buttons)) return; if (!slip.on && Math.hypot(e.clientX - slip.x, e.clientY - slip.y) > 14) { slip.on = true; put(slip.id, slip.x, slip.y, true, e.pointerType); } if (slip.on) put(slip.id, e.clientX, e.clientY, true, e.pointerType); }, true);
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, e => { if (slip && slip.on && e.pointerId === slip.id) { drop(slip.id); const s = slip; setTimeout(() => { if (slip === s) slip = null; }, 350); } }, true);
document.addEventListener('click', e => { if (slip && slip.on) { e.preventDefault(); e.stopPropagation(); slip = null; } }, true);
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('dialog')) e.preventDefault(); }, { passive: false });

// ---- hand tracking: pinch thumb and index finger to "press"
const Hand = {
  on: false, lm: null, last: -1, st: {},
  async start() {
    const b = $('cam'); if (this.on) return this.stop();
    b.disabled = true; Snd.unlock();
    try {
      say('Allow the camera', 0);
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 30 } }, audio: false });
      const v = $('v'); v.srcObject = s; await v.play(); this.stream = s; document.body.classList.add('cam');
      if (!this.lm) {
        say('Loading the hand tracker', 0);
        const M = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
        const bytes = async (n, t) => { const r = await fetch(n); if (!r.ok) throw Error(n + ' ' + r.status); return new Blob([await r.arrayBuffer()], { type: t }); };
        const [wasm, model] = await Promise.all([window.HAND ? null : bytes('hand/vision.wasm', 'application/wasm'), bytes(window.HAND || 'hand/hand.bin', '')]);
        const files = { wasmLoaderPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm/vision_wasm_internal.js', wasmBinaryPath: wasm ? URL.createObjectURL(wasm) : 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm/vision_wasm_internal.wasm' };
        const buf = new Uint8Array(await model.arrayBuffer()), mk = d => M.HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: buf.slice(), delegate: d }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .55, minTrackingConfidence: .55 });
        try { this.lm = await mk('GPU'); } catch (e) { console.warn(e); files.wasmBinaryPath = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm/vision_wasm_internal.wasm'; this.lm = await mk('CPU'); }
      }
      this.on = true; b.textContent = 'Stop camera'; say('Pinch thumb and finger to draw'); if (mode.camera) mode.camera();
    } catch (e) {
      console.warn(e); this.stop(); this.why = String(e && e.message || e);
      say(/NotAllowed|NotFound|undefined/.test(e && (e.name + e.message)) ? 'The camera is not available here. Use your fingers, or open this page in Safari or Chrome.' : 'The hand tracker did not load. Use your fingers for now.', 6000);
    }
    b.disabled = false;
  },
  stop() { this.on = false; this.stream && this.stream.getTracks().forEach(t => t.stop()); this.stream = null; document.body.classList.remove('cam'); $('cam').textContent = 'Use my hand'; for (const id of [...P.keys()]) if (String(id).startsWith('h')) drop(id); this.st = {}; },
  tick() {
    const v = $('v'); if (!this.on || v.readyState < 2 || v.currentTime === this.last) return; this.last = v.currentTime;
    const r = this.lm.detectForVideo(v, performance.now()), vw = v.videoWidth, vh = v.videoHeight, k = Math.max(S.w / vw, S.h / vh), seen = new Set();
    const X = p => S.w / 2 - (p.x - .5) * vw * k, Y = p => S.h / 2 + (p.y - .5) * vh * k;
    const got = []; for (const l of r.landmarks) { const wx = X(l[9]), wy = Y(l[9]); if (!got.some(g => Math.hypot(g.wx - wx, g.wy - wy) < 36)) got.push({ l, wx, wy }); }
    got.forEach(({ l, wx, wy }) => {       // follow each hand by position: the left/right label can flip mid-stroke
      let id = null, bd = Math.max(160, S.w * .35); for (const k in this.st) { const q = this.st[k], d = Math.hypot(q.wx - wx, q.wy - wy); if (!seen.has(k) && d < bd) { bd = d; id = k; } }
      if (!id) id = 'h' + (this.n = (this.n || 0) + 1); seen.add(id);
      const D = (a, b) => Math.hypot((l[a].x - l[b].x) * vw, (l[a].y - l[b].y) * vh), size = Math.max(D(0, 9), D(5, 17) * 1.4), pin = D(4, 8) / size;
      const s = this.st[id] || (this.st[id] = { x: 0, y: 0, down: false, n: 0 }); s.down = s.down ? pin < .46 : pin < .27;
      const tx = s.down ? (X(l[4]) + X(l[8])) / 2 : X(l[8]), ty = s.down ? (Y(l[4]) + Y(l[8])) / 2 : Y(l[8]);
      if (!s.n++) { s.x = tx; s.y = ty; } const d = Math.hypot(tx - s.x, ty - s.y), a = clamp(.22 + d / 60, .22, .9); s.x += (tx - s.x) * a; s.y += (ty - s.y) * a; s.miss = 0; s.wx = wx; s.wy = wy;
      put(id, s.x, s.y, s.down, 'hand');
    });
    for (const id in this.st) if (!seen.has(id) && ++this.st[id].miss > 5) { drop(id); delete this.st[id]; }
  },
  draw() { for (const p of P.values()) if (p.kind === 'hand' || p.kind === 'ghost') { if (p.kind === 'ghost') { ctx.globalAlpha = .3; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.down ? 30 : 20, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.fillStyle = p.down ? '#fff' : 'transparent'; ctx.beginPath(); ctx.arc(p.x, p.y, p.down ? 9 : 17, 0, TAU); ctx.fill(); ctx.stroke(); } }
};
