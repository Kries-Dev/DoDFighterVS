import { expect, test } from 'vitest';
import { blank, FEATS, merge, Recorder, tidy } from '../src/account/record';
import { createMatch, createStage, step } from '../src/sim/sim';
import { CHARACTERS } from '../src/sim/moves';
const fight = (seed: number) => {
  const m = createMatch([{ char: 'kries', team: 0, cpu: true }, { char: 'mathilde', team: 1, cpu: true }], seed), r = new Recorder(27); r.begin(m, m.fighters[0].id);
  for (let i = 0; i < 20000 && (m.winner === -1 || m.tick < m.overAt + 46); i++) { step(m, {}); r.tick(m, m.events); } return { m, s: r.end(m)!, r };
};
test('a fight adds up', () => {
  let all = blank(), wins = 0, run = 0, best = 0;
  for (let i = 1; i <= 12; i++) { const { m, s, r } = fight(i); const won = m.winner === 0; if (won) wins++; run = won ? run + 1 : 0; best = Math.max(best, run); expect(s.hits).toBeGreaterThan(0); expect(s.dmg).toBeGreaterThan(0); expect(s.kos).toBe(won ? 1 : 0); expect(r.end(m)).toBeNull(); all = merge(all, s); }
  expect(all).toMatchObject({ games: 12, wins, run, best }); expect(all.f.kries).toMatchObject({ g: 12, w: wins }); expect(wins).toBeGreaterThan(0); expect(all.secs).toBeGreaterThan(60);
});
test('streaks survive being saved in pieces', () => {
  const W = { ...blank(), wins: 1, games: 1, run: 1, first: 1, best: 1 }, L = { ...blank(), games: 1, lost: true };
  const seq = [W, W, L, W, W, W, W, L, W], one = seq.reduce(merge, blank());
  for (let cut = 0; cut <= seq.length; cut++) { const a = seq.slice(0, cut).reduce(merge, blank()), b = seq.slice(cut).reduce(merge, blank()); expect(merge(a, b)).toMatchObject({ run: one.run, best: 4, wins: 7 }); }
  expect(one.run).toBe(1);
});
test('the road counts from 1-1 only', () => {
  const r = new Recorder(27), go = (n: number, won: boolean) => { const m = createStage([{ char: 'kries', team: 0, cpu: false }], 1, n); r.begin(m, m.fighters[0].id); for (let i = 0; i < 270; i++) r.tick(m, []); m.winner = won ? 0 : 1; m.overAt = m.tick; return r.end(m)!; };
  let last = blank(); for (let n = 0; n < 5; n++) last = go(n, true); expect(last).toMatchObject({ roads: 1, far: 5, fast: 50, games: 0 });
  go(0, true); go(1, false); expect(go(2, true).far).toBe(3); expect(go(3, true).fast).toBe(0); expect(go(4, true).fast).toBe(0);
});
test('practice and broken storage add nothing', () => {
  expect(tidy({ games: 'x', wins: -3, f: { nobody: { g: 1 }, kries: { g: 2.4 } } })).toMatchObject({ games: 0, wins: 0, f: { kries: { g: 2, w: 0, t: 0 } } }); expect(tidy(null)).toEqual(blank());
  expect(new Set(FEATS.map(f => f[0])).size).toBe(FEATS.length); expect(FEATS.every(f => f[3](blank()) < f[4])).toBe(true); expect(CHARACTERS.kries.hp).toBeGreaterThan(0);
});
test('two against two is a team game', () => {
  const m = createMatch(['kries', 'sjo', 'jeth', 'mathilde'].map((char, i) => ({ char, team: i < 2 ? 0 : 1, cpu: true })), 5), r = new Recorder(27); r.begin(m, m.fighters[0].id);
  for (let i = 0; i < 40000 && (m.winner === -1 || m.tick < m.overAt + 46); i++) { step(m, {}); r.tick(m, m.events); }
  expect(m.winner).not.toBe(-1); expect(r.end(m)).toMatchObject({ games: 1, teamGames: 1, teamWins: m.winner === 0 ? 1 : 0, kos: 0 }); expect(Object.keys(blank()).length).toBeLessThanOrEqual(24);
});
