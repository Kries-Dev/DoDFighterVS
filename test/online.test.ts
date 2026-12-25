import { describe, expect, it } from 'vitest';
import { cloneMatch, createMatch, step } from '../src/sim/sim';
import { Btn } from '../src/sim/types';
import { checksum, DELAY, LEFT, Rollback } from '../src/net/rollback';

const CHARS = ['darthnox', 'kries', 'mathilde', 'cod1eh', 'j4jc3', 'godschalk', 'sjo', 'jeth', 'briefkees', 'iamkaos', 'cragg'];
const rand = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
/** Players with late, shuffled and lost messages between them. */
function play(players: number, ticks: number, lag: number, seed: number, quit?: { seat: number; at: number }) {
  const r = rand(seed), entries = CHARS.slice(0, Math.max(2, players)).map((char, i) => ({ char, team: i % 2, cpu: i >= players })), seats = Array.from({ length: players }, (_, i) => i + 1);
  const all = seats.map((_, i) => new Rollback(createMatch(entries, seed), seats, i)), sums: Record<number, number[]>[] = [];
  const box: { at: number; to: number; seat: number; from: number; b: number[] }[] = [], sum: Record<number, number>[] = all.map(() => ({})), hold = seats.map(() => 0), pressed: number[][] = seats.map(() => new Array(DELAY).fill(0)); void sums;
  all.forEach((p, i) => { p.onSum = (f, s) => { sum[i][f] = s; }; });
  for (let now = 0; now < ticks * 6 && all.some((p, i) => (quit?.seat !== i) && p.frame < ticks); now++) {
    for (let k = box.length - 1; k >= 0; k--) if (box[k].at <= now) { const m = box.splice(k, 1)[0]; all[m.to].receive(m.seat, m.from, m.b); }
    all.forEach((p, i) => {
      if (quit && quit.seat === i && now >= quit.at) return;
      if (p.frame < ticks && p.ready && r() > 0.05) { if (r() < 0.25) hold[i] = Math.floor(r() * 128); pressed[i][p.frame + DELAY] = hold[i]; p.advance(hold[i]); }
      const [from, b] = p.recent(i, 12); for (let to = 0; to < players; to++) if (to !== i && r() > 0.15) box.push({ at: now + 1 + Math.floor(r() * lag), to, seat: i, from, b });
    });
    if (quit && now === quit.at + 40) { const f = all[0].leave(quit.seat); all.forEach((p, i) => { if (i !== quit.seat) { const [a, b] = all[0].recent(quit.seat, 40); p.receive(quit.seat, a, b); p.leave(quit.seat, f); } }); }
  }
  return { all, sum, entries, seats, pressed };
}
/** The same buttons without any network. */
function plain(entries: { char: string; team: number; cpu: boolean }[], seed: number, pressed: number[][], ticks: number) { const m = createMatch(entries, seed); for (let f = 0; f < ticks; f++) step(m, Object.fromEntries(pressed.map((p, i) => [i + 1, p[f] ?? 0]))); return m; }

describe('online', () => {
  it('everybody sees the same match, whatever the connection does', () => {
    for (const [players, lag, seed] of [[2, 1, 5], [2, 7, 6], [3, 5, 7], [6, 8, 8]]) {
      const { all, sum, entries, pressed } = play(players, 600, lag, seed); expect(all.every(p => p.frame === 600)).toBe(true);
      expect(Object.keys(sum[0]).length).toBeGreaterThan(7);
      for (const s of sum) expect(s).toEqual(sum[0]);
      expect(sum[0][540]).toBe(checksum(plain(entries, seed, pressed, 540)));
      if (lag > 4) expect(all[0].rewinds).toBeGreaterThan(5);
    }
  });
  it('the computer takes over for somebody who leaves', () => {
    const { all, sum } = play(3, 500, 4, 11, { seat: 2, at: 120 });
    expect(all[0].frame).toBe(500); expect(all[1].frame).toBe(500); expect(sum[1]).toEqual(sum[0]);
    expect(all[0].match.fighters.find(f => f.id === 3)?.cpu ?? true).toBe(true);
  });
  it('waits for somebody who falls silent', () => {
    const p = new Rollback(createMatch([{ char: 'kries', team: 0, cpu: false }, { char: 'cod1eh', team: 1, cpu: false }], 3), [1, 2], 0);
    while (p.ready) p.advance(0); expect(p.frame).toBeLessThan(14); expect(p.waitingFor).toEqual([1]);
    p.receive(1, 1, [0, 0, 0]); expect(p.ready).toBe(true);
  });
  it('shows a punch once, also when the past is replayed', () => {
    const make = () => new Rollback(createMatch([{ char: 'kries', team: 0, cpu: false }, { char: 'cod1eh', team: 1, cpu: false }], 3), [1, 2], 0), p = make(); let swings = 0;
    for (let i = 0; i < 40; i++) { swings += p.advance(i === 5 ? Btn.attack : 0).filter(e => e.kind === 'swing' && e.who === 1).length; if (i >= 6) p.receive(1, i - 5, [i % 3 ? Btn.up : 0]); }
    expect(p.rewinds).toBeGreaterThan(8); expect(swings).toBe(1);
  });
  it('a drifted match is put right by the host', () => {
    const e = [{ char: 'kries', team: 0, cpu: false }, { char: 'cod1eh', team: 1, cpu: false }], a = new Rollback(createMatch(e, 3), [1, 2], 0), b = new Rollback(createMatch(e, 3), [1, 2], 1);
    const both = (n: number) => { for (let i = 0; i < n; i++) { const f = a.frame; a.advance(i % 7 ? 0 : Btn.attack); b.advance(i % 5 ? 0 : Btn.right); a.receive(1, f, b.recent(1, 1 + 1)[1]); b.receive(0, ...a.recent(0, 4)); a.receive(1, ...b.recent(1, 4)); } };
    both(30); b.match.fighters[0].x += 40; both(40); expect(checksum(a.truth()![1])).not.toBe(checksum(b.truth()![1]));
    const [f, m] = a.truth()!; expect(b.accept(f, cloneMatch(m))).toBe(true); both(20); expect(checksum(a.truth()![1])).toBe(checksum(b.truth()![1]));
    expect(LEFT & 127).toBe(0);
  });
});
