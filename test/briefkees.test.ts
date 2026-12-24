import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../src/sim/moves';
import { cloneMatch, createMatch, createStage, sizeOf, step } from '../src/sim/sim';
import { Btn, type Match } from '../src/sim/types';

const K: Record<string, number> = { D: Btn.defend, F: Btn.right, U: Btn.up, V: Btn.down, A: Btn.attack, J: Btn.jump, '.': 0 };
const duel = (gap = 60, x = 700, foe = 'darthnox') => { const m = createMatch([{ char: 'briefkees', team: 0, cpu: false }, { char: foe, team: 1, cpu: false }], 7919); const [a, b] = m.fighters; a.x = x; b.x = x + gap; a.z = b.z = 90; a.mp = 500; return m; };
const play = (m: Match, keys: string, ticks: number, held = 0) => { const seen: string[] = []; for (let i = 0; i < keys.length * 2 + ticks; i++) { step(m, { 1: i < keys.length * 2 ? (i % 2 ? 0 : K[keys[i / 2]]) : held }); for (const e of m.events) seen.push(`${e.kind}:${e.who}`); } return seen; };
const lost = (m: Match) => CHARACTERS[m.fighters[1].char].hp - m.fighters[1].hp;
const rich = (m: Match, n: number) => { m.fighters[0].cash = n; m.fighters[0].cashT = 270; };

describe('BriefKees', () => {
  it('the briefcase knocks down, but not from far, and money falls out either way', () => { const m = duel(130); expect(play(m, 'DFA', 34)).toContain('knock:2'); expect(m.money.length).toBeGreaterThanOrEqual(2); const f = duel(330); play(f, 'DFA', 34); expect(lost(f)).toBe(0); expect(f.money.length).toBe(3); });
  it('the overhead smash sends them over to the other side', () => { const m = duel(50); expect(play(m, 'DUA', 44)).toContain('knock:2'); expect(m.fighters[1].x).toBeLessThan(m.fighters[0].x - 40); });
  it('signed and stamped: through a block, into the floor', () => { const m = duel(48); m.fighters[1].face = -1; const seen: string[] = []; for (let i = 0; i < 60; i++) { step(m, { 1: i < 6 ? (i % 2 ? 0 : K['DVA'[i / 2]]) : 0, 2: Btn.defend }); seen.push(...m.events.map(e => e.kind)); } expect(seen).toContain('grab'); expect(seen).toContain('slam'); expect(lost(m)).toBeGreaterThan(45); });
  it('every special can be felt', () => { for (const [k, gap] of [['DFJ', 150], ['DUJ', 60], ['DJA', 70]] as [string, number][]) { const m = duel(gap); expect(play(m, k, 60), k).toContain('knock:2'); } });
  it('the takeover hurts more from further away, the deadline when it is charged', () => { const a = duel(70), b = duel(290); play(a, 'DFJ', 60); play(b, 'DFJ', 60); expect(lost(b)).toBeGreaterThan(lost(a)); const c = duel(60), d = duel(60); play(c, 'DUJ', 50); for (const k of 'D.U.') step(d, { 1: K[k] }); for (let i = 0; i < 90; i++) step(d, { 1: Btn.jump }); expect(lost(d)).toBeGreaterThan(lost(c) + 25); });
  it('money makes him 1% larger and faster, hits harder, and runs out', () => {
    const m = duel(500), k = m.fighters[0]; m.money = [1, 2, 3].map(i => ({ id: 90 + i, x: k.x, y: 0, z: k.z, vx: 0, vy: 0, vz: 0, t: 20 })); expect(play(m, '', 4).filter(e => e === 'cash:1').length).toBe(3); expect(k.cash).toBe(3); expect(sizeOf(k)).toBeCloseTo(1.03);
    const a = duel(50), b = duel(50); rich(b, 20); play(a, 'A', 12); play(b, 'A', 12); expect(lost(b)).toBeGreaterThan(lost(a)); const s = duel(700), q = duel(700); rich(q, 20); for (let i = 0; i < 20; i++) { step(s, { 1: Btn.right }); step(q, { 1: Btn.right }); } expect(q.fighters[0].x - 700).toBeGreaterThan((s.fighters[0].x - 700) * 1.15);
    for (let i = 0; i < 480; i++) step(b, {}); expect(b.fighters[0].cash).toBe(0);
  });
  it('nobody else picks it up, and it never gets more than twenty', () => { const m = duel(300); m.money = Array.from({ length: 30 }, (_, i) => ({ id: 100 + i, x: i < 5 ? 1000 : 700, y: 0, z: 90, vx: 0, vy: 0, vz: 0, t: 20 })); play(m, '', 5); expect(m.money.filter(b => b.x === 1000).length).toBe(5); expect(m.fighters[0].cash).toBe(20); });
  it('payday turns money into health', () => { const m = duel(500), k = m.fighters[0]; k.hp = k.redHp = 200; rich(m, 10); play(m, 'DVJ', 30); expect(k.hp).toBeGreaterThan(300); expect(k.cash).toBe(0); });
  it('plays on the same from a copy', () => { const m = duel(90); m.fighters.forEach(f => { f.cpu = true; }); play(m, '', 400); const c = cloneMatch(m); for (let i = 0; i < 400; i++) { step(m, {}); step(c, {}); } expect(JSON.stringify(c)).toBe(JSON.stringify(m)); });
});

describe('stage mode: who falls is out until the next part', () => {
  it('an ally does not come back for the next wave', () => { const m = createStage([{ char: 'kries', team: 0, cpu: false }, { char: 'jeth', team: 0, cpu: false }], 5); const j = m.fighters[1]; j.hp = 0; j.state = 'dead'; m.stage!.left = []; for (let i = 0; i < 5; i++) step(m, {}); expect(m.stage!.wave).toBe(1); expect(j.hp).toBe(0); expect(m.winner).toBe(-1); });
  it('it is over when the last one falls', () => { const m = createStage([{ char: 'kries', team: 0, cpu: false }], 5); const k = m.fighters[0]; k.hp = 0; k.state = 'dead'; step(m, {}); expect(m.winner).toBe(1); });
  it('bandits and hunters can be hit again much sooner than a hero', () => { const free = (char: string) => { const m = duel(300, 700, char), o = m.fighters[1]; o.state = 'lie'; o.t = 0; let n = 0; while (n < 200 && !(o.invuln <= 0 && !['lie', 'getup'].includes(o.state))) { step(m, {}); n++; } return n; }; for (const c of ['evsfan', 'evshunt']) expect(free(c)).toBeLessThan(free('kries') * 0.6); expect(free('ironhide')).toBe(free('kries')); });
});
