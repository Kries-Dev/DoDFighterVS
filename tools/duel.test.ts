// How good is the computer? It plays every fighter against simple human habits and against an older computer (OLD=path without .ts). Copy to test/ and run; OUT=/tmp/duel.txt N=2 WHO=...
import { it } from 'vitest'; import { writeFileSync } from 'fs';
import { CHARACTERS, HEROES } from '../src/sim/moves'; import { createMatch, step } from '../src/sim/sim'; import { think } from '../src/sim/ai'; import { reeling } from '../src/sim/brain'; import { Btn, type Fighter, type Match } from '../src/sim/types';
type Brain = (m: Match, f: Fighter, s: Record<string, number>) => number;
const near = (m: Match, f: Fighter) => { const o = m.fighters.find(q => q.team !== f.team && !q.summon)!, dx = o.x - f.x, dz = o.z - f.z; return { o, dx, ax: Math.abs(dx), az: Math.abs(dz), to: dx > 0 ? Btn.right : Btn.left, z: Math.abs(dz) > 6 ? (dz > 0 ? Btn.down : Btn.up) : 0 }; };
let HUMANS: Record<string, Brain> = {
  // walks up and hammers attack
  masher: (m, f) => { const { ax, az, to, z, o } = near(m, f); if (o.state === 'lie' || o.state === 'getup') return ax < 60 ? 0 : to | z; return ax < 72 && az < 15 ? (m.tick % 4 < 2 ? Btn.attack | (f.state === 'idle' ? to : 0) : 0) : to | z; },
  // runs in, run attack, then the string
  runner: (m, f) => { const { ax, az, to, z, dx } = near(m, f); if (f.state === 'run') return ax < 100 && az < 16 ? Btn.attack : f.face * dx < 0 ? to : z; if (ax < 72 && az < 15) return m.tick % 4 < 2 ? Btn.attack : 0; return ax > 110 && az < 30 ? (m.tick % 4 < 2 ? to : 0) : to | z; },
  // jumps in all the time
  jumper: (m, f) => { const { ax, az, to, z } = near(m, f); if (f.state === 'air') return ax < 70 ? (m.tick % 3 ? 0 : Btn.attack) : to; if (ax < 60 && az < 14) return m.tick % 4 < 2 ? Btn.attack : 0; return ax < 150 && az < 14 ? to | (m.tick % 3 ? 0 : Btn.jump) : to | z; },
  // guards, and answers after a blow has bounced off
  turtle: (m, f, s) => { const { ax, az, to, z, o } = near(m, f); const hot = o.state === 'move' && ax < 130 && az < 26; if (hot) { s.w = m.tick; return Btn.defend; } if (m.tick - (s.w ?? -99) < 26 && ax < 80 && az < 16) return m.tick % 4 < 2 ? Btn.attack : 0; return ax > 85 ? to | z : az > 10 ? z : m.tick % 60 < 20 ? (m.tick % 4 < 2 ? Btn.attack : 0) : 0; },
  // an experienced player: jumps in, steps through the depth into a D>J or whatever covers ground, strings in range, guards what he sees, and carries combos through (Kries on his own play, 2026-12-26)
  expert: (m, f, s) => {
    const { o, dx, ax, az, to, z } = near(m, f), rnd = (k: number) => ((Math.imul(m.tick * 7 + k * 131 + f.id * 17, 2654435761) >>> 0) % 1000) / 1000, sp = CHARACTERS[f.char].specials, keys = (k: string) => { const d = { F: to, U: Btn.up, D: Btn.down, J: Btn.jump }[k[1]]!; s.q = 128 * d + 16384 * (k[2] === 'A' ? Btn.attack : Btn.jump); return Btn.defend; };
    if (s.q) { if (m.tick % 2) return 0; const q = s.q; s.q = Math.floor(q / 128); return q % 128; }
    if (reeling(f)) { s.plan = 0; return Btn.defend; } if (m.tick % 2 === 1 && f.state !== 'run' && !s.plan) return 0;
    if (reeling(o) && f.state === 'move' && f.landed) { const up = sp.DUA ? 'DUA' : 'DFA', low = f.mp > 90; if (f.move === 'slash2' && low && s.used !== o.id * 1e6 + 1) { s.used = o.id * 1e6 + 1; return keys(up); } return m.tick % 4 < 2 ? Btn.attack : 0; }
    if (!reeling(o)) s.used = 0; if (reeling(o)) return ax < 85 ? (m.tick % 4 < 2 ? Btn.attack | to : 0) : to | z;
    if (o.state === 'move' && o.t >= 6 && ax < 150 && az < 28 && !o.landed && rnd(1) < 0.8) { s.g = m.tick + 8; } if (m.tick < (s.g ?? 0)) return Btn.defend | to; if (s.g && m.tick < s.g + 14 && ax < 80 && az < 16) return m.tick % 4 < 2 ? Btn.attack : 0;
    if (f.state === 'air') return ax < 95 && f.vy < 5 ? Btn.attack : to; if (o.state === 'lie' || o.state === 'getup') return ax < 95 ? (dx > 0 ? Btn.left : Btn.right) : 0;
    if (!s.plan || m.tick > s.until) { const r = rnd(2); s.plan = r < 0.4 ? 1 : r < 0.72 ? 2 : 3; s.until = m.tick + 45; s.side = rnd(3) < 0.5 ? 1 : -1; }
    if (ax < 72 && az < 15 && s.plan !== 2) return m.tick % 4 < 2 ? Btn.attack | (f.state === 'idle' ? to : 0) : 0;
    if (s.plan === 1) { if (ax < 150 && ax > 60 && az < 20) { return m.tick % 4 < 2 ? Btn.jump | to : to; } return to | z; }
    if (s.plan === 2) { if (m.tick < s.until - 26) return (ax > 150 ? to : 0) | (s.side > 0 ? Btn.up : Btn.down); if (az < 13 && ax < 200) { s.plan = 0; return keys(sp.DFJ ? 'DFJ' : 'DFA'); } return z | (ax > 170 ? to : 0); }
    return to | z;
  },
  // string, and out of it whatever special there is
  special: (m, f, s) => { const { ax, az, to, z, o } = near(m, f); if (s.q) { const q = s.q; if (m.tick % 2) return 0; s.q = Math.floor(q / 128); return q % 128; } const keys = Object.keys(CHARACTERS[f.char].specials), go = (k: string) => { const d = { F: to, U: Btn.up, D: Btn.down, J: Btn.jump }[k[1]]!; s.q = Btn.defend + 128 * d + 16384 * (k[2] === 'A' ? Btn.attack : Btn.jump); return 0; };
    if (f.state === 'move' && f.landed && o.state === 'hurt' && f.move === 'slash2') return go(keys[Math.floor(m.tick / 7) % keys.length]); if (o.state === 'lie' || o.state === 'getup') return ax < 60 ? 0 : to | z; if (ax > 150 && ax < 300 && az < 12 && m.tick % 50 < 2) return go('DFA'); return ax < 72 && az < 15 ? (m.tick % 4 < 2 ? Btn.attack : 0) : to | z; },
};
const N = Number(process.env.N ?? 1), WHO = process.env.WHO?.split(',') ?? [...HEROES, 'ironhide', 'urrbot', 'dss', 'benniwr', 'eisomarto', 'keentitan'];
it('duel', async () => {
  if (process.env.HUMANS !== undefined) HUMANS = Object.fromEntries(Object.entries(HUMANS).filter(([k]) => process.env.HUMANS!.split(',').includes(k)));
  const old = process.env.OLD ? (await import(/* @vite-ignore */ process.env.OLD)).think as Brain : null, LV = Number(process.env.LEVEL ?? 3), foes = process.env.FOES?.split(',') ?? HEROES, level = (n: number): Brain => (m, f) => { m.level = n; const b = think(m, f); m.level = LV; return b; }, brains: [string, Brain][] = [...Object.entries(HUMANS), ...(process.env.VS?.split(',').map(n => [`level ${n}`, level(Number(n))] as [string, Brain]) ?? []), ...(old ? [['old', old] as [string, Brain]] : [])]; let o = `${''.padEnd(10)}${brains.map(b => b[0].padStart(9)).join('')}\n`; const sum = brains.map(() => [0, 0]);
  for (const who of WHO) { o += who.padEnd(10); for (const [i, [, brain]] of brains.entries()) { let w = 0, n = 0; for (const foe of foes) for (let k = 0; k < N; k++) { const m = createMatch([{ char: foe, team: 0, cpu: false }, { char: who, team: 1, cpu: true }], 31 + k * 97 + foes.indexOf(foe) * 7), s = {}; m.level = LV; for (let t = 0; t < 3600 && m.winner === -1; t++) step(m, { 1: brain(m, m.fighters[0], s) });
      const [a, b] = m.fighters; w += m.winner === 1 ? 1 : m.winner === -1 ? (b.hp / CHARACTERS[b.char].hp > a.hp / CHARACTERS[a.char].hp ? 1 : 0) : 0; n++; } sum[i][0] += w; sum[i][1] += n; o += `${Math.round((100 * w) / n)}%`.padStart(9); } o += '\n'; }
  o += 'all       ' + sum.map(([w, n]) => `${Math.round((100 * w) / n)}%`.padStart(9)).join('') + '\n'; writeFileSync(process.env.OUT ?? '/tmp/duel.txt', o);
}, 3000000);
