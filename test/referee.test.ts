import { describe, expect, it } from 'vitest';
import { book, FLOOR, pair, SAME, settle, teams, type Player, type Waiting } from '../server/referee/ladder';
import { Table, type Result, type Seat } from '../server/referee/table';
import { checksum, Rollback } from '../src/net/rollback';
import { createMatch, type Entry } from '../src/sim/sim';
import type { Match } from '../src/sim/types';

const P = (uid: string, team: number, left = false): Player => ({ uid, name: uid, team, left });
const W = (uid: string, r: number, since: number, party = ''): Waiting => ({ uid, r, since, party });
describe('ladder', () => {
  it('beating somebody strong pays more, and points are not made out of nothing', () => {
    const b = book(); for (let i = 0; i < 10; i++) settle(b, 'duel', [P('a', 0), P('x' + i, 1)], 0, 1e12); const strong = b.duel.a.r; expect(strong).toBeGreaterThan(1100);
    const [w, l] = settle(b, 'duel', [P('new', 0), P('a', 1)], 0, 1e12); expect(w.to - w.from).toBeGreaterThan(20); expect(l.to).toBeLessThan(l.from); expect(b.duel.a).toMatchObject({ g: 11, w: 10, best: 10, run: 0, peak: strong }); expect(b.duel.a.last.length).toBe(10); expect(b.team).toEqual({});
  });
  it('the same two cannot push each other up for ever', () => {
    const b = book(); for (let i = 0; i < 60; i++) settle(b, 'duel', [P('a', 0), P('b', 1)], 0, 1e12); const high = b.duel.a.r; settle(b, 'duel', [P('a', 0), P('b', 1)], 0, 1e12); expect(b.duel.a.r).toBe(high); expect(Object.values(b.met)[0]).toBe(61); expect(SAME).toBe(10);
    settle(b, 'duel', [P('b', 0), P('a', 1)], 0, 1e12 + 864e5); expect(b.duel.b.r).toBeGreaterThan(FLOOR); expect(b.duel.a.r).toBeLessThan(high);
  });
  it('whoever leaves loses, also when his team wins', () => { const b = book(), c = settle(b, 'team', [P('a', 0), P('b', 0, true), P('c', 1), P('d', 1)], 0, 1e12); expect(c.map(x => Math.sign(x.to - x.from))).toEqual([1, -1, -1, -1]); expect(b.duel).toEqual({}); });
  it('finds somebody near, and anybody after a while', () => {
    expect(pair([W('a', 1000, 0), W('b', 1600, 0), W('c', 1100, 0)], 1000)!.map(x => x.uid)).toEqual(['a', 'c']); expect(pair([W('a', 1000, 0), W('b', 1900, 0)], 5000)).toBeNull(); expect(pair([W('a', 1000, 0), W('b', 1900, 0)], 31000)).not.toBeNull(); expect(pair([W('a', 1, 0)], 1e9)).toBeNull();
  });
  it('makes even teams and keeps friends together', () => {
    const names = (t: [Waiting[], Waiting[]] | null) => t && t.map(s => s.map(w => w.uid).sort().join('')), q = [W('a', 1300, 0), W('b', 1200, 0), W('c', 1100, 0), W('d', 1000, 0)];
    expect(teams(q, 3000)).toBeNull(); expect(names(teams(q, 13000))!.sort()).toEqual(['ad', 'bc']);
    expect(names(teams([...q, W('e', 1000, 0), W('f', 1000, 0)], 1000))!.map(s => s.length)).toEqual([3, 3]);
    const p = [W('a', 1300, 0, 'X'), W('b', 1200, 0, 'X'), W('c', 1100, 0), W('d', 1000, 0)]; expect(names(teams(p, 40000))!.sort()).toEqual(['ab', 'cd']);
    expect(teams([W('a', 1000, 0, 'X'), W('b', 1000, 0), W('c', 1000, 0), W('d', 1000, 0)], 1e6)).toBeNull(); // he waits for his friend
  });
});

