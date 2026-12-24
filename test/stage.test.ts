import { describe, expect, it } from 'vitest';
import { HEROES } from '../src/sim/moves';
import { cloneMatch, createStage, step } from '../src/sim/sim';
import { STAGES } from '../src/sim/stage';
import { Btn } from '../src/sim/types';
import { checksum } from '../src/net/rollback';

const run = (chars: string[], seed: number, ticks = 15000) => { const m = createStage(chars.map(char => ({ char, team: 0, cpu: true })), seed); let most = 0; const n = chars.length; for (let i = 0; i < ticks && m.winner === -1; i++) {
  // the computer does not know about walking on: steer it when the way is open
  if (m.stage!.go) { for (const f of m.fighters) if (f.team === 0) f.cpu = false; step(m, Object.fromEntries(Array.from({ length: n }, (_, k) => [k + 1, Btn.right]))); } else { for (const f of m.fighters) if (f.team === 0) f.cpu = true; step(m, {}); }
  most = Math.max(most, m.fighters.filter(f => f.team === 1).length); for (const f of m.fighters) if (f.team === 0) expect(f.x).toBeLessThanOrEqual(m.stage!.gate); } return { m, most }; };

describe('stage mode', () => {
  it('can be won, and lost, with every hero', () => {
    let won = 0, time = 0; const table: string[] = [];
    for (const h of HEROES) { let w = 0; for (let s = 1; s <= 5; s++) { const { m, most } = run([h], s * 7); expect(m.winner, h).not.toBe(-1); expect(most).toBeLessThan(11); if (m.winner === 0) { w++; time += m.tick; expect(m.stage!.wave).toBe(STAGES[0].waves.length - 1); } } won += w; table.push(`${h} ${w}/5`); }
    console.log(table.join(', '), 'minutes', (time / won / 27 / 60).toFixed(1)); expect(won).toBeGreaterThan(5);
  }, 60000);
  it('two friends meet more enemies, and one who falls gets up for the next wave', () => {
    const one = createStage([{ char: 'kries', team: 0, cpu: false }], 1), two = createStage([{ char: 'kries', team: 0, cpu: false }, { char: 'cod1eh', team: 1, cpu: false }], 1);
    expect(two.stage!.left.length).toBeGreaterThan(one.stage!.left.length); expect(two.fighters.every(f => f.team === 0)).toBe(true);
    two.fighters[1].hp = 0; two.fighters[1].state = 'dead'; two.stage!.left = []; step(two, {}); expect(two.winner).toBe(-1); expect(two.fighters[1].hp).toBeGreaterThan(100);
  });
  it('enemies want the hero: nobody runs off', () => {
    let off = 0, all = 0; for (let s = 1; s <= 6; s++) { const m = createStage([{ char: 'darthnox', team: 0, cpu: true }], s * 17); for (let i = 0; i < 1500 && m.winner === -1 && !m.stage!.go; i++) { step(m, {}); const k = m.fighters[0]; for (const f of m.fighters) if (f.team === 1 && (f.state === 'run' || f.state === 'walk')) { all++; if ((f.x - k.x) * f.vx > 0 && Math.abs(f.x - k.x) > 260) off++; } } }
    expect(all).toBeGreaterThan(500); expect(off / all).toBeLessThan(0.02);
  });
  it('is the same on every machine', () => { const { m } = run(['kries', 'mathilde'], 3, 900), a = cloneMatch(m), b = cloneMatch(m); for (let i = 0; i < 300; i++) { step(a, { 1: i % 90 }); step(b, { 1: i % 90 }); } expect(checksum(a)).toBe(checksum(b)); });
});
