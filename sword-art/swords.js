// Sword art: thousands of swords fly in and become a picture, a photo, a name, or whatever you draw.
MODES.swords = (() => {
  const N = Math.min(innerWidth, innerHeight) < 600 ? 5200 : 7000, F = 9, gl = glc.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  const X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), A = new Float32Array(N), K = new Float32Array(N).fill(1), LK = new Uint8Array(N), R = new Float32Array(N), inst = new Float32Array(N * F);
  const COL = { Steel: [.86, .92, 1], Gold: [1, .76, .25], Ruby: [1, .32, .34], Jade: [.35, .92, .6] };
  let strokes = [], slots = [], idle = [], fold = 6, col = 'Steel', clingT = 0, live = new Map(), prog, vao, ib, U, pic = null, name = '', armed = 0, bits = [], press = null, start = true;
  for (let i = 0; i < N; i++) { R[i] = Math.random(); idle.push(i); X[i] = innerWidth / 2 + Math.cos(i) * 900; Y[i] = innerHeight / 2 + Math.sin(i) * 900; }
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, `#version 300 es
in vec2 q;in vec4 a;in vec3 k;in vec2 z;uniform vec2 res,off;uniform float len;out vec2 u;out vec3 c;out float g,f;void main(){u=q;c=k;g=a.w;f=z.y;float l=len*z.x;vec2 p=vec2((q.x-mix(.5,.6,f))*l,q.y*l*mix(.17,.3,f));float s=sin(a.z),o=cos(a.z);vec2 w=a.xy+off*mix(1.,.35,f)+vec2(p.x*o-p.y*s,p.x*s+p.y*o);gl_Position=vec4(w.x/res.x*2.-1.,1.-w.y/res.y*2.,0,1);}`));
    // a talwar: grip, disc pommel, cross guard, curved blade with a bright edge. In a picture (f = 1) the blade takes the picture's colour.
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;in vec2 u;in vec3 c;in float g,f;uniform float shade;out vec4 o;
void main(){float x=u.x,b=x-.24,y=u.y-.62*(b*b*1.9)*step(0.,b)+.12;float aa=fwidth(u.y)*.8+.01;
 float hw=.27*smoothstep(1.02,.72,x)+.015;float blade=smoothstep(hw+aa,hw-aa,abs(y))*step(.24,x)*step(x,1.);
 float grip=smoothstep(.13+aa,.13-aa,abs(y))*step(.05,x)*step(x,.24);float guard=smoothstep(.55+aa,.55-aa,abs(y))*smoothstep(.028,.016,abs(x-.235));float pom=smoothstep(.3+aa,.3-aa,length(vec2((x-.045)*6.,y)));
 float hilt=max(max(grip,guard),pom),al=max(blade,hilt);if(al<.02)discard;
 float e=smoothstep(-.05,.05,y);vec3 st=mix(mix(c*.62,mix(c,vec3(1.),.55),e),mix(c*.8,c*1.12+.05,e),f);st+=g*mix(1.,.45,f)*vec3(1.,.95,.8)*smoothstep(.16,0.,abs(x-g*1.1));
 vec3 h=mix(vec3(.98,.72,.2),vec3(.55,.2,.06),smoothstep(-.1,.12,y));h=mix(h,c*.72+h*.1,f*.88);
 vec3 col=mix(st,h,hilt*(1.-blade*.3));o=shade>.5?vec4(0,0,0,al*mix(.3,.22,f)):vec4(col*al,al);}`)); gl.linkProgram(prog); const loc = {}; U = n => loc[n] || (loc[n] = gl.getUniformLocation(prog, n));
    vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW); const L = n => gl.getAttribLocation(prog, n);
    gl.enableVertexAttribArray(L('q')); gl.vertexAttribPointer(L('q'), 2, gl.FLOAT, false, 0, 0); ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW);
    for (const [n, s, o] of [['a', 4, 0], ['k', 3, 16], ['z', 2, 28]]) { gl.enableVertexAttribArray(L(n)); gl.vertexAttribPointer(L(n), s, gl.FLOAT, false, F * 4, o); gl.vertexAttribDivisor(L(n), 1); }
  }
  const take = (x, y) => { let b = -1, bd = 1e12; for (let k = 0; k < 9 && idle.length; k++) { const j = Math.random() * idle.length | 0, i = idle[j], d = (X[i] - x) ** 2 + (Y[i] - y) ** 2; if (d < bd) { bd = d; b = j; } } if (b < 0) return -1; const i = idle[b]; idle[b] = idle[idle.length - 1]; idle.pop(); LK[i] = 0; return i; };

  // ---- pictures: read colour and flow from small canvases, then place one sword per spot
  const RES = 220, board = f => { const c = document.createElement('canvas'); c.width = c.height = RES; const g = c.getContext('2d', { willReadFrequently: true }); g.translate(RES / 2, RES / 2); g.scale(RES / 2, RES / 2); f(g); return g.getImageData(0, 0, RES, RES).data; };
  const blur = (a, r) => { const b = new Float32Array(a.length); for (let pass = 0; pass < 2; pass++) { for (let y = 0; y < RES; y++) { let s = 0; for (let x = -r; x < RES; x++) { if (x + r < RES) s += a[y * RES + x + r]; if (x - r - 1 >= 0) s -= a[y * RES + x - r - 1]; if (x >= 0) b[y * RES + x] = s; } } for (let x = 0; x < RES; x++) { let s = 0; for (let y = -r; y < RES; y++) { if (y + r < RES) s += b[(y + r) * RES + x]; if (y - r - 1 >= 0) s -= b[(y - r - 1) * RES + x]; if (y >= 0) a[y * RES + x] = s / (2 * r + 1) ** 2; } } } return a; };
  function read(d) {
    const n = RES * RES, g = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], det = new Float32Array(n); let area = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 127) area++;
    for (let y = 1; y < RES - 1; y++) for (let x = 1; x < RES - 1; x++) { const i = y * RES + x; let xx = 0, yy = 0, xy = 0; for (let c = 0; c < 4; c++) { const v = (a) => d[a * 4 + c] * (c < 3 ? d[a * 4 + 3] / 255 : .6), gx = v(i + 1) - v(i - 1), gy = v(i + RES) - v(i - RES); xx += gx * gx; yy += gy * gy; xy += gx * gy; } g[0][i] = xx; g[1][i] = yy; g[2][i] = xy; det[i] = Math.sqrt(xx + yy); }
    g.forEach(a => blur(a, 4)); blur(det, 1); return { d, g, det, area };
  }
  function build(layers, fine) {
    const M = layers.map(l => read(board(l.draw))), tot = M.reduce((a, m) => a + m.area, 0), budget = N * (tot > RES * RES * .95 ? .93 : .88), base = budget * (1 - fine), step = Math.sqrt(tot / base), out = [];
    M.forEach((m, L) => { const big = [], small = [];
      const add = (list, x, y, k) => { const xi = clamp(x | 0, 0, RES - 1), i = clamp(y | 0, 0, RES - 1) * RES + xi; if (m.d[i * 4 + 3] < 128) return; const a = .5 * Math.atan2(2 * m.g[2][i], m.g[0][i] - m.g[1][i]) + Math.PI / 2 + (Math.random() - .5) * .22; list.push({ x: x / RES * 2 - 1, y: y / RES * 2 - 1, a: a + (Math.random() < .5 ? Math.PI : 0), c: [m.d[i * 4] / 255, m.d[i * 4 + 1] / 255, m.d[i * 4 + 2] / 255], L, k }); };
      let row = 0; for (let y = step / 2; y < RES; y += step * .92, row++) for (let x = (row & 1) * step / 2; x < RES; x += step * 1.087) add(big, x + (Math.random() - .5) * step * .5, y + (Math.random() - .5) * step * .5, 4.6 * step);
      let sum = 0; const cum = new Float32Array(RES * RES); for (let i = 0; i < cum.length; i++) { if (m.d[i * 4 + 3] > 127) sum += Math.min(m.det[i], 160) + 3; cum[i] = sum; } const want = budget * fine * m.area / tot; if (sum) for (let q = 0; q < want; q++) { const v = (q + Math.random()) / want * sum; let a = 0, b = cum.length - 1; while (a < b) { const h = a + b >> 1; cum[h] < v ? a = h + 1 : b = h; } add(small, a % RES + Math.random(), (a / RES | 0) + Math.random(), 2.7 * step); }
      out.push(...big.sort(() => Math.random() - .5), ...small.sort(() => Math.random() - .5)); });
    return out.slice(0, N);
  }
  const SC = () => S.m * .485;
  function setPic(n, layers, meta = {}) {
    clear(); name = n; pic = { layers, meta, t: 99, s: { pic: true, live: false, f: 1, rot: 0 } }; const q = build(layers, meta.fine || .34), k = SC(); for (const o of q) { const i = take(S.cx + o.x * k, S.cy + o.y * k); if (i < 0) break; o.i = i; o.s = pic.s; o.n = (o.x + 1) * 24 + o.y * 8; slots.push(o); }
    const b = meta.bg || ['#25324f', '#0a0f1f']; document.body.style.setProperty('--bg', b[0]); document.body.style.setProperty('--bg2', b[1]); armed = 1.5; bits = []; Snd.live && Snd.hiss(Snd.now, .7, .12, 2600, .7);
  }
  const moment = () => { if (!pic) return; armed = 0; pic.t = 0; bits = []; if (pic.meta.go) pic.meta.go(); if (pic.meta.fx === 'six') for (let i = 0; i < 90; i++) bits.push({ x: Math.random(), y: -Math.random() * .6, v: .25 + Math.random() * .3, c: ['#ff8a1f', '#fff', '#ffd23f', '#e02434'][i % 4], r: Math.random() * 6 }); };
  const show = n => setPic(n, PICS[n].layers, PICS[n]);

  function begin(f = fold) { const s = { f, col, rot: 0, dir: strokes.length % 2 ? -1 : 1, n: 0, last: null, live: true }; strokes.push(s); return s; }
  function extend(s, x, y) {
    if (!s.last) { s.last = { x, y }; return; } let dx = x - s.last.x, dy = y - s.last.y, d = Math.hypot(dx, dy); const g = .024;
    while (d >= g) { const a = Math.atan2(dy, dx), px = s.last.x + dx / d * g, py = s.last.y + dy / d * g, need = s.f > 1 ? s.f * 2 : 2;
      if (idle.length < need) { if (!s.full) { s.full = true; say('Every sword is in your picture'); } return; }
      for (let k = 0; k < need; k++) { let ux = px, uy = py, ua = a; if (s.f > 1) { if (k & 1) { ux = -ux; ua = Math.PI - ua; } const t = (k >> 1) * TAU / s.f, c = Math.cos(t), q = Math.sin(t); [ux, uy] = [ux * c - uy * q, ux * q + uy * c]; ua += t; } else { const o = k ? .011 : -.011; ux += Math.cos(a + Math.PI / 2) * o; uy += Math.sin(a + Math.PI / 2) * o; }
        const i = take(S.cx + ux * S.m, S.cy + uy * S.m); if (i < 0) return; slots.push({ x: ux, y: uy, a: ua + (s.f > 1 ? .5 : .35), s, n: s.n, i, c: COL[s.col] }); }
      s.n++; s.last = { x: px, y: py }; dx = x - px; dy = y - py; d = Math.hypot(dx, dy); }
  }
  const free = s => { slots = slots.filter(q => q.s !== s || (idle.push(q.i), false)); strokes = strokes.filter(o => o !== s); };
  function clear() { for (const q of slots) idle.push(q.i); slots = []; strokes = []; pic = null; name = ''; live.clear(); for (const v of ['--bg', '--bg2']) document.body.style.removeProperty(v); }
  let drawing = false;
  const me = {
    title: 'Sword art', how: () => drawing ? (Hand.on ? 'Pinch and move to draw with swords.' : 'Draw with your finger. The swords follow your line.') : pic && pic.meta.go ? `${N.toLocaleString('en-IN')} swords, one picture. Tap it to bring it alive.` : `${N.toLocaleString('en-IN')} swords, one picture. Run your finger through it.`,
    enter() { glc.hidden = false; Snd.beat = false; if (!gl) say('This browser cannot draw the swords'); if (start) { start = false; show('Santa'); } else if (pic) { const b = pic.meta.bg || ['#25324f', '#0a0f1f']; document.body.style.setProperty('--bg', b[0]); document.body.style.setProperty('--bg2', b[1]); } }, leave() { glc.hidden = true; live.clear(); for (const v of ['--bg', '--bg2']) document.body.style.removeProperty(v); window.speechSynthesis && speechSynthesis.cancel(); },
    tools: () => drawing ? [{ t: 'Pictures', hot: true, f() { drawing = false; show('Santa'); } }, ...Object.keys(COL).map(k => ({ t: k, on: col === k, f() { col = k; } })), { t: 'Mandala', on: fold > 1, f() { fold = fold > 1 ? 1 : 6; } }, { t: 'Undo', f() { if (strokes.length) free(strokes[strokes.length - 1]); } }, { t: 'Clear', f: clear }, { t: 'Save', f: savePicture }]
      : [...Object.keys(PICS).map(k => ({ t: k, on: name === k, f() { show(k); } })), { t: 'My photo', on: name === 'My photo', f() { $('file').click(); } }, { t: 'My name', on: name === 'My name', f() { $('nameBox').showModal(); } }, { t: 'Draw it myself', hot: true, f() { drawing = true; clear(); } }, { t: 'Save', f: savePicture }],
    show, moment,
    photo(img) { const w = img.width, h = img.height, q = Math.min(w, h); setPic('My photo', [{ draw(c) { c.filter = 'contrast(1.12) saturate(1.2)'; c.drawImage(img, (w - q) / 2, (h - q) * (h > w ? .3 : .5), q, q, -1, -1, 2, 2); } }], { fine: .5 }); tools(); },
    word(s) { const lines = s.trim().split(/\s+/).reduce((a, w) => { const l = a[a.length - 1]; if (l && (l + ' ' + w).length < 8) a[a.length - 1] += ' ' + w; else a.push(w); return a; }, []).slice(0, 4); if (!lines.length) return; setPic('My name', [{ draw(c) { const r = RES / 2; c.scale(1 / r, 1 / r); c.textAlign = 'center'; c.textBaseline = 'middle'; let z = 200; const ft = () => c.font = `800 ${z}px Mukta, sans-serif`; ft(); const w = Math.max(...lines.map(l => c.measureText(l).width)); z = Math.min(z * r * 1.94 / w, r * 1.9 / lines.length); ft(); const g = c.createLinearGradient(0, -r * .7, 0, r * .7); g.addColorStop(0, '#fff3c4'); g.addColorStop(.45, '#ffb62e'); g.addColorStop(1, '#e0452c'); c.fillStyle = g; lines.forEach((l, i) => c.fillText(l, 0, (i - (lines.length - 1) / 2) * z * .95)); } }], { bg: ['#3a1470', '#12042b'] }); tools(); },
    down(p) { press = { x: p.x, y: p.y, d: 0 }; if (!drawing) return; const s = begin(); live.set(p.id, s); extend(s, (p.x - S.cx) / S.m, (p.y - S.cy) / S.m); }, move(p) { if (press) press.d = Math.max(press.d, Math.hypot(p.x - press.x, p.y - press.y)); const s = live.get(p.id); if (p.down && s) extend(s, (p.x - S.cx) / S.m, (p.y - S.cy) / S.m); }, up(p) { if (!drawing && press && press.d < 14) moment(); press = null; const s = live.get(p.id); if (s) s.live = false; live.delete(p.id); },
    frame(dt, t) {
      if (armed > 0 && pic && (armed -= dt) <= 0) moment(); if (pic) pic.t += dt; for (const s of strokes) if (!s.live && s.f > 1) s.rot += dt * .09 * s.dir;
      const hov = [...P.values()].filter(p => !drawing ? p.kind !== 'mouse' || true : !p.down), rx = S.w * .46, ry = (S.h - S.top - S.bot) * .47, baseLen = clamp(S.m * .078, 28, 58), k0 = SC(), px = 2 * k0 / RES; let j = 0, locks = 0, lx = 0, ly = 0;
      const put1 = (i, tx, ty, ta, st, dm, c, f, sh, gq, ks) => { const dx = tx - X[i], dy = ty - Y[i], d2 = dx * dx + dy * dy; VX[i] += (dx * st - VX[i] * dm) * dt; VY[i] += (dy * st - VY[i] * dm) * dt; X[i] += VX[i] * dt; Y[i] += VY[i] * dt; const sp = VX[i] * VX[i] + VY[i] * VY[i], want = d2 > 1100 && sp > 9000 && !LK[i] ? Math.atan2(VY[i], VX[i]) : ta; let da = want - A[i]; da -= TAU * Math.round(da / TAU); A[i] += da * Math.min(1, dt * 14); K[i] += (ks - K[i]) * Math.min(1, dt * 6); const o = j++ * F; inst[o] = X[i]; inst[o + 1] = Y[i]; inst[o + 2] = A[i]; inst[o + 3] = gq; inst[o + 4] = c[0] * sh; inst[o + 5] = c[1] * sh; inst[o + 6] = c[2] * sh; inst[o + 7] = K[i]; inst[o + 8] = f; return d2; };
      for (const i of idle) { const a = (i * 2.399963 + t * .16) % TAU, z = 1 + (R[i] - .5) * .1; LK[i] = 0; put1(i, S.cx + Math.cos(a) * rx * z, S.cy + Math.sin(a) * ry * z, Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx), 14, 5, COL.Steel, 0, .5, 0, pic ? .6 : .8); }
      const T = pic ? pic.layers.map(l => { const m = l.move ? l.move(pic.t) : {}; return { x: m.x || 0, y: m.y || 0, c: Math.cos(m.r || 0), s: Math.sin(m.r || 0), r: m.r || 0, px: m.px || 0, py: m.py || 0 }; }) : null;
      for (const q of slots) { const s = q.s, i = q.i; let tx, ty, ta, ks = 1, f = 0; const w = (t * .35 - q.n * .02) % 1, gq = w > 0 && w < .3 ? w / .3 : 0;
        if (s.pic) { const m = T[q.L], ax = q.x - m.px, ay = q.y - m.py; tx = S.cx + (ax * m.c - ay * m.s + m.px + m.x) * k0; ty = S.cy + (ax * m.s + ay * m.c + m.py + m.y) * k0; ta = q.a + m.r; ks = q.k * px / baseLen; f = 1; }
        else { const o = Math.cos(s.rot), r = Math.sin(s.rot); tx = S.cx + (q.x * o - q.y * r) * S.m; ty = S.cy + (q.x * r + q.y * o) * S.m; ta = q.a + s.rot; }
        for (const p of hov) { const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy); if (d < 80) { const z = (1 - d / 80) ** 2 * 62; tx += dx / (d + 1) * z; ty += dy / (d + 1) * z; ta += z * .02; } }
        const d2 = put1(i, tx, ty, ta, LK[i] ? 260 : 60, LK[i] ? 28 : 11, q.c, f, 1, gq, ks); if (!LK[i] && d2 < 60) { LK[i] = 1; locks++; lx = X[i]; ly = Y[i]; } }
      clingT -= dt; if (locks && clingT <= 0) { clingT = .05; Snd.cling(Math.round(10 - Math.hypot(lx - S.cx, ly - S.cy) / S.m * 16), .035 + Math.min(.05, locks * .002)); }
      if (gl) { const shk = pic && pic.meta.fx === 'shake' && pic.t < 1.4 ? 5 * Math.sin(t * 90) : 0; gl.viewport(0, 0, glc.width, glc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(prog); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst); gl.uniform2f(U('res'), S.w, S.h); gl.uniform1f(U('len'), baseLen); for (const [a, x, y] of [[1, 3, 6], [0, 0, 0]]) { gl.uniform1f(U('shade'), a); gl.uniform2f(U('off'), x + shk, y); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, j); } }
      if (pic) this.fx(ctx, pic.meta.fx, pic.t, dt, t);
    },
    fx(c, k, q, dt, t) {
      if (k === 'snow') { c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const z = 1 + i % 3; c.globalAlpha = .35 + z * .15; c.beginPath(); c.arc((i * 137.5 + Math.sin(t * .8 + i) * 18) % S.w, (i * 91.7 + t * 24 * z) % S.h, z * 1.1, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      if (k === 'stars') { c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = .3 + .6 * Math.abs(Math.sin(t * 1.3 + i * 2.1)); c.beginPath(); c.arc((i * 149.3) % S.w, S.top + (i * 67.1) % ((S.h - S.top - S.bot) * .42), 1 + i % 2 * .7, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      if (k === 'flash' && q < 2.6) { const r = Math.floor(q * 9); if (r % 2 === 0) { const x = S.w * ((r * .37 + .13) % 1), y = S.cy + S.m * .55 * Math.sin(r * 2.3), g = c.createRadialGradient(x, y, 0, x, y, S.m * .5); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.12, 'rgba(255,250,230,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, S.w, S.h); } }
      if (k === 'six' && q > .4 && q < 3.6) { const u = clamp((q - .4) / .25, 0, 1), o = 1 + Math.sin(u * Math.PI) * .25, a = clamp((3.6 - q) / .4, 0, 1); for (const b of bits) { b.y += b.v * dt; b.r += dt * 5; c.save(); c.globalAlpha = a; c.translate(b.x * S.w, b.y * S.h); c.rotate(b.r); c.fillStyle = b.c; c.fillRect(-5, -3, 10, 6); c.restore(); } c.save(); c.globalAlpha = a; c.translate(S.cx - S.m * .02, S.cy + S.m * .2); c.rotate(-.07); c.scale(u * o, u * o); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `400 ${S.m * .27}px "Rozha One", serif`; c.lineJoin = 'round'; c.lineWidth = S.m * .035; c.strokeStyle = '#7a1206'; c.strokeText('SIX!', 0, 0); c.fillStyle = '#ffd23f'; c.fillText('SIX!', 0, 0); c.restore(); }
    },
    info: () => ({ used: slots.length, N, name, locked: slots.filter(q => LK[q.i]).length })
  };
  return me;
})();
