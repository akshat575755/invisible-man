// two friends fighting over a board. White is the hot-headed one, black is the cheeky one.
// every line belongs to the piece that moved or fell, and the other one answers back
import { Sfx } from './sfx.js';
window.VPACK = (n, d) => { const V = window.VOICE ||= { w: {}, b: {} }; for (const c of 'wb') Object.assign(V[c], d[c]); };
const PACK = {start:0,mp:1,rp:1,mn:2,rn:2,mb:2,rb:2,tp:3,lp:3,mq:4,rq:4,ck:4,ic:4,tn:5,ln:5,sp:5,tease:5,tb:6,lb:6,sn:6,sb:6,tq:7,lq:7,qq:7,tr:8,lr:8,sr:8,mr:8,rr:8,mk:9,rk:9,mc:9,idle:9,win:9,lose:9};
const COUNT = { w: { mp: 4, mn: 2, mb: 2, mr: 2, mq: 2, mk: 2, mc: 1, tp: 3, tn: 2, tb: 2, tr: 2, tq: 2, sn: 1, sr: 1, sp: 1, sb: 1, qq: 1, lp: 2, lb: 1, lr: 1, lq: 2, rp: 2, rn: 1, rb: 1, rr: 1, rq: 1, rk: 1, ck: 3, ic: 2, win: 1, lose: 1, start: 1, ln: 1, tease: 1, idle: 1 }, b: { tp: 3, tn: 2, tb: 2, tr: 2, tq: 2, sn: 1, sr: 1, sp: 1, sb: 1, qq: 1, lp: 2, ln: 1, lb: 1, lr: 1, lq: 2, rp: 2, rn: 1, rb: 1, rr: 1, rq: 1, rk: 1, ck: 2, ic: 2, win: 1, lose: 1, start: 1, tease: 1, idle: 1 } };
const roll = p => Math.random() < p, has = (c, k) => window.VOICE && VOICE[c] && VOICE[c][k];
// nobody repeats himself: a line is used once, then rests until many others have been heard. The next game starts where this one stopped
let used = {}, tickN = 1, game = new Set(); try { [used, tickN] = JSON.parse(localStorage.getItem('chessSaid')) || [{}, 1]; } catch {}
const REST = 16, find = (c, keys) => { let best = null; for (const k of keys) for (let n = 0; n < (COUNT[c][k] || 0); n++) { const id = c + k + n, t = (used[id] || 0) + Math.random() * .5, v = [game.has(id) ? 1e6 + t : t, id, c, k, n]; if (!best || v[0] < best[0]) best = v; } return best && { id: best[1], line: [best[2], best[3], best[4]], fresh: !game.has(best[1]), rested: tickN - (used[best[1]] || -99) > REST }; };
const mark = x => { used[x.id] = tickN++; game.add(x.id); try { localStorage.setItem('chessSaid', JSON.stringify([used, tickN])); } catch {} return x.line; };
// a talks first, b may answer. If one of them has nothing new to say, the other one speaks instead
const duo = (a, b, p) => { const x = a && find(...a), y = b && find(...b), out = []; if (x && x.fresh) out.push(mark(x)); if (y && y.fresh && (!out.length || roll(p))) out.push(mark(y)); if (!out.length) { const z = [x, y].filter(q => q && q.rested).sort((m, n) => (used[m.id] || 0) - (used[n.id] || 0))[0]; if (z) out.push(mark(z)); } return out; };
export const fresh = () => { game = new Set(); return [mark(find('w', ['start'])), mark(find('b', ['start']))]; }, idle = () => { const x = find('w', ['idle']), y = find('b', ['idle']); return x.fresh ? [mark(x), ...(y.fresh ? [mark(y)] : [])] : []; };
export function script(m, o) {
  const me = m.color, you = me === 'w' ? 'b' : 'w', v = m.captured, p = m.piece;
  if (o.mate) return [[me, 'win', 0], [you, 'lose', 0]]; if (o.draw) return [];
  if (v) {
    // special lines go first when they fit: queen takes queen, a pawn taking something big, the horse, the elephant, the camel
    const sp = p === 'q' && v === 'q' ? 'qq' : p === 'p' && v !== 'p' ? 'sp' : 'nrb'.includes(p) ? 's' + p : null, s = sp && find(me, [sp]), keys = s && s.fresh && (sp === 'qq' || sp === 'sp' || roll(.6)) ? [sp] : ['t' + v];
    const out = duo([me, keys], [you, o.check && roll(.6) ? ['ic'] : ['l' + v]], .8), t = find(me, ['tease']); if (me === 'b' && v !== 'p' && !o.check && out.length < 3 && t && t.fresh && roll(.3)) out.push(mark(t)); return out;
  }
  if (o.check) return duo([me, ['ck']], [you, ['ic']], .9); if (/[kq]/.test(m.flags)) return duo(me === 'w' ? [me, ['mc']] : null, [you, ['rk']], .5);
  if (me === 'w') return duo([me, ['m' + p]], [you, ['r' + p]], p === 'p' ? .4 : .65);
  // the cheeky one has no lines of his own for a quiet move, so the angry one comments, with a few spare lines in between
  const x = find('w', ['r' + p]); if (x.fresh) return [mark(x)]; const z = roll(.5) ? find('w', ['idle', 'tease']) : find('b', ['idle', 'tease']); return z.fresh ? [mark(z)] : x.rested ? [mark(x)] : [];
}
export const Voice = { src: null, until: 0, onsay: null, id: 0, log: [],
  // the voices come in ten small packs. The ones a game needs first arrive first, and a line that is needed now jumps the queue
  packs: {}, load(n = 10) { this.want = Math.max(this.want || 0, n); this.next(); }, next() { if (this.going) return; for (let i = 0; i < this.want; i++) if (!this.packs[i]) { this.going = 1; this.pack(i).then(() => { this.going = 0; this.next(); }); return; } },
  pack(i) { return this.packs[i] ||= new Promise(r => { const s = document.createElement('script'); s.src = `v${i}.js`; s.onload = () => r(true); s.onerror = () => { setTimeout(() => { this.packs[i] = null; }, 3000); r(false); }; document.head.append(s); }); },
  async have(c, k, ms) { if (has(c, k)) return true; if (PACK[k] === undefined) return false; await Promise.race([this.pack(PACK[k]), new Promise(r => setTimeout(r, ms))]); return !!has(c, k); },
  stop() { if (this.src) { const { s, g } = this.src, t = Sfx.c.currentTime; try { g.gain.setTargetAtTime(0, t, .03); s.stop(t + .15); } catch {} this.src = null; } this.until = 0; this.id++; },
  async act(lines) { this.stop(); const id = this.id; this.until = performance.now() + lines.length * 2600; for (let i = 0; i < lines.length; i++) { const [c, k, n] = lines[i]; if (!await this.have(c, k, i ? 900 : 2200)) { if (id !== this.id) return; continue; } if (id !== this.id) return; const ok = await this.one(c, k, n, id); if (id !== this.id) return; if (ok && i < lines.length - 1) await new Promise(r => setTimeout(r, 110)); if (id !== this.id) return; } this.until = 0; this.onsay && this.onsay(null); },
  async one(c, k, n, id) { if (!Sfx.ok || !VOICE[c][k][n]) return false; this.log.push(c + k + n); let b; try { b = await new Promise((r, j) => { const q = Sfx.c.decodeAudioData(Uint8Array.from(atob(VOICE[c][k][n]), x => x.charCodeAt(0)).buffer, r, j); q && q.catch && q.catch(j); }); } catch { return false; } if (id !== this.id || !Sfx.ok) return false;
    const a = Sfx.c, s = a.createBufferSource(), g = a.createGain(), t = a.currentTime; s.buffer = b; s.playbackRate.value = .97 + Math.random() * .06; g.gain.value = 1.45; s.connect(g); g.connect(Sfx.main); s.start(t + .01); this.src = { s, g }; Sfx.duck(b.duration); this.onsay && this.onsay(c); return new Promise(r => { s.onended = () => { if (this.src && this.src.s === s) this.src = null; r(true); }; setTimeout(() => r(true), b.duration * 1000 + 400); }); } };
