import { CHARACTERS } from '../sim/moves';
import { actOf, STAGES } from '../sim/stage';
const ROAD = STAGES.filter((_, i) => actOf(i) === 1).length; // stage 1 from 1-1 to the throne hall
import type { Fighter, GameEvent, Match } from '../sim/types';

/** What a player has done. The same shape holds the totals and what one evening adds to them. These numbers come from the player's own
 *  browser, so they are for fun: nothing that ranks players may be taken from here. */
export interface Stats {
  games: number; wins: number; onGames: number; onWins: number; teamGames: number; teamWins: number; // on: against other people; team: 2 vs 2 and 3 vs 3 together
  secs: number; kos: number; walls: number; bosses: number; perfect: number; close: number; parts: number; roads: number;
  hits: number; dmg: number; far: number; fast: number;         // the best ones; fast: seconds for the whole road, 0 = never finished
  run: number; best: number; first: number; lost: boolean;      // wins in a row: now, the most, before the first loss, and whether there was one
  f: Record<string, { g: number; w: number; t: number }>;
}
export const blank = (): Stats => ({ games: 0, wins: 0, onGames: 0, onWins: 0, teamGames: 0, teamWins: 0, secs: 0, kos: 0, walls: 0, bosses: 0, perfect: 0, close: 0, parts: 0, roads: 0, hits: 0, dmg: 0, far: 0, fast: 0, run: 0, best: 0, first: 0, lost: false, f: {} });
const SUMS = ['games', 'wins', 'onGames', 'onWins', 'teamGames', 'teamWins', 'secs', 'kos', 'walls', 'bosses', 'perfect', 'close', 'parts', 'roads'] as const, TOPS = ['hits', 'dmg', 'far'] as const;
/** The totals with something newer added. */
export function merge(a: Stats, b: Stats): Stats {
  const r = { ...blank(), ...a, f: { ...a.f } };
  for (const k of SUMS) r[k] += b[k]; for (const k of TOPS) r[k] = Math.max(r[k], b[k]);
  r.fast = r.fast && b.fast ? Math.min(r.fast, b.fast) : r.fast || b.fast;
  r.best = Math.max(r.best, b.best, r.run + b.first); if (!r.lost) r.first += b.first; r.run = b.lost ? b.run : r.run + b.run; r.lost ||= b.lost;
  for (const [c, n] of Object.entries(b.f)) { const o = r.f[c] ?? { g: 0, w: 0, t: 0 }; r.f[c] = { g: o.g + n.g, w: o.w + n.w, t: o.t + n.t }; }
  return r;
}
/** Anything read from storage or the network, made safe. */
export function tidy(x: unknown): Stats {
  const r = blank(), o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, n = (v: unknown) => (typeof v === 'number' && isFinite(v) && v > 0 ? Math.round(v) : 0);
  for (const k of Object.keys(r) as (keyof Stats)[]) if (typeof r[k] === 'number') (r as unknown as Record<string, number>)[k] = n(o[k]);
  r.lost = o.lost === true; for (const [c, v] of Object.entries((o.f ?? {}) as Record<string, Record<string, unknown>>)) if (Object.hasOwn(CHARACTERS, c) && v) r.f[c] = { g: n(v.g), w: n(v.w), t: n(v.t) };
  return r;
}

