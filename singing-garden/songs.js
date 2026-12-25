// Ready songs. Traditional and out-of-copyright melodies, plus three written for this page.
// n: "note:beats" ("." = rest). ch: one chord per bar. bar: beats per bar, up: pickup beats before bar 1.
const SONGS = [
  { name: 'Jingle Bells', tag: 'Christmas', bpm: 176, bar: 4, up: 0, beat: 'pop', inst: 'Bells', ch: 'C C C C F C D G C C C C F C G C',
    n: 'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4',
    w: 'Jin- gle bells Jin- gle bells Jin- gle all the way Oh what fun it is to ride in a one horse o- pen sleigh Hey Jin- gle bells Jin- gle bells Jin- gle all the way Oh what fun it is to ride in a one horse o- pen sleigh' },
  { name: 'Happy Birthday', tag: 'Birthday', bpm: 116, bar: 3, up: 1, beat: 'waltz', inst: 'Guitar', ch: 'F C C F F A# C F',
    n: 'C4:.75 C4:.25 D4:1 C4:1 F4:1 E4:2 C4:.75 C4:.25 D4:1 C4:1 G4:1 F4:2 C4:.75 C4:.25 C5:1 A4:1 F4:1 E4:1 D4:1 A#4:.75 A#4:.25 A4:1 F4:1 G4:1 F4:3',
    w: 'Hap- py birth- day to you Hap- py birth- day to you Hap- py birth- day my dear friend Hap- py birth- day to you' },
  { name: 'We Wish You a Merry Christmas', tag: 'Christmas', bpm: 156, bar: 3, up: 1, beat: 'waltz', inst: 'Santoor', ch: 'G C A D B Em D G G D C D G G D G',
    n: 'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 D4:1 G4:1 G4:1 G4:1 F#4:2 F#4:1 G4:1 F#4:1 E4:1 D4:2 A4:1 B4:1 A4:.5 A4:.5 G4:.5 G4:.5 D5:1 D4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2',
    w: 'We wish you a mer- ry Christ- mas We wish you a mer- ry Christ- mas We wish you a mer- ry Christ- mas and a hap- py new year Good ti- dings we bring to you and your kin We wish you a mer- ry Christ- mas and a hap- py new year' },
  { name: 'Auld Lang Syne', tag: 'New Year', bpm: 100, bar: 4, up: 1, beat: 'soft', inst: 'Guitar', ch: 'F C F A# F C A# F F C F A# F C A# F',
    n: 'C4:1 F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 D5:1 C5:1.5 A4:.5 A4:1 C5:1 D5:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3' },
  { name: 'Silent Night', tag: 'Christmas', bpm: 92, bar: 3, up: 0, beat: 'none', inst: 'Bells', ch: 'C C C C G G C C F F C C F F C C G G C C C G C',
    n: 'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3' },
  { name: 'Monsoon Love', tag: 'Filmi romance, original', bpm: 88, bar: 4, up: 0, beat: 'soft', inst: 'Flute', ch: 'Am G G Am F C E Am',
    n: 'A4:1 C5:1 E5:2 D5:1 C5:.5 D5:.5 B4:2 G4:1 B4:1 D5:2 C5:1 B4:.5 C5:.5 A4:2 F4:1 A4:1 C5:1.5 D5:.5 E5:1 D5:1 C5:2 B4:1 C5:.5 D5:.5 B4:1 G#4:1 A4:4' },
  { name: 'Dhol Dhamaka', tag: 'Bhangra, original', bpm: 112, bar: 4, up: 0, beat: 'dhol', inst: 'Santoor', ch: 'G C D G G C D G',
    n: 'G4:.5 G4:.5 B4:.5 C5:.5 D5:1 D5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 G4:1 A4:.5 A4:.5 B4:.5 C5:.5 B4:1 A4:1 G4:.5 A4:.5 B4:.5 A4:.5 G4:2 D5:.5 D5:.5 E5:.5 D5:.5 C5:1 B4:1 C5:.5 C5:.5 D5:.5 C5:.5 B4:1 A4:1 G4:.5 B4:.5 A4:.5 C5:.5 B4:.5 D5:.5 C5:.5 A4:.5 G4:2 G4:2' },
  { name: 'Midnight Drop', tag: 'EDM, original', bpm: 126, bar: 4, up: 0, beat: 'edm', inst: 'Synth', ch: 'Em C G D Em C G Em',
    n: 'E5:.75 B4:.75 G4:.5 A4:.75 B4:.75 D5:.5 E5:.75 B4:.75 G4:.5 F#4:.75 G4:.75 A4:.5 B4:.75 G4:.75 D4:.5 G4:.75 A4:.75 B4:.5 A4:1.5 G4:.5 F#4:1 D4:1 E5:.75 B4:.75 G4:.5 A4:.75 B4:.75 D5:.5 E5:.75 B4:.75 G4:.5 F#4:.75 G4:.75 A4:.5 B4:.75 D5:.75 B4:.5 A4:.75 G4:.75 F#4:.5 E4:4' },
  { name: 'Ode to Joy', tag: 'Beethoven', bpm: 126, bar: 4, up: 0, beat: 'pop', inst: 'Guitar', ch: 'C G C G C G C C',
    n: 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2' },
  { name: 'Für Elise', tag: 'Beethoven', bpm: 150, bar: 3, up: 1, beat: 'none', inst: 'Santoor', ch: '- Am E Am - Am E Am',
    n: 'E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 G#4:.5 B4:.5 C5:1.5 E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 C5:.5 B4:.5 A4:3' },
  { name: 'Canon in D', tag: 'Pachelbel', bpm: 104, bar: 2, up: 0, beat: 'soft', inst: 'Guitar', ch: 'D A Bm F#m G D G A D A Bm F#m G D G A D',
    n: 'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:1 F#5:1 C#5:1 E5:1 B4:1 D5:1 A4:1 C#5:1 G4:1 B4:1 F#4:1 A4:1 G4:1 B4:1 A4:1 C#5:1 D5:2' },
  { name: 'Deck the Halls', tag: 'Christmas', bpm: 168, bar: 4, up: 0, beat: 'pop', inst: 'Santoor', ch: 'F F C F F F C F C F C C F F A# F',
    n: 'C5:1.5 A#4:.5 A4:1 G4:1 F4:1 G4:1 A4:1 F4:1 G4:.5 A4:.5 A#4:.5 G4:.5 A4:1.5 G4:.5 F4:1 E4:1 F4:2 C5:1.5 A#4:.5 A4:1 G4:1 F4:1 G4:1 A4:1 F4:1 G4:.5 A4:.5 A#4:.5 G4:.5 A4:1.5 G4:.5 F4:1 E4:1 F4:2 G4:1.5 A4:.5 A#4:1 G4:1 A4:1.5 A#4:.5 C5:1 G4:1 A4:.5 B4:.5 C5:1 D5:.5 E5:.5 F5:1 E5:1 D5:1 C5:2 C5:1.5 A#4:.5 A4:1 G4:1 F4:1 G4:1 A4:1 F4:1 D5:.5 D5:.5 D5:.5 D5:.5 C5:1.5 A#4:.5 A4:1 G4:1 F4:2' },
  { name: 'Twinkle Twinkle', tag: 'For kids', bpm: 116, bar: 4, up: 0, beat: 'soft', inst: 'Bells', ch: 'C F F G C G C G C F F G',
    n: 'C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2' }
];
{ const PC = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  for (const s of SONGS) { let b = 0; s.notes = s.n.split(' ').map(q => { const [p, l] = q.split(':'), o = { b, len: +l, m: PC[p.slice(0, -1)] + 12 * (+p.slice(-1) + 1) }; b += +l; return o; }); s.beats = b; if (s.w) s.w.split(' ').forEach((x, i) => s.notes[i] && (s.notes[i].w = x));
    s.chords = s.ch.split(' ').map((c, i) => c === '-' ? null : { b: s.up + i * s.bar, r: PC[c.replace('m', '')], min: c.endsWith('m') }).filter(Boolean); if (s.w) { let l = 0, c = 0; for (const n of s.notes) { const w = n.w || ''; if (c > 8 || (c >= 6 && w === 'and') || (c >= 3 && /^[A-Z]/.test(w) && w !== 'Christ-')) { l++; c = 0; } n.line = l; c++; } } s.pitches = [...new Set(s.notes.map(n => n.m))].sort((a, z) => a - z); } }
