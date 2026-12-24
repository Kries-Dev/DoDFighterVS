// The best combos the rules allow, by search: node_modules/.bin/vitest run tools/combos.test.ts (WHO=sjo,cod1eh MP=500 to choose). No walls within reach.
import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { CHARACTERS, HEROES } from '../src/sim/moves';
import { cloneMatch, createMatch, step } from '../src/sim/sim';
import { Btn, type Match } from '../src/sim/types';
const F = Btn.right, SEQ: Record<string, number> = { DFA: F, DUA: Btn.up, DDA: Btn.down, DFJ: F, DUJ: Btn.up, DDJ: Btn.down, DJA: Btn.jump };
const busy = ['hurt', 'fall', 'wall', 'held', 'dizzy'], WIDE = 1e6;
interface Node { m: Match; path: string[]; dmg: number; mp: number; free: boolean }
function tryIt(n: Node, token: string): Node | null {
  const m = cloneMatch(n.m), [a, o] = m.fighters, hp0 = o.hp; let free = n.free, hit = hp0 < 5000, mp = n.mp, spent = a.mp;
  const go = (b: number, k: number) => { for (let i = 0; i < k && !free; i++) { step(m, { 1: b }); if (a.mp < spent) mp += spent - a.mp; spent = a.mp; if (o.hp < 5000) hit = true; if (hit && !busy.includes(o.state)) free = true; } };
  const toward = o.x > a.x ? F : Btn.left;
  if (token === 'a') { go(Btn.attack, 1); go(0, 3); }
  else if (token === 'ua') { go(Btn.attack | Btn.up, 1); go(0, 3); }
  else if (token === '.') go(0, 3); else if (token === '>') go(toward, 4); else if (token === 'run') { go(toward, 1); go(0, 1); go(toward, 5); }
  else if (token === 'ja') { go(Btn.jump | toward, 1); go(toward, 7); go(Btn.attack, 1); go(0, 3); }
  else { const way = SEQ[token] === F ? toward : SEQ[token]; go(Btn.defend, 1); go(0, 1); go(way, 1); go(0, 1); go(token[2] === 'A' ? Btn.attack : Btn.jump, 1); go(0, 3); }
  return { m, path: [...n.path, token], dmg: 5000 - o.hp, mp, free };
}
it('combos', () => {
  const out: string[] = [], full = Number(process.env.MP ?? 500), whos = process.env.WHO?.split(',') ?? HEROES;
  for (const who of whos) {
    const m = createMatch([{ char: who, team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 7919); m.width = WIDE; const [a, o] = m.fighters; a.x = WIDE / 2; o.x = a.x + 48; a.z = o.z = 90; a.mp = full; o.hp = o.redHp = 5000; for (let i = 0; i < 3; i++) step(m, {});
    let beam: Node[] = [{ m, path: [], dmg: 0, mp: 0, free: false }], best = beam[0], cheap = beam[0]; const tokens = ['a', 'ua', '.', '>', 'run', 'ja', ...Object.keys(CHARACTERS[who].specials)];
    for (let depth = 0; depth < 36 && beam.length; depth++) {
      const seen = new Set<string>(), next: Node[] = [];
      for (const n of beam) for (const t of tokens) { if ((t === '.' || t === '>') && n.path.slice(-3).every(p => p === t) && n.path.length > 2) continue; const q = tryIt(n, t)!; if (q.dmg > best.dmg) best = q; if (q.mp <= 200 && q.dmg > cheap.dmg) cheap = q; if (q.free || q.m.fighters[1].hp <= 0) continue; const [x, y] = q.m.fighters, key = [x.state, x.move, x.t >> 1, y.state, y.y >> 3, (y.x - x.x) >> 3, x.mp >> 5, q.dmg >> 3].join(); if (seen.has(key)) continue; seen.add(key); next.push(q); }
      next.sort((p, q) => (q.dmg - q.mp * 0.08) - (p.dmg - p.mp * 0.08)); const kinds: Record<string, number> = {}; // the best of every kind of situation, so that a patient string is not lost to a quick finisher
      beam = next.filter(q => { const [x, y] = q.m.fighters, k = [y.state, y.y > 25, Math.min(4, Math.abs(y.x - x.x) / 40 | 0), x.state === 'move' ? x.move : x.state, q.mp <= 200].join(); return (kinds[k] = (kinds[k] ?? 0) + 1) <= 3; }).slice(0, 170);
    }
    out.push(`${who.padEnd(10)} most ${best.dmg} for ${best.mp} mp: ${best.path.join(' ')}\n${''.padEnd(10)} <=200mp ${cheap.dmg} for ${cheap.mp}: ${cheap.path.join(' ')}`); writeFileSync('/tmp/combos.txt', out.join('\n') + '\n');
  }
}, 900000);