const FREE = ['idle', 'walk', 'run', 'getup', 'defend', 'dead'];
/** Watches one player's fight and says at the end what it adds. */
export class Recorder {
  private s = blank(); private me = 0; private char = ''; private team = 0; private solo = false; private mates = false; private people = false; private low = 0; private ticks = 0; private on = false;
  private row = new Map<number, number>(); private down = new Set<number>(); private road = { next: -1, ticks: 0 };
  constructor(private pace: number) {} // ticks a second
  begin(m: Match, me: number) {
    const f = m.fighters.find(o => o.id === me); this.on = !!f && !m.practice; if (!f || !this.on) return;
    this.s = blank(); this.row.clear(); this.down.clear(); this.me = me; this.char = f.char; this.team = f.team; this.ticks = 0; this.low = f.hp;
    this.solo = m.fighters.filter(o => o.team === f.team && !o.summon).length === 1; // with friends nobody can tell whose blow it was
    this.mates = m.fighters.some(t => !t.summon && m.fighters.filter(o => o.team === t.team && !o.summon).length > 1);
    this.people = m.fighters.some(o => o.team !== f.team && !o.cpu);
    if (m.stage) this.road = m.stage.n > 0 && this.road.next === m.stage.n ? this.road : { next: -1, ticks: m.stage.n ? -1 : 0 };
  }
  tick(m: Match, events: GameEvent[]) {
    if (!this.on || m.winner !== -1 && m.tick > m.overAt + 45) return; const s = this.s; if (m.winner === -1) this.ticks++;
    const own = m.fighters.find(o => o.id === this.me); if (own) this.low = Math.min(this.low, own.hp);
    const foe = (o?: Fighter): o is Fighter => !!o && o.team !== this.team && !o.summon;
    for (const o of m.fighters) if (foe(o)) { if (FREE.includes(o.state)) this.row.delete(o.id); if (this.solo) s.dmg = Math.max(s.dmg, o.combo); }
    for (const e of events) {
      const o = m.fighters.find(x => x.id === e.who); if (!foe(o)) continue;
      const out = e.kind === 'ko' && !this.down.has(e.who); if (out) this.down.add(e.who); // somebody who is down can be hit once more
      if (out && CHARACTERS[o.char].boss) s.bosses++;
      if (!this.solo) continue;
      if (out) s.kos++; if (e.kind === 'wall') s.walls++;
      if (e.kind === 'hit' || e.kind === 'knock') { const n = (this.row.get(e.who) ?? 0) + 1; this.row.set(e.who, n); s.hits = Math.max(s.hits, n); }
    }
  }
  /** Once, when the fight is over. */
  end(m: Match): Stats | null {
    if (!this.on || m.winner === -1) return null; this.on = false;
    const s = this.s, won = m.winner === this.team, own = m.fighters.find(o => o.id === this.me), n = { g: 0, w: 0, t: Math.round(this.ticks / this.pace) }; s.secs = n.t; s.f[this.char] = n;
    if (m.stage) {
      if (this.road.ticks >= 0) this.road.ticks += this.ticks; this.road.next = won ? m.stage.n + 1 : -1;
      if (won) { s.parts = 1; s.far = m.stage.n + 1; if (s.far === ROAD) { s.roads = 1; if (this.road.ticks > 0) s.fast = Math.max(1, Math.round(this.road.ticks / this.pace)); } }
      return s;
    }
    s.games = n.g = 1; if (this.people) s.onGames = 1; if (this.mates) s.teamGames = 1;
    if (won) { s.wins = n.w = s.run = s.first = s.best = 1; if (this.people) s.onWins = 1; if (this.mates) s.teamWins = 1; if (this.low >= CHARACTERS[this.char].hp) s.perfect = 1; if (own && own.hp > 0 && own.hp <= CHARACTERS[this.char].hp * 0.1) s.close = 1; } else s.lost = true;
    return s;
  }
}

const heroes = (s: Stats, k: 'g' | 'w') => Object.values(s.f).filter(v => v[k] > 0).length;
/** id, name, what it takes, how far somebody is, how far he has to get. */
export const FEATS: [string, string, string, (s: Stats) => number, number][] = [
  ['blood', 'First blood', 'Win a fight', s => s.wins, 1],
  ['fifty', 'Reaper', 'Win 50 fights', s => s.wins, 50],
  ['people', 'Not a machine', 'Beat another player online', s => s.onWins, 1],
  ['streak', 'Unstoppable', 'Win 10 fights in a row', s => s.best, 10],
  ['perfect', 'Untouched', 'Win without losing any health', s => s.perfect, 1],
  ['close', 'Back from the grave', 'Win with a tenth of your health or less', s => s.close, 1],
  ['hits', 'Combo artist', 'Land 20 hits in one combo', s => s.hits, 20],
  ['damage', 'Heavy hands', 'Do 250 damage in one combo', s => s.dmg, 250],
  ['walls', 'Interior designer', 'Bounce 100 enemies off a wall', s => s.walls, 100],
  ['kos', 'Undertaker', 'Knock out 500 enemies', s => s.kos, 500],
  ['gate', 'Through the gate', 'Clear stage 1-1', s => s.far, 1],
  ['road', 'The fortress is yours', 'Clear stage 1-5', s => s.far, 5],
  ['fast', 'No time to bleed', 'Finish stage 1 within 15 minutes', s => (s.fast && s.fast <= 900 ? 1 : 0), 1],
  ['bosses', 'Boss hunter', 'Beat 25 bosses', s => s.bosses, 25],
  ['all', 'Know them all', 'Fight with 11 different fighters', s => heroes(s, 'g'), 11],
  ['allwin', 'Master of all', 'Win with 11 different fighters', s => heroes(s, 'w'), 11],
];
