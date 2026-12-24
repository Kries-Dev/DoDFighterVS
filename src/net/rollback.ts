import { cloneMatch, step } from '../sim/sim';
import type { GameEvent, Match } from '../sim/types';

/** Rollback: everybody plays on at once with a guess of what the others press (whatever they pressed last).
 *  When the real buttons arrive and the guess was wrong, the match goes back to that moment and is played again. */
export const DELAY = 1;          // own buttons count one tick later, so most of the others' arrive in time
export const WINDOW = 10;        // never further ahead of the slowest than this
export const LEFT = 1 << 8;      // instead of buttons: this player is gone, the computer takes over
const SUM_EVERY = 60;

export function checksum(m: Match): number {
  let h = 2166136261;
  const put = (n: number) => { h = Math.imul(h ^ (Math.round(n * 1000) | 0), 16777619); };
  put(m.tick); put(m.rng >>> 1); put(m.nextId);
  for (const f of m.fighters) { put(f.id); put(f.x); put(f.y); put(f.z); put(f.hp); put(f.mp); put(f.t); }
  for (const s of m.shots) { put(s.id); put(s.x); put(s.z); }
  return h >>> 0;
}

export class Rollback {
  frame = 0;                                     // ticks played so far, guessed ones included
  private pressed: number[][];                   // per seat, per frame
  private known: number[];                       // per seat: everything before this frame has arrived
  private gone: number[];                        // per seat: the computer plays from this frame on
  private saved = new Map<number, Match>();
  private dirty = Infinity;                      // earliest frame that was played with a wrong guess
  private shown: { f: number; key: string; claimed: boolean }[] = [];
  private summed = 0;
  onSum: (frame: number, sum: number) => void = () => {};
  rewinds = 0;

  /** seats: the fighter id of each player; mine: which seat plays here. */
  constructor(public match: Match, readonly seats: number[], readonly mine: number) {
    this.pressed = seats.map(() => new Array(DELAY).fill(0)); this.known = seats.map(() => DELAY); this.gone = seats.map(() => Infinity);
  }

  /** The first frame of which not everybody's buttons are known. */
  get settled() { return Math.min(...this.known.map((k, i) => (k >= this.gone[i] ? Infinity : k))); }
  /** False while somebody is too far behind: then wait. */
  get ready() { return this.frame - this.settled < WINDOW; }
  /** Seats everybody is waiting for. */
  get waitingFor() { return this.known.map((k, i) => i !== this.mine && k < this.gone[i] && this.frame - k >= WINDOW ? i : -1).filter(i => i >= 0); }

  private at(seat: number, f: number) { return f >= this.gone[seat] ? LEFT : f < this.known[seat] ? this.pressed[seat][f] : this.pressed[seat][f] ?? this.pressed[seat][this.known[seat] - 1]; }
  private play(m: Match, f: number) {
    const inputs: Record<number, number> = {};
    this.seats.forEach((id, s) => { const b = this.at(s, f); if (b & LEFT) { const o = m.fighters.find(q => q.id === id); if (o) o.cpu = true; } else inputs[id] = b; });
    step(m, inputs);
  }
  /** Only what has not been seen or heard yet; a hit that moved by a tick or two is the same hit. */
  private fresh(f: number, events: GameEvent[]): GameEvent[] {
    return events.filter(e => {
      const key = `${e.kind}:${e.who}:${e.with ?? ''}`, old = this.shown.find(s => !s.claimed && s.key === key && Math.abs(s.f - f) <= 8);
      if (old) { old.claimed = true; old.f = f; return false; }
      this.shown.push({ f, key, claimed: true }); return true;
    });
  }

  /** Buttons from another player, starting at frame `from`. */
  receive(seat: number, from: number, buttons: number[]) {
    if (seat === this.mine || !this.seats[seat] || !Number.isInteger(from) || from < 0 || from > this.known[seat] + 600) return;
    buttons.forEach((b, i) => {
      const f = from + i; if (f < this.known[seat] || f >= this.gone[seat]) return;
      if (this.pressed[seat][f] !== undefined) return;
      const guess = f < this.frame ? this.at(seat, f) : b; this.pressed[seat][f] = b & 127;
      if (guess !== (b & 127)) this.dirty = Math.min(this.dirty, f);
    });
    // a gap may have been guessed with the newest known buttons, so moving on can change the guesses after it
    const was = this.known[seat]; while (this.pressed[seat][this.known[seat]] !== undefined) this.known[seat]++;
    if (this.known[seat] > was && this.known[seat] < this.frame) this.dirty = Math.min(this.dirty, this.known[seat]);
  }
  /** What one seat pressed lately, to be sent (again): [first frame, buttons]. */
  recent(seat: number, count = 8): [number, number[]] { const to = this.known[seat], from = Math.max(0, to - count); return [from, this.pressed[seat].slice(from, to)]; }
  lastOf(seat: number) { return this.known[seat]; }
  /** The computer takes over a seat. Without a frame: from the first one that is missing. Returns that frame. */
  leave(seat: number, from = this.known[seat]): number { if (this.gone[seat] === Infinity) { this.gone[seat] = from; if (from < this.frame) this.dirty = Math.min(this.dirty, from); } return this.gone[seat]; }

  private correct(news: GameEvent[]) {
    const from = this.dirty; this.dirty = Infinity; if (from >= this.frame) return;
    const back = this.saved.get(from); if (!back) return;
    this.rewinds++; for (const s of this.shown) if (s.f >= from) s.claimed = false;
    const m = cloneMatch(back);
    for (let f = from; f < this.frame; f++) { this.saved.set(f, cloneMatch(m)); this.play(m, f); news.push(...this.fresh(f, m.events)); }
    this.match = m;
  }
  /** One tick with the buttons pressed here. Returns what there is to see and hear. Only call when ready. */
  advance(buttons: number): GameEvent[] {
    const news: GameEvent[] = [], mine = this.pressed[this.mine];
    if (this.gone[this.mine] === Infinity) { mine[this.frame + DELAY] = buttons & 127; this.known[this.mine] = this.frame + DELAY + 1; }
    this.correct(news);
    this.saved.set(this.frame, cloneMatch(this.match)); this.play(this.match, this.frame); news.push(...this.fresh(this.frame, this.match.events)); this.frame++;
    const sure = Math.min(this.settled, this.frame - 1);
    while (this.summed + SUM_EVERY <= sure) { this.summed += SUM_EVERY; const s = this.saved.get(this.summed); if (s) this.onSum(this.summed, checksum(s)); }
    for (const f of this.saved.keys()) if (f < sure - 1 && f < this.summed + SUM_EVERY) this.saved.delete(f);
    this.shown = this.shown.filter(s => s.f > this.frame - 40);
    return news;
  }
  /** The newest state nobody can change any more, for a player whose match has drifted. */
  truth(): [number, Match] | null { const f = Math.min(this.settled, this.frame - 1), m = this.saved.get(f); return m && this.dirty > f ? [f, m] : null; }
  accept(f: number, m: Match) { if (f > this.frame || f < this.frame - 400) return false; this.saved.set(f, m); this.dirty = Math.min(this.dirty, f); for (let g = f + 1; g < this.frame; g++) this.saved.delete(g); this.summed = Math.max(this.summed, f - (f % SUM_EVERY)); return true; }
}