/** Random buttons take ages to win. */
const strong = { on: false }, weak = (m: Match) => m.fighters.forEach(f => { f.hp = f.redHp = strong.on ? 400 : 40; });
/** Browsers playing against the referee's table, with late messages. */
function play(n: number, seed: number, o: { quit?: number; mute?: number; drift?: boolean } = {}) {
  strong.on = o.quit !== undefined || o.mute !== undefined; let rnd = seed; const r = () => { rnd = (rnd * 1664525 + 1013904223) >>> 0; return rnd / 4294967296; }; let now = 0, table!: Table; const res: Result[] = [], box: { at: number; f: () => void }[] = [], heard: Record<string, unknown>[][] = [], games: (Rollback | null)[] = [], go: boolean[] = [];
  const later = (f: () => void, i: number) => { const last = Math.max(now, ...box.filter(b => (b as { i?: number }).i === i).map(b => b.at)); box.push({ at: Math.max(last, now + 20 + r() * 80), f, i } as never); };
  const seats: Seat[] = Array.from({ length: n }, (_, i) => { heard.push([]); games.push(null); go.push(false); return { uid: 'u' + i, name: 'n' + i, char: ['kries', 'darthnox', 'sjo', 'jeth'][i], team: i % 2, send: (m: object) => { const text = JSON.stringify(m); later(() => get(i, JSON.parse(text)), i); } }; });
  const up = (i: number, m: Record<string, unknown>) => { const t = JSON.parse(JSON.stringify(m)); later(() => table.from(i, t, now), n + i); };
  const get = (i: number, m: Record<string, unknown>) => {
    heard[i].push(m); const g = games[i];
    if (m.t === 'begin') { const e = m.entries as Entry[]; const mm = createMatch(e, m.seed as number); weak(mm); games[i] = new Rollback(mm, e.map((_, k) => k + 1), i); games[i]!.onSum = (f, s) => setTimeoutish(() => up(i, { t: 'sum', f, s })); up(i, { t: 'loaded' }); }
    else if (m.t === 'go') go[i] = true; else if (m.t === 'b') g!.receive(m.i as number, m.f as number, m.b as number[]); else if (m.t === 'gone') { const [f, b] = m.b as [number, number[]]; g!.receive(m.i as number, f, b); g!.leave(m.i as number, m.f as number); } else if (m.t === 'truth') g!.accept(m.f as number, m.m as Match);
  };
  const wait: { at: number; f: () => void }[] = [], setTimeoutish = (f: () => void) => wait.push({ at: now + 400, f });
  table = new Table(seats, seed, 'street', 0, x => res.push(x)); weak(table.match); const hold = seats.map(() => 0);
  for (let k = 0; k < 40000 && !(res.length && now > endAt(res)); k++) {
    now += 12; for (const l of [box, wait]) for (let j = 0; j < l.length;) if (l[j].at <= now) l.splice(j, 1)[0].f(); else j++;
    if (o.quit !== undefined && now >= 9000 && now < 9012) { table.leave(o.quit, now); go[o.quit] = false; }
    if (k % 3 === 0) games.forEach((g, i) => { if (!go[i] || !g!.ready || (o.mute === i && now > 9000)) return; if (r() < 0.3) hold[i] = Math.floor(r() * 128); if (o.drift && i === 1 && g!.frame === 100) g!.match.fighters[0].x += 40; g!.advance(hold[i]); const [f, b] = g!.recent(i, 10); up(i, { t: 'b', f, b }); });
    table.tick(now);
  }
  return { table, res, games, heard, now };
}
const ends = new WeakMap<Result[], number>(); let seen = 0; function endAt(r: Result[]) { if (!ends.has(r)) { ends.set(r, 0); seen = 0; } return ++seen > 60 ? -1 : Infinity; }

