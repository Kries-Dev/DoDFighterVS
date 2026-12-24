import { describe, expect, it } from 'vitest';
import { createMatch, createStage, step } from '../src/sim/sim';
import { Btn, type Fighter, type Match } from '../src/sim/types';

const duel = (a: string, gap: number, b = 'darthnox'): Match => { const m = createMatch([{ char: a, team: 0, cpu: false }, { char: b, team: 1, cpu: false }], 5); const [x, y] = m.fighters; x.x = 700; y.x = 700 + gap; x.z = y.z = 95; return m; };
const K: Record<string, number> = { D: Btn.defend, R: Btn.right, U: Btn.up, V: Btn.down, A: Btn.attack, J: Btn.jump, '.': 0 };
const play = (m: Match, keys: string) => { const seen: string[] = []; for (const k of keys.replace(/ /g, '')) { step(m, { 1: K[k] }); seen.push(...m.events.map(e => e.kind)); } return seen; };
const me = (m: Match): Fighter => m.fighters[0];

describe('buttons', () => {
  it('a jump pressed in the end of a swing comes out', () => { const m = duel('kries', 400); play(m, 'A.....J.....'); expect(['squat', 'air']).toContain(me(m).state); });
  it('a special pressed while a blow lands comes out of the blow', () => { const m = duel('kries', 50); play(m, 'A..D.R.A..'); expect(me(m).move).toBe('drawcut'); });
  it('but a blow into the air gives nothing for free', () => { const m = duel('kries', 400); play(m, 'A.D.R.A'); expect(me(m).move).toBe('slash1'); });
  it('a thumb that rolls over a corner still gets the special', () => { const m = duel('kries', 400); play(m, 'D.V.R.A.'); expect(me(m).move).toBe('drawcut'); });
  it('holding defend raises the guard as soon as he can', () => { const m = duel('kries', 400); play(m, 'A.' + 'D'.repeat(14)); expect(me(m).state).toBe('defend'); });
  it('a run turns into a special through the roll', () => { const m = duel('kries', 600); play(m, 'R.RRRRR.D.R.A.'); expect(me(m).move).toBe('drawcut'); });
});
describe('close and far', () => {
  it('blows pay energy, waiting hardly does', () => { const m = duel('kries', 50); me(m).mp = 0; play(m, 'A....A.....A........'); expect(me(m).mp).toBeGreaterThan(20); const w = duel('kries', 400); me(w).mp = 0; play(w, '.'.repeat(20)); expect(me(w).mp).toBeLessThan(9); });
  it('a blow knocks an arrow out of the air', () => { const m = duel('kries', 300); m.shots.push({ id: 99, kind: 'arrow', owner: 2, team: 1, x: 700 + 17 * 8, y: 0, z: 95, vx: -17, vy: 0, vz: 0, by: 'shoot', off: 0, face: -1, t: 3, hits: {}, power: 1, dead: false, done: false }); const hp = me(m).hp; expect(play(m, '.A.......')).toContain('break'); expect(me(m).hp).toBe(hp); });
  it('a new shadow throws two daggers, if there is energy', () => { const m = duel('kries', 160); play(m, 'R.RRRD' + '.'.repeat(20)); const lost = 500 - m.fighters[1].hp; expect(lost).toBeGreaterThan(8); expect(lost).toBeLessThan(30); const p = duel('kries', 160); me(p).mp = 0; play(p, 'R.RRRD' + '.'.repeat(20)); expect(p.fighters[1].hp).toBe(500); });
});
describe('kries', () => {
  const stay = (m: Match, ticks: number, every: number, extra = 0) => { const seen: string[] = []; for (let i = 0; i < ticks; i++) { step(m, { 1: (i % every === 0 ? Btn.attack : 0) | extra }); const k = me(m); if (k.state === 'move' && seen[seen.length - 1] !== k.move) seen.push(k.move); } return seen; };
  it('five hits in a row, only the last knocks down', () => { const m = duel('kries', 45), foe = m.fighters[1], seen = stay(m, 62, 4); expect(seen.slice(0, 5)).toEqual(['slash1', 'slash2', 'slash3', 'slash4', 'slash5']); expect(500 - foe.hp).toBeGreaterThan(75); });
  it('launches and follows with three hits in the air', () => {
    const m = duel('kries', 45), foe = m.fighters[1]; stay(m, 9, 4); const seen: string[] = []; let drop = 0; for (let i = 0; i < 90; i++) { step(m, { 1: (i % 3 === 0 ? Btn.attack : 0) | (seen.includes('launch') ? 0 : Btn.up) }); const k = me(m); if (k.state === 'move' && seen[seen.length - 1] !== k.move) seen.push(k.move); drop = Math.min(drop, foe.vy); }
    expect(seen).toEqual(expect.arrayContaining(['launch', 'chase', 'air1', 'air2', 'air3'])); expect(drop).toBeLessThan(-12); expect(500 - foe.hp).toBeGreaterThan(75); });
  it('trades places in the middle of the string and goes on from the other side', () => {
    const m = duel('kries', 45), k = me(m), foe = m.fighters[1]; k.shadow = { x: 860, z: 95, face: -1, t: 10 }; play(m, 'A...'); const hp = foe.hp; play(m, 'D.J.A.....A....A......'); expect(k.face).toBe(-1); expect(k.x).toBeGreaterThan(foe.x); expect(foe.hp).toBeLessThan(hp); });
});
describe('stage food and boss', () => {
  it('only heroes eat, and only what they need', () => {
    const m = createStage([{ char: 'kries', team: 0, cpu: false }], 3); for (let i = 0; i < 160; i++) step(m, {}); const foe = m.fighters.find(f => f.team === 1)!; foe.hp = 40; m.stage!.food.push({ id: 900, kind: 'meat', x: foe.x, z: foe.z, t: 30 }); step(m, {}); expect(foe.hp).toBe(40); expect(m.stage!.food.length).toBe(1);
    const k = m.fighters[0]; k.state = 'idle'; k.y = 0; k.hp = 100; k.mp = 500; m.stage!.food = [{ id: 1, kind: 'meat', x: k.x, z: k.z, t: 30 }, { id: 2, kind: 'orange', x: k.x, z: k.z, t: 30 }]; step(m, {}); expect(k.hp).toBeGreaterThan(300); expect(m.stage!.food.map(f => f.kind)).toEqual(['orange']);
  });
  it('light blows hurt Ironhide in his swing but do not stop him, and he grows with the group', () => {
    const m = duel('kries', 50, 'ironhide'), b = m.fighters[1]; b.state = 'move'; b.move = 'waves'; b.t = 0; const hp = b.hp; play(m, 'A....A...'); expect(b.hp).toBeLessThan(hp); expect(b.move).toBe('waves');
    const two = createStage([{ char: 'kries', team: 0, cpu: false }, { char: 'cod1eh', team: 0, cpu: false }], 3); Object.assign(two.stage!, { wave: 5, gate: 2400, start: 0, left: ['ironhide'], next: 0 }); for (let i = 0; i < 5; i++) step(two, {}); expect(two.fighters.find(f => f.char === 'ironhide')!.hp).toBeGreaterThan(700);
  });
});
