// Air strings: pull a string between two fingers, let go, strum it. Longer = lower. Or load a ready song.
MODES.strings = (() => {
  let L = [], mine = null, pend = new Map(), pair = null, inst = 'Guitar', loop = [], rec = 0, song = null, Q = [], hint = 0;
  const HUE = ['#ffb02e', '#ff7a45', '#ffd86b', '#ff5d73', '#f7f2d8', '#8ff0c8', '#58d0ff'], INST = ['Guitar', 'Santoor', 'Bells', 'Synth'];
  const U = (x, y) => [(x - S.cx) / S.m, (y - S.cy) / S.m], X = p => S.cx + p[0] * S.m, Y = p => S.cy + p[1] * S.m;
  const deg = (a, b) => clamp(Math.round(15 - Math.hypot(a[0] - b[0], a[1] - b[1]) * 15.5), 0, 14), later = (t, f) => Q.push({ t, f });
  const str = (a, b, m) => { const d = deg(a, b); return { a, b, d, m, amp: 0, ph: 0, at: .5, hue: HUE[d % 7], w: 7 - d * .3 }; };
  const mk = (a, b) => { const s = str(a, b); L.push(s); if (L.length > 24) L.shift(); return s; };
  for (let i = 0; i < 6; i++) mk([-.42 + i * .035, -.3 + i * .115], [.42 - i * .075, -.36 + i * .115]);
  const buzz = (s, v, at = .5) => { s.amp = Math.min(1.2, s.amp * .4 + v); s.at = clamp(at, .08, .92); };
  const ring = (s, v, t, len) => s.m ? Snd.play(s.m, v * .6, inst, t, len) : Snd.note(s.d, v * .6, inst, t, len);
  function hit(s, v, at = .5) {
    if (song && song.play) { if (s !== song.map.get(song.s.notes[song.i].m) || Snd.now - song.hitAt < .09) return; const n = song.s.notes[song.i], c = song.s.chords.find(c => c.b >= n.b && c.b < n.b + n.len - .01); song.hitAt = Snd.now; buzz(s, v, at); ring(s, Math.max(v, .7), 0, n.len * 60 / song.s.bpm); if (c) Snd.chord(c, Snd.now, .17); if (++song.i >= song.s.notes.length) { say(`You played ${song.s.name}!`, 3500); song.i = 0; } return; }
    buzz(s, v, at); ring(s, v); if (rec && Snd.beat) { const sd = 15 / Snd.bpm, k = Math.round((Snd.now - rec) / sd); loop.push({ k: ((k % 32) + 32) % 32, s, v, new: k }); }
  }
  function cross(x1, y1, x2, y2, s) { const a = [X(s.a), Y(s.a)], b = [X(s.b), Y(s.b)], dx = b[0] - a[0], dy = b[1] - a[1], ex = x2 - x1, ey = y2 - y1, D = ex * dy - ey * dx; if (Math.abs(D) < 1e-6) return null; const t = ((a[0] - x1) * dy - (a[1] - y1) * dx) / D, u = ((a[0] - x1) * ey - (a[1] - y1) * ex) / D; return t > 0 && t <= 1 && u >= 0 && u <= 1 ? u : null; }
  const strum = p => { const v = clamp(.3 + Math.hypot(p.x - p.px, p.y - p.py) / 45, .3, 1), was = song && song.i; for (const s of L) { const u = cross(p.px, p.py, p.x, p.y, s); if (u !== null) hit(s, v, u); if (song && song.i !== was) break; } };
  const tap = p => { let b = null, bd = 20, bu = .5; for (const s of L) { const ax = X(s.a), ay = Y(s.a), dx = X(s.b) - ax, dy = Y(s.b) - ay, u = clamp(((p.x - ax) * dx + (p.y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(p.x - ax - dx * u, p.y - ay - dy * u); if (d < bd) { bd = d; b = s; bu = u; } } if (b) hit(b, .7, bu); };
  const downs = k => [...P.values()].filter(p => p.down && p.kind === k), two = p => p.kind === 'touch' || p.kind === 'ghost';
  Snd.onStep = (st, at) => { if (mode !== MODES.strings) return; if (st % 16 === 0 && !rec) rec = at; const now = (st % 16) * 2; for (const e of loop) for (const h of [0, 1]) if (e.k === now + h && L.includes(e.s) && at - rec > e.new * 15 / Snd.bpm + .1) { const tt = at + h * 15 / Snd.bpm; ring(e.s, e.v * .8, tt); later(tt, () => buzz(e.s, e.v * .7)); } };

  function load(s, play) {       // one string per pitch, longest and lowest on top
    if (!song) mine = L; Snd.beat = false; loop = []; rec = 0; Q = []; pend.clear(); pair = null; inst = s.inst; const n = s.pitches.length, map = new Map(), h = Math.min(.8, .13 * n), y0 = -h / 2 - .03;
    L = s.pitches.map((m, i) => { const u = n > 1 ? i / (n - 1) : 0, y = y0 + h * u, q = str([-.44 + u * .1, y + .02], [.44 - u * .2, y - .03], m); q.hue = HUE[i % 7]; q.w = 7 - u * 3.4; map.set(m, q); return q; });
    song = { s, map, play, i: 0, t0: 0, sent: 0, sc: 0, sg: 0, hitAt: 0, cur: -1 }; if (play) say('Hit the glowing string'); else say('');
  }
  function back() { if (song) { song = null; L = mine || []; Q = []; } }
  function runSong() {
    const g = song, q = 60 / g.s.bpm, now = Snd.now; if (!Snd.live) return; if (!g.t0) { g.t0 = now + .5; g.sent = g.sc = g.sg = 0; g.cur = -1; }
    const B = (now + .2 - g.t0) / q, N = g.s.notes;
    while (g.sent < N.length && N[g.sent].b < B) { const n = N[g.sent], i = g.sent++, t = g.t0 + n.b * q, s = g.map.get(n.m); ring(s, .95, t, n.len * q); later(t, () => { buzz(s, .9, .5); g.cur = i; }); }
    while (g.sc < g.s.chords.length && g.s.chords[g.sc].b < B) { const c = g.s.chords[g.sc++]; if (c.b < g.s.beats) Snd.chord(c, g.t0 + c.b * q, .2); }
    while (g.sg / 2 + g.s.up < Math.min(B, g.s.beats)) { Snd.groove(g.s.beat, g.sg, g.s.bar, g.t0 + (g.sg / 2 + g.s.up) * q); g.sg++; }
    if (now > g.t0 + (g.s.beats + 3) * q) g.t0 = 0;
  }
  const pickAt = s => [lerp(X(s.a), X(s.b), .5), lerp(Y(s.a), Y(s.b), .5)];
  return {
    title: 'Air strings', how: () => song ? (song.play ? `${song.s.name}: hit each glowing string and you are playing it.` : `Now playing ${song.s.name}. Sing along, or play it yourself.`) : Hand.on ? 'Pinch, pull and let go to hang a string. Open your hand and strum.' : matchMedia('(pointer:coarse)').matches ? 'Pull a string with two fingers. Swipe one finger to play. Or pick a ready song.' : 'Drag to hang a string. Move across the strings to play. Or pick a ready song.',
    enter() { rec = 0; }, leave() { Snd.beat = false; pend.clear(); pair = null; back(); },
    tools: () => [{ t: 'Songs', hot: true, f() { openSongs(); } },
      ...(song ? [] : SONGS.slice(0, 1).map(q => ({ t: q.name, f() { load(q, false); } }))),
      ...(song ? [{ t: 'Listen', on: !song.play, f() { load(song.s, false); } }, { t: 'Play it myself', on: song.play, f() { load(song.s, true); } }, { t: 'My guitar', f: back }] : [{ t: 'Reset', f() { L = []; loop = []; rec = 0; hint = 0; } }, { t: 'Undo', f() { L.pop(); } }]),
      ...INST.map(k => ({ t: k, on: inst === k, f() { inst = k; if (!song) L.slice(0, 6).forEach((s, i) => { Snd.live && ring(s, .6, Snd.now + i * .07); later(Snd.now + i * .07, () => buzz(s, .6)); }); } })),
      ...(song ? [] : [...Object.keys(SCALES).map(k => ({ t: k, on: Snd.scale === k, f() { Snd.scale = k; } })), { t: Snd.beat ? 'Stop beat' : 'Add beat', on: Snd.beat, f() { Snd.unlock(); Snd.beat = !Snd.beat; rec = 0; loop = []; if (Snd.beat) say('Play along. Whatever you strum keeps repeating.'); } }])],
    hello() { if (!song) L.slice(0, 6).forEach((s, i) => { const t = Snd.now + .05 + i * .08; ring(s, .7, t); later(t, () => buzz(s, .7)); }); },
    empty() { back(); inst = 'Guitar'; L = []; mine = null; loop = []; rec = 0; hint = 0; Snd.beat = false; pend.clear(); pair = null; say(''); }, load, back, goal: () => song && song.map.get(song.s.notes[song.i].m),
    down(p) {
      if (song) { if (song.play || two(p)) tap(p); return; }
      if (two(p)) { const d = downs(p.kind); if (d.length === 2) pair = { a: d[0], b: d[1] }; else if (d.length === 1) tap(p); return; }
      const o = p.kind === 'hand' && downs('hand').find(q => q !== p); if (o) { pend.delete(o.id); pair = { a: o, b: p }; } else pend.set(p.id, { x: p.x, y: p.y });
    },
    move(p) { if (pair && (pair.a === p || pair.b === p)) return; if (!song && p.down && !two(p)) return; if (song && !song.play && !p.down) return; strum(p); },
    up(p) {
      if (song) return; let a, b; if (pair && (pair.a === p || pair.b === p)) { a = U(pair.a.x, pair.a.y); b = U(pair.b.x, pair.b.y); const o = pair.a === p ? pair.b : pair.a; o.px = o.x; o.py = o.y; pair = null; pend.delete(o.id); }
      else { const s = pend.get(p.id); pend.delete(p.id); if (!s) return; a = U(s.x, s.y); b = U(p.x, p.y); }
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > .1) hit(mk(a, b), .8); else if (!two(p)) tap(p);
    },
    frame(dt, t) {
      Snd.tick(); if (song && !song.play) runSong(); const nowA = Snd.now; Q = Q.filter(e => e.t > nowA ? true : (e.f(), false)); const c = ctx, K = 34;
      const line = (x1, y1, x2, y2, amp, ph, at, col, w, dim = 1) => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; c.globalAlpha = dim; c.beginPath(); for (let i = 0; i <= K; i++) { const u = i / K, e = u < at ? u / at : (1 - u) / (1 - at), o = (Math.sin(u * Math.PI) * .6 + e * .4) * Math.sin(ph) * amp * 26 + Math.sin(u * TAU * 1.5) * Math.sin(ph * 1.63) * amp * 9; c[i ? 'lineTo' : 'moveTo'](x1 + dx * u + nx * o, y1 + dy * u + ny * o); } c.lineCap = 'round'; c.strokeStyle = 'rgba(0,20,20,.35)'; c.lineWidth = w + 5; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); if (amp > .05) { c.globalAlpha = Math.min(.45, amp * .5); c.lineWidth = w + 16 * amp; c.stroke(); } c.globalAlpha = dim; for (const [x, y] of [[x1, y1], [x2, y2]]) { c.fillStyle = '#032425'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 5.5, 0, TAU); c.fill(); } c.globalAlpha = 1; };
      const goal = song && song.play ? song.map.get(song.s.notes[song.i].m) : null;
      for (const s of L) { s.amp *= Math.exp(-dt * 2.3); s.ph += dt * (34 + s.d * 3); if (s === goal) { c.lineCap = 'round'; c.strokeStyle = '#fff'; c.globalAlpha = .3 + .22 * Math.sin(t * 7); c.lineWidth = 30; c.beginPath(); c.moveTo(X(s.a), Y(s.a)); c.lineTo(X(s.b), Y(s.b)); c.stroke(); c.globalAlpha = 1; } line(X(s.a), Y(s.a), X(s.b), Y(s.b), s.amp, s.ph, s.at, s.hue, s.w, goal && s !== goal ? .4 : 1); }
      if (song && !song.play && song.t0) {       // the pick hops to each string in time
        const g = song, N = g.s.notes, q = 60 / g.s.bpm, b = (nowA - g.t0) / q; let i = N.findIndex(n => n.b > b); if (i < 0) i = N.length; const A = N[Math.max(0, i - 1)], Z = N[Math.min(N.length - 1, i)], a = pickAt(g.map.get(A.m)), z = pickAt(g.map.get(Z.m)), u = Z.b > A.b ? clamp((b - A.b) / (Z.b - A.b), 0, 1) : 0, e = u * u * (3 - 2 * u), x = lerp(a[0], z[0], e) + 34 * Math.sin(u * Math.PI), y = lerp(a[1], z[1], e) - 26 * Math.sin(u * Math.PI);
        c.save(); c.translate(x, y); c.rotate(.25 - .5 * u); c.fillStyle = '#fff'; c.strokeStyle = '#032425'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 17); c.bezierCurveTo(-9, 8, -20, -8, -12, -15); c.quadraticCurveTo(0, -21, 12, -15); c.bezierCurveTo(20, -8, 9, 8, 0, 17); c.fill(); c.stroke(); c.restore();
      }
      if (song && song.s.w) {        // words, five at a time
        const N = song.s.notes, i = Math.max(0, song.play ? song.i : song.cur), k = Math.floor(i / 6) * 6, ws = N.slice(k, k + 6).map(n => n.w || ''), sz = clamp(S.w * .062, 21, 34); c.font = `700 ${sz}px Mukta, sans-serif`; c.textAlign = 'left'; const wd = ws.map(w => c.measureText(w + (w.endsWith('-') ? '' : ' ')).width); let x = S.cx - wd.reduce((a, b) => a + b, 0) / 2; const y = S.cy + S.m * .5; ws.forEach((w, j) => { c.fillStyle = k + j === i && (song.play || song.cur >= 0) ? '#ffb02e' : '#fff6dd'; c.fillText(w, x, y); x += wd[j]; });
      } else if (song && song.play) { c.fillStyle = '#fff6dd'; c.textAlign = 'center'; c.font = '700 20px Mukta, sans-serif'; c.fillText(`${song.i} of ${song.s.notes.length}`, S.cx, S.cy + S.m * .5); }
      const cur = []; if (pair) cur.push([pair.a.x, pair.a.y, pair.b.x, pair.b.y]); for (const [id, s] of pend) { const p = P.get(id); if (p) cur.push([s.x, s.y, p.x, p.y]); }
      for (const q of cur) { const d = deg(U(q[0], q[1]), U(q[2], q[3])); if (this.ld !== d) { this.ld = d; Snd.note(d, .16, inst); } line(...q, .12, t * 60, .5, HUE[d % 7], 7 - d * .3); } if (!cur.length) this.ld = -1;
      if (!L.length && !cur.length && !song) {    // empty guitar: a preview of two fingers making four strings, then playing them
        hint += dt; const T = hint % 7.2, rows = [[-.36, -.2, .38, -.24], [-.32, -.08, .32, -.12], [-.28, .04, .26, 0], [-.24, .16, .18, .12]], dot = (x, y) => { c.globalAlpha = .28; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); c.globalAlpha = .95; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); c.globalAlpha = 1; }, sy = T > 4.7 && T < 5.7 ? lerp(-.32, .24, (T - 4.7)) : null, fade = clamp((7.2 - T) / .5, 0, 1);
        rows.forEach((r, i) => { const u = clamp((T - .3 - i * 1.05) / .8, 0, 1); if (u <= 0) return; const e = .1 + .9 * u * u * (3 - 2 * u), mx = (r[0] + r[2]) / 2, my = (r[1] + r[3]) / 2, x1 = X([mx + (r[0] - mx) * e, 0]), y1 = Y([0, my + (r[1] - my) * e]), x2 = X([mx + (r[2] - mx) * e, 0]), y2 = Y([0, my + (r[3] - my) * e]), hit = T - 4.7 - (my + .32) / .56; line(x1, y1, x2, y2, hit > 0 ? Math.exp(-hit * 2.5) * .8 : .05, t * 50, .5, HUE[i], 7 - i, .75 * fade); if (u < 1) { dot(x1, y1); dot(x2, y2); } });
        if (sy !== null) dot(X([.02, 0]), Y([0, sy])); c.textAlign = 'center'; c.fillStyle = '#fff6dd'; c.font = `400 ${clamp(S.m * .072, 22, 40)}px "Rozha One", serif`; const touch = matchMedia('(pointer:coarse)').matches || window.FILM; c.fillText(T > 4.6 ? 'Then swipe to play them' : touch ? 'Pull with two fingers,' : 'Drag to pull a string,', S.cx, S.cy + S.m * .32); if (T <= 4.6) c.fillText('make as many as you like', S.cx, S.cy + S.m * .32 + clamp(S.m * .08, 25, 44));
      }
    },
    info: () => ({ strings: L.length, loop: loop.length, song: song && song.s.name, i: song && song.i, cur: song && song.cur })
  };
})();
