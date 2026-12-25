function tools() { const l = mode.tools(); $('tools').replaceChildren(...l.map(o => { const b = document.createElement('button'); b.textContent = o.t; if (o.hot) b.className = 'hot'; if (o.on !== undefined) b.setAttribute('aria-pressed', !!o.on); b.onclick = () => { Snd.unlock(); o.f(); tools(); }; return b; })); $('how').textContent = mode.how(); resize(); }
function open_(n) { if (mode) { for (const id of [...P.keys()]) drop(id); mode.leave && mode.leave(); } mode = MODES[n]; document.body.dataset.m = n; $('title').textContent = mode.title; say(''); resize(); mode.enter && mode.enter(); tools(); document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === n)); }
for (const m of Object.values(MODES)) m.camera = tools;
document.querySelectorAll('nav button').forEach(b => b.onclick = () => { Snd.unlock(); open_(b.dataset.go); });
if ($('cam')) $('cam').onclick = async () => { await Hand.start(); tools(); };
for (const e of ['touchend', 'click', 'keydown']) document.addEventListener(e, () => Snd.unlock(), { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden && Hand.on) Hand.stop(); });

// ---- dialogs
const openSongs = () => $('songs').showModal();
if ($('list')) $('list').replaceChildren(...SONGS.map(s => { const b = document.createElement('button'), t = document.createElement('span'), g = document.createElement('small'); t.textContent = s.name; g.textContent = s.tag; b.append(t, g); b.onclick = () => { Snd.unlock(); $('songs').close(); MODES.strings.load(s, false); tools(); }; return b; }));
document.querySelectorAll('dialog').forEach(d => { d.querySelector('[data-x]').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
const filmV = $('film') && $('film').querySelector('video');
if (filmV) $('banner').onclick = () => { if (mode.back) mode.back(); tools(); $('film').showModal(); filmV.currentTime = 0; filmV.play().catch(() => {}); };
if (filmV) $('film').addEventListener('close', () => filmV.pause());
if ($('nameBox')) $('nameBox').querySelector('form').onsubmit = async e => { e.preventDefault(); const w = $('word').value; $('nameBox').close(); $('word').blur(); try { await document.fonts.load('800 80px Mukta', w); } catch {} MODES.swords.word(w); };
if ($('file')) $('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); MODES.swords.photo(i); } catch { say('That photo could not be opened. Try a JPG or PNG.'); } URL.revokeObjectURL(u); };

// ---- save the sword picture as an image
async function savePicture() {
  const o = document.createElement('canvas'); o.width = glc.width; o.height = Math.round((S.h - S.top - S.bot + 24) * S.d); const y = Math.round((S.top - 12) * S.d), g = o.getContext('2d'), cs = getComputedStyle(document.body), r = g.createRadialGradient(o.width / 2, o.height / 2, 0, o.width / 2, o.height / 2, Math.hypot(o.width, o.height) / 2);
  r.addColorStop(0, cs.getPropertyValue('--bg').trim()); r.addColorStop(1, cs.getPropertyValue('--bg2').trim()); g.fillStyle = r; g.fillRect(0, 0, o.width, o.height); tick(0); g.drawImage(glc, 0, -y); g.drawImage(cv, 0, -y);
  const b = await new Promise(f => o.toBlob(f, 'image/png')), n = 'sword-art.png';
  try {
    const d = window.claude && claude.use ? await claude.use('downloads') : null; if (d) { await d.save({ filename: n, data: b }); return; }
    if (window.claude) throw 0; const f = new File([b], n, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  } catch (e) { if (!e || !/Abort|declin|cancel/i.test(e.name + e.message + e.code)) say('Saving is not available here. Take a screenshot instead.'); }
}

open_(MODES[location.hash.slice(1)] ? location.hash.slice(1) : MODES.strings ? 'strings' : 'swords');
if (document.fonts) document.fonts.ready.then(resize);
// ---- iPhones only allow sound after a clean tap (a swipe does not count), so the page opens with one
let quiet = 0;
async function wake(then) {
  Snd.unlock(); $('start').hidden = true; for (let i = 0; i < 20 && !Snd.live; i++) await new Promise(r => setTimeout(r, 50));
  if (!Snd.live) say('No sound yet. Turn the volume up and tap once more.', 5000); quiet = 0; then();
}
if ($('start')) {
  $('go').onclick = () => wake(() => { if (Snd.live) mode.hello && mode.hello(); }); $('goSong').onclick = () => wake(() => { openSongs(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Snd.c) Snd.c.resume().catch(() => {}); });
}
if ($('hand')) $('hand').onclick = () => { Snd.unlock(); mode.empty(); tools(); };
let last = 0; function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.034, (now - last) / 1000); last = now; if ($('start') && $('start').hidden && !document.hidden && !Snd.live) { quiet += dt; if (quiet > 2.5) { quiet = 0; $('go').textContent = 'Turn sound on'; $('start').hidden = false; } } else quiet = 0; if (window.HOLD || (filmV && $('film').open)) return; S.t += dt; tick(dt); }
function tick(dt) { Hand.tick(); ctx.setTransform(S.d, 0, 0, S.d, 0, 0); ctx.clearRect(0, 0, S.w, S.h); mode.frame(dt, S.t); Hand.draw(); }
requestAnimationFrame(frame);