describe('referee', () => {
  it('plays the same match as the browsers and says who has won, once', () => {
    for (const [n, seed] of [[2, 3], [4, 9]]) { const { table, res, games, heard } = play(n, seed); expect(res.length).toBe(1); expect(res[0]).toMatchObject({ why: 'fight', winner: table.match.winner, left: [] }); expect(heard.flat().some(m => m.t === 'truth')).toBe(false); expect(games[0]!.match.winner).toBe(table.match.winner); }
  });
  it('whoever leaves or falls silent loses; the others are not kept waiting', () => {
    expect(play(2, 4, { quit: 0 }).res[0]).toMatchObject({ winner: 1, left: [0], why: 'left' }); const m = play(2, 4, { mute: 1 }); expect(m.res[0]).toMatchObject({ winner: 0, left: [1] }); expect(m.now).toBeLessThan(20000);
    const got: Result[] = [], s = (uid: string, team: number): Seat => ({ uid, name: uid, char: 'sjo', team, send: () => {} }), t = new Table([s('a', 0), s('b', 1), s('c', 0), s('d', 1)], 6, 'street', 0, x => got.push(x)); for (let i = 0; i < 4; i++) t.from(i, { t: 'loaded' }, 1);
    t.leave(2, 5); expect(got).toEqual([]); t.from(0, { t: 'b', f: 1, b: [0, 0] }, 6); t.from(1, { t: 'b', f: 1, b: [0, 0] }, 6); t.from(3, { t: 'b', f: 1, b: [0, 0] }, 6); expect(t.frame).toBe(3); expect(t.match.fighters[2].cpu).toBe(true); t.leave(0, 7); expect(got[0]).toMatchObject({ winner: 1, left: [0, 2] }); // with one of a pair gone the other fights on
  });
  it('a browser whose match has changed is put right, and changes nothing here', () => { const { heard, res, games, table } = play(2, 3, { drift: true }); expect(heard[1].some(m => m.t === 'truth')).toBe(true); expect(res[0].winner).toBe(table.match.winner); expect(games[1]!.match.winner).toBe(table.match.winner); });
  it('takes nothing but buttons, and only the first word', () => {
    const got: object[] = [], res: Result[] = [], s = (uid: string, team: number): Seat => ({ uid, name: uid, char: 'kries', team, send: m => got.push(m) }), t = new Table([s('a', 0), s('b', 1)], 7, 'street', 0, r => res.push(r));
    t.from(0, { t: 'b', f: 1, b: [16] }, 1); expect(t.tape.pressed[0].length).toBe(1); t.from(0, { t: 'loaded' }, 1); t.from(1, { t: 'loaded' }, 1);
    t.from(0, { t: 'b', f: 1, b: [16, 16] }, 2); t.from(0, { t: 'b', f: 1, b: [0, 0, 5] }, 3); expect(t.tape.pressed[0]).toEqual([0, 16, 16, 5]);
    for (const m of [{ t: 'b', f: 90, b: [1] }, { t: 'b', f: -1, b: [1] }, { t: 'b', f: 4, b: 'x' }, { t: 'b', f: 4, b: [1.5, 'a', null] }, { t: 'b', f: 4, b: new Array(500).fill(1) }, { t: 'result', winner: 0 }, { t: 'truth', f: 1, m: {} }, { t: 'gone', i: 1 }]) t.from(0, m as never, 4);
    expect(t.tape.pressed[0].length).toBe(4); t.from(0, { t: 'b', f: 4, b: [9999] }, 5); expect(t.tape.pressed[0][4]).toBe(9999 & 127); expect(res).toEqual([]); expect(t.frame).toBe(1); expect(checksum(t.match)).toBeGreaterThan(0);
  });
  it('nobody wins when somebody cannot load it', () => { const res: Result[] = [], s = (uid: string, team: number): Seat => ({ uid, name: uid, char: 'sjo', team, send: () => {} }), t = new Table([s('a', 0), s('b', 1)], 7, 'street', 0, r => res.push(r)); t.from(0, { t: 'loaded' }, 1); t.tick(119000); expect(res).toEqual([]); t.tick(121000); expect(res[0].why).toBe('off'); });
});
