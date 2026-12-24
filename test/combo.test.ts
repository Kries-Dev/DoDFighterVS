import { describe, expect, it } from 'vitest';
import { createMatch, step } from '../src/sim/sim';
import { Btn, type Match } from '../src/sim/types';
const duel = (char: string, gap: number, x = 700) => { const m = createMatch([{ char, team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 7919); const [a, b] = m.fighters; a.x = x; b.x = x + gap; a.z = b.z = 90; a.mp = 500; return m; };
const K: Record<string, number> = { D: Btn.defend, F: Btn.right, U: Btn.up, V: Btn.down, A: Btn.attack, J: Btn.jump, '.': 0 };
const run = (m: Match, keys: string, ticks = 0) => { const seen: string[] = []; for (const k of keys + '.'.repeat(ticks)) { step(m, { 1: K[k] }); for (const e of m.events) if (e.who === 2) seen.push(e.kind); } return seen; };
const lost = (m: Match) => 500 - m.fighters[1].hp;

describe('long combos wear off', () => {
  it('the same blow does less at the end of a combo, and in full again when he stands', () => {
    const hit = (combo: number) => { const m = duel('cod1eh', 45), o = m.fighters[1]; o.state = 'hurt'; o.t = 0; o.combo = combo; o.room = 65; run(m, 'A....'); return lost(m); };
    expect(hit(200)).toBeLessThan(hit(1) * 0.4); const m = duel('cod1eh', 45), o = m.fighters[1]; o.combo = 200; o.room = 65; run(m, 'A....'); expect(lost(m)).toBe(hit(1)); });
  it('a wall gives some room back', () => { const m = duel('kries', 60), o = m.fighters[1]; o.x = m.width - 60; o.state = 'fall'; o.y = 40; o.vx = 14; o.combo = 100; o.room = 100; run(m, '....'); expect(o.wall).toBe(1); expect(o.room).toBe(145); });
});
describe('Cod1eh', () => {
  it('three stars: energy for each, two flinches, then down; whoever falls is not hit again', () => {
    const m = duel('cod1eh', 200), a = m.fighters[0], seen: string[] = []; for (let i = 0; i < 40; i++) { step(m, { 1: i % 4 === 0 ? Btn.attack : 0 }); for (const e of m.events) if (e.who === 2) seen.push(e.kind); }
    expect(seen.filter(k => k === 'hit').length).toBe(2); expect(seen.filter(k => k === 'knock').length).toBe(1); expect(a.mp).toBeLessThan(480); expect(lost(m)).toBeLessThan(30); });
  it('a star is a flinch, no way into his blade', () => { const m = duel('cod1eh', 110), o = m.fighters[1]; let free = -1; run(m, 'A'); for (let i = 0; i < 30 && free < 0; i++) { step(m, {}); if (o.hp < 500 && o.state === 'idle') free = i; } expect(o.hp).toBeLessThan(500); expect(free).toBeGreaterThan(0); expect(free).toBeLessThan(18); });
  it('without energy there are no stars', () => { const m = duel('cod1eh', 200); m.fighters[0].mp = 2; run(m, 'A', 8); expect(m.shots.length).toBe(0); expect(lost(m)).toBe(0); });
  it('a kunai knocks down', () => { const m = duel('cod1eh', 150); expect(run(m, 'D.F.A.', 30)).toContain('knock'); expect(lost(m)).toBeGreaterThan(26); });
  it('the rope only stuns when it comes first', () => { const m = duel('cod1eh', 60), o = m.fighters[1]; run(m, 'A....A....'); const s = new Set<string>(); for (const k of 'D.V.A.' + '.'.repeat(24)) { step(m, { 1: K[k] }); s.add(o.state); } expect(s.has('held')).toBe(true); expect(s.has('dizzy')).toBe(false); });
});
it('nothing follows after SJO\'s takedown', () => { for (const next of ['D.F.A.', 'D.U.A.', 'D.V.A.', 'A..A..A..']) { const m = duel('sjo', 60), o = m.fighters[1]; run(m, 'D.F.J.'); let n = 0; while (o.state !== 'fall' && n++ < 120) step(m, {}); const hp = o.hp; expect(o.state).toBe('fall'); run(m, next + next + next, 6); expect(o.hp, next).toBeGreaterThanOrEqual(hp); } });
it('after the izuna drop he bounces high enough to go on', () => { const m = duel('cod1eh', 45), o = m.fighters[1]; run(m, 'D.J.A.'); let n = 0; while (o.state !== 'fall' && n++ < 120) step(m, {}); expect(o.state).toBe('fall'); const hp = o.hp; let hits = 0; for (let i = 0; i < 40; i++) { step(m, { 1: i % 4 === 0 ? Btn.attack : 0 }); hits += m.events.filter(e => e.who === 2 && (e.kind === 'hit' || e.kind === 'knock')).length; } expect(hits).toBeGreaterThanOrEqual(2); expect(o.hp).toBeLessThan(hp); });
