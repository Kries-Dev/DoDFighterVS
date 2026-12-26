import { describe, expect, it } from 'vitest';
import { cloneMatch, createStage, step } from '../src/sim/sim';
import { actOf, exitAt, onward, STAGES, startOf } from '../src/sim/stage';
import { Btn } from '../src/sim/types';

const n = startOf(2), at = (how: string) => STAGES[n].exits!.findIndex(e => e.how === how);
const won = (k: number, cpu = false) => { const m = createStage(Array.from({ length: k }, (_, i) => ({ char: ['kries', 'jeth', 'sjo'][i], team: 0, cpu })), 5, n); const s = m.stage!; s.wave = STAGES[n].waves.length - 1; s.left = []; s.start = 0; s.go = false; s.gate = 2400; m.fighters.forEach((f, i) => { f.x = 2010 + i * 20; f.z = 80; }); for (let i = 0; i < 30; i++) step(m, {}); return m; };
const walk = (m: ReturnType<typeof won>, id: number, i: number, ticks = 160) => { const f = m.fighters.find(o => o.id === id)!, e = STAGES[n].exits![i]; for (let t = 0; t < ticks && m.winner === -1 && exitAt(n, f) !== i; t++) { const dx = e.x - f.x, dz = e.z - f.z; step(m, { [id]: (Math.abs(dx) > 8 ? (dx > 0 ? Btn.right : Btn.left) : 0) | (e.how !== 'on' && Math.abs(dz) > 1 ? (dz > 0 ? Btn.down : Btn.up) : 0) }); } step(m, {}); };

describe('ways out', () => {
  it('stage 1 stays one road, from stage 2 on a level can have several', () => { STAGES.forEach((s, i) => { if (actOf(i) === 1) { expect(s.exits).toBeUndefined(); expect(onward(i)).toBe(i < 4 ? i + 1 : -1); } }); expect(STAGES[n].exits!.map(e => e.how).sort()).toEqual(['down', 'on', 'up']); });
  it('they open after the last wave and nothing happens until somebody goes', () => { const m = won(1); expect(m.stage!.open).toBeGreaterThan(0); for (let i = 0; i < 2000; i++) step(m, {}); expect(m.winner).toBe(-1); });
  it('alone every way can be taken', () => { for (const how of ['up', 'down', 'on']) { const m = won(1); walk(m, 1, at(how)); expect(m.winner, how).toBe(0); expect(m.stage!.way).toBe(at(how)); } });
  it('together everybody has to take the same one', () => {
    const m = won(3); walk(m, 1, at('up')); walk(m, 2, at('down')); for (let i = 0; i < 600; i++) step(m, {}); expect(m.winner).toBe(-1);
    walk(m, 2, at('up')); for (let i = 0; i < 600; i++) step(m, {}); expect(m.winner).toBe(-1); // the third is still out there
    walk(m, 3, at('up')); expect(m.winner).toBe(0); expect(m.stage!.way).toBe(at('up'));
    const d = won(2); d.fighters[1].hp = 0; d.fighters[1].state = 'dead'; d.fighters[1].t = 200; walk(d, 1, at('on')); expect(d.winner).toBe(0); // who is down does not hold the others up
  });
  it('the computer follows whoever plays', () => { const m = won(2); m.fighters[1].cpu = true; for (let i = 0; i < 200; i++) step(m, {}); expect(m.winner).toBe(-1); walk(m, 1, at('up')); for (let i = 0; i < 400 && m.winner === -1; i++) step(m, {}); expect(m.stage!.way).toBe(at('up')); const c = won(2, true); for (let i = 0; i < 400 && c.winner === -1; i++) step(c, {}); expect(c.winner).toBe(0); });
  it('is the same on every machine', () => { const a = won(1), b = cloneMatch(a); walk(a, 1, at('down')); walk(b, 1, at('down')); expect(a).toEqual(b); });
});
