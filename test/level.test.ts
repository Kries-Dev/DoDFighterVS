import { describe, expect, it } from 'vitest';
import { cloneMatch, createMatch, step } from '../src/sim/sim';
import { Btn, type Fighter, type Match } from '../src/sim/types';
import { think } from '../src/sim/ai';

// jumps in from afar with a kick, again and again: that beat the old computer every time
const jumper = (m: Match, f: Fighter, o: Fighter) => { const dx = o.x - f.x, dz = o.z - f.z, ax = Math.abs(dx), to = dx > 0 ? Btn.right : Btn.left; if (f.state === 'air') return ax < 100 && f.vy < 8 ? (m.tick % 2 ? 0 : Btn.attack) : to; if (o.state === 'lie' || o.state === 'getup') return ax < 90 ? (dx > 0 ? Btn.left : Btn.right) : 0; return (ax < 230 && Math.abs(dz) < 14 ? (m.tick % 3 ? 0 : Btn.jump) : 0) | to | (Math.abs(dz) > 9 ? (dz > 0 ? Btn.down : Btn.up) : 0); };
const fight = (level: number, play: (m: Match, f: Fighter, o: Fighter) => number, who: string[], n: number) => { let won = 0, all = 0; for (const w of who) for (let s = 0; s < n; s++) { const m = createMatch([{ char: 'darthnox', team: 0, cpu: false }, { char: w, team: 1, cpu: true }], s * 77 + 5); m.level = level; while (m.winner === -1 && m.tick < 4000) step(m, { 1: play(m, m.fighters[0], m.fighters[1]) }); all++; if (m.winner === 1) won++; } return won / all; };

describe('the levels of the computer', () => {
  it('jumping in all the time does not beat Hard or Insane', () => { for (const L of [2, 3]) expect(fight(L, jumper, ['kries', 'cod1eh', 'sjo', 'jeth'], 3), `level ${L}`).toBeGreaterThan(0.8); }, 120000);
  it('Insane beats Beginner', () => { expect(fight(3, (m, f) => { m.level = 0; const b = think(m, f); m.level = 3; return b; }, ['kries', 'cragg', 'jeth', 'briefkees'], 4)).toBeGreaterThan(0.7); }, 120000);
  it('it does combos', () => { let big = 0, all = 0; for (let s = 0; s < 6; s++) { const m = createMatch([{ char: 'darthnox', team: 0, cpu: false }, { char: 'cragg', team: 1, cpu: true }], s * 31 + 2); m.level = 3; let peak = 0; while (m.winner === -1 && m.tick < 2500) { step(m, { 1: jumper(m, m.fighters[0], m.fighters[1]) }); const c = m.fighters[0].combo; if (c) peak = Math.max(peak, c); else if (peak) { all++; if (peak >= 100) big++; peak = 0; } } } expect(big / all).toBeGreaterThan(0.25); }, 120000);
  it('a copy of the match decides the same, so rollback works', () => { for (const L of [1, 3]) { const m = createMatch(['kries', 'cod1eh', 'jeth', 'iamkaos'].map((char, i) => ({ char, team: i % 2, cpu: true })), 12); m.level = L; for (let i = 0; i < 300; i++) step(m, {}); const c = cloneMatch(m); const j = JSON.parse(JSON.stringify(m)) as Match; for (let i = 0; i < 300; i++) { step(m, {}); step(c, {}); step(j, {}); } expect(c).toEqual(m); expect(JSON.stringify(j)).toBe(JSON.stringify(m)); } }, 120000);
});
