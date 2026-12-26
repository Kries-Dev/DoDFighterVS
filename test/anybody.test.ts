import { expect, test } from 'vitest';
import { CHARACTERS } from '../src/sim/moves';
import { createMatch, createStage, step } from '../src/sim/sim';
import { STAGES, toWave } from '../src/sim/stage';

// the admin page lets anybody fight anybody, also those who were only made to be fought
const all = Object.keys(CHARACTERS);
test('everybody can fight on both sides', () => {
  for (const [i, a] of all.entries()) for (const b of [all[(i + 5) % all.length], all[(i + 11) % all.length], a]) {
    const m = createMatch([{ char: a, team: 0, cpu: true }, { char: b, team: 1, cpu: true }], 7 + i); let hurt = false;
    for (let t = 0; t < 1500 && m.winner === -1; t++) { step(m, {}); for (const f of m.fighters) { expect(Number.isFinite(f.x + f.y + f.z + f.hp)).toBe(true); hurt ||= f.hp < CHARACTERS[f.char].hp; } }
    expect(hurt, `${a} ${b}`).toBe(true);
  }
});
test('everybody can walk through a stage, and a test begins at any wave', () => {
  for (const [i, a] of all.entries()) { const n = i % STAGES.length, w = i % STAGES[n].waves.length, m = createStage([{ char: a, team: 0, cpu: true }], 3 + i, n); toWave(m, w); expect(m.stage!.wave).toBe(w); expect(m.stage!.go).toBe(false); for (let t = 0; t < 700; t++) step(m, {}); expect(m.fighters.some(f => f.team === 1) || m.stage!.beaten > 0 || m.winner !== -1, a).toBe(true); }
});
test('buttons work for everybody', () => {
  for (const a of all) { const m = createMatch([{ char: a, team: 0, cpu: false }, { char: 'kries', team: 1, cpu: false }], 5); let r = 9; const seen = new Set<string>(); for (let t = 0; t < 1200; t++) { if (t % 4 === 0) r = (r * 1103515245 + 12345) & 0x7fffffff; m.fighters[0].hp = CHARACTERS[a].hp; step(m, { 1: (r >> 8) & 127 }); if (m.fighters[0].move) seen.add(m.fighters[0].move); } expect(seen.size, a).toBeGreaterThan(1); }
});
