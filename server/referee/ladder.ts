/** The numbers of the ladder: ratings, results and who has met whom. Plain data and no network, so it can be tested. */
export type Mode = 'duel' | 'team'; // team: 2 vs 2 and 3 vs 3 share one rating
export interface Rank { name: string; r: number; g: number; w: number; peak: number; run: number; best: number; last: { won: 0 | 0.5 | 1; by: number; at: number; vs: string[] }[] }
export interface Book { duel: Record<string, Rank>; team: Record<string, Rank>; day: string; met: Record<string, number> }
export const START = 1000, FLOOR = 100, SAME = 10; // after ten matches a day against the same person nothing is won or lost any more
export const book = (): Book => ({ duel: {}, team: {}, day: '', met: {} });
export const rank = (b: Book, mode: Mode, uid: string, name: string): Rank => { const o = b[mode][uid] ??= { name, r: START, g: 0, w: 0, peak: START, run: 0, best: 0, last: [] }; o.name = name; return o; };
export interface Player { uid: string; name: string; team: number; left?: boolean }
export interface Change { uid: string; from: number; to: number; won: 0 | 0.5 | 1 }

/** Writes a finished match down. winner: a team, or -2 for a draw. Whoever left has lost, whatever his team did. */
export function settle(b: Book, mode: Mode, all: Player[], winner: number, now: number): Change[] {
  const day = new Date(now).toISOString().slice(0, 10); if (b.day !== day) { b.day = day; b.met = {}; }
  const mean = (t: number) => { const o = all.filter(p => p.team === t).map(p => rank(b, mode, p.uid, p.name).r); return o.reduce((x, y) => x + y, 0) / o.length; }, level = [mean(0), mean(1)];
  const key = (x: string, y: string) => [x, y].sort().join(' '), foes = (p: Player) => all.filter(o => o.team !== p.team);
  const worth = new Map(all.map(p => [p.uid, foes(p).every(o => (b.met[key(p.uid, o.uid)] ?? 0) >= SAME) ? 0 : 1]));
  const out = all.map((p): Change => {
    const o = rank(b, mode, p.uid, p.name), won = p.left ? 0 : winner === -2 ? 0.5 : winner === p.team ? 1 : 0, hope = 1 / (1 + 10 ** ((level[1 - p.team] - level[p.team]) / 400));
    let by = Math.round((o.g < 10 ? 40 : 24) * (won - hope)) * worth.get(p.uid)!; if (won === 1 && worth.get(p.uid)) by = Math.max(1, by); if (p.left) by = Math.min(by, -10); // leaving always costs something
    return { uid: p.uid, from: o.r, to: Math.max(FLOOR, o.r + by), won };
  });
  for (const c of out) {
    const p = all.find(q => q.uid === c.uid)!, o = b[mode][c.uid]; o.r = c.to; o.g++; if (c.won === 1) { o.w++; o.run++; o.best = Math.max(o.best, o.run); } else if (!c.won) o.run = 0; o.peak = Math.max(o.peak, o.r);
    o.last.unshift({ won: c.won, by: c.to - c.from, at: now, vs: foes(p).map(f => f.name) }); o.last.length = Math.min(o.last.length, 10);
  }
  for (const p of all) if (p.team === 0) for (const f of foes(p)) b.met[key(p.uid, f.uid)] = (b.met[key(p.uid, f.uid)] ?? 0) + 1;
  return out;
}
export const top = (b: Book, mode: Mode, n = 100) => Object.values(b[mode]).filter(o => o.g).sort((x, y) => y.r - x.r || y.w - x.w).slice(0, n).map(o => ({ name: o.name, r: o.r, g: o.g, w: o.w }));

// ---------------------------------------------------------------- finding opponents
export interface Waiting { uid: string; r: number; since: number; party: string }
/** How far apart two ratings may be: more the longer somebody waits, and anything after half a minute. */
const reach = (since: number, now: number) => (now - since > 30000 ? Infinity : 150 + ((now - since) / 1000) * 25);
export function pair<T extends Waiting>(q: T[], now: number): [T, T] | null {
  for (const a of [...q].sort((x, y) => x.since - y.since)) { const b = q.filter(o => o.uid !== a.uid && Math.abs(o.r - a.r) <= Math.max(reach(a.since, now), reach(o.since, now))).sort((x, y) => Math.abs(x.r - a.r) - Math.abs(y.r - a.r))[0]; if (b) return [a, b]; }
  return null;
}
/** Two even teams. Friends with the same code stay together, and a code waits until at least two have entered it. Three against three if there are enough people, two against two after a short wait. */
export function teams<T extends Waiting>(q: T[], now: number): [T[], T[]] | null {
  const groups = new Map<string, T[]>(); for (const w of q) { const k = w.party ? 'p' + w.party : 'u' + w.uid; groups.set(k, [...(groups.get(k) ?? []), w]); }
  const units = [...groups.values()].filter(u => !u[0].party || (u.length > 1 && now - Math.max(...u.map(w => w.since)) > 6000)).sort((x, y) => Math.min(...x.map(w => w.since)) - Math.min(...y.map(w => w.since))).slice(0, 9);
  if (units.length < 2) return null; const first = Math.min(...units[0].map(w => w.since)), mean = (t: T[]) => t.reduce((s, w) => s + w.r, 0) / t.length;
  for (const size of now - first > 12000 ? [3, 2] : [3]) {
    let best: [T[], T[]] | null = null, gap = Infinity;
    const go = (i: number, a: T[], b: T[]) => {
      if (a.length > size || b.length > size) return; if (a.length === size && b.length === size) { const g = Math.abs(mean(a) - mean(b)); if (g < gap) { gap = g; best = [a, b]; } return; } if (i === units.length) return;
      go(i + 1, [...a, ...units[i]], b); if (i) { go(i + 1, a, [...b, ...units[i]]); go(i + 1, a, b); } // whoever waits longest is always in
    };
    go(0, [], []); if (best && gap <= reach(first, now)) return best;
  }
  return null;
}
