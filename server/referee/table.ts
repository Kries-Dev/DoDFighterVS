import { cloneMatch, createMatch, step, type Entry } from '../../src/sim/sim';
import type { Match } from '../../src/sim/types';
import { checksum, DELAY } from '../../src/net/rollback';

export interface Seat { uid: string; name: string; char: string; team: number; send(m: object): void }
export interface Result { winner: number; left: number[]; why: 'fight' | 'left' | 'time' | 'off'; frames: number }
/** One ranked match. The browsers send nothing but buttons; the match that counts is played here. */
export class Table {
  match: Match; frame = 0; going = false; over: Result | null = null; private readonly entries: Entry[];
  private pressed: number[][]; private known: number[]; private gone: number[]; private loaded: boolean[]; private sums = new Map<number, number>(); private fixed: number[];
  private moved: number[]; private spent: number[]; private began: number; private paced = 0;
  /** ended: called once, when it is known who has won. */
  constructor(readonly seats: Seat[], readonly seed: number, readonly place: string, now: number, private ended: (r: Result) => void) {
    this.entries = seats.map(s => ({ char: s.char, team: s.team, cpu: false })); this.match = createMatch(this.entries, seed); this.began = now;
    this.pressed = seats.map(() => new Array(DELAY).fill(0)); this.known = seats.map(() => DELAY); this.gone = seats.map(() => Infinity); this.loaded = seats.map(() => false); this.fixed = seats.map(() => 0); this.moved = seats.map(() => now); this.spent = seats.map(() => 0);
    const players = seats.map((s, i) => ({ seat: i + 1, name: s.name, char: s.char, team: s.team, ping: 0, ready: true })), order = players.map(p => p.seat);
    seats.forEach((s, i) => { s.send({ t: 'seat', seat: i + 1 }); s.send({ t: 'lobby', players, fill: 'even', stage: -1, place }); s.send({ t: 'begin', entries: this.entries, order, seed, stage: -1, place }); });
  }
  private all(m: object, but = -1) { this.seats.forEach((s, i) => { if (i !== but && this.gone[i] === Infinity) s.send(m); }); }
  /** What was pressed, for keeping. */
  get tape() { return { seed: this.seed, place: this.place, players: this.seats.map(s => ({ uid: s.uid, name: s.name, char: s.char, team: s.team })), gone: this.gone.map(g => (g === Infinity ? -1 : g)), pressed: this.pressed }; }
  from(i: number, m: Record<string, unknown>, now: number) {
    if (this.gone[i] !== Infinity) return;
    if (m.t === 'loaded' && !this.loaded[i]) { this.loaded[i] = true; this.whenLoaded(now); }
    else if (m.t === 'b' && this.going) {
      const from = Number(m.f), b = m.b; if (!Array.isArray(b) || !Number.isInteger(from) || from < 0 || from > this.known[i] || b.length > 64) return; const was = this.known[i];
      // the first word counts: nobody can change a button afterwards
      b.forEach((v, k) => { if (from + k === this.known[i] && Number.isInteger(v)) { this.pressed[i][this.known[i]++] = v & 127; } });
      if (this.known[i] === was) return; const quiet = now - this.moved[i]; if (quiet > 1000) this.spent[i] += quiet - 1000; this.moved[i] = now;
      this.all({ t: 'b', i, f: was, b: this.pressed[i].slice(was, this.known[i]) }, i); this.play(now);
    } else if (m.t === 'sum' && Number.isInteger(m.f)) {
      const own = this.sums.get(m.f as number); if (own !== undefined && own !== m.s && now - this.fixed[i] > 700) { this.fixed[i] = now; this.seats[i].send({ t: 'truth', f: this.frame, m: cloneMatch(this.match) }); }
    }
  }
  private whenLoaded(now: number) { if (!this.going && !this.over && this.loaded.every((l, i) => l || this.gone[i] !== Infinity)) { this.going = true; this.moved.fill(now); this.began = now; this.all({ t: 'go' }); } }
  private play(now: number) {
    const to = Math.min(...this.known.map((k, i) => (this.gone[i] !== Infinity ? Infinity : k))); if (to === Infinity) return;
    while (this.frame < to) {
      const inputs: Record<number, number> = {}; this.seats.forEach((_, i) => { if (this.frame >= this.gone[i]) { const o = this.match.fighters.find(f => f.id === i + 1); if (o) o.cpu = true; } else inputs[i + 1] = this.pressed[i][this.frame]; });
      step(this.match, inputs); this.frame++; if (this.frame % 60 === 0) { this.sums.set(this.frame, checksum(this.match)); this.sums.delete(this.frame - 1200); }
      if (this.match.winner !== -1 && !this.over) this.finish(this.match.winner, 'fight');
    }
    if (!this.over && now - this.began > 900000) this.finish(-2, 'time');
  }
  /** Somebody's connection has ended, or he gave up. */
  leave(i: number, now: number) {
    if (this.gone[i] !== Infinity) return; const f = this.gone[i] = this.known[i], from = Math.max(0, f - 40); this.all({ t: 'gone', i, f, b: [from, this.pressed[i].slice(from, f)] });
    if (this.over) { this.play(now); return; }
    const here = [0, 1].map(t => this.seats.some((s, k) => s.team === t && this.gone[k] === Infinity));
    if (!here[0] || !here[1]) this.finish(here[0] ? 0 : here[1] ? 1 : -2, 'left'); else { this.whenLoaded(now); this.play(now); }
  }
  private finish(winner: number, why: Result['why']) { if (this.over) return; this.over = { winner, why, left: this.gone.flatMap((g, i) => (g === Infinity ? [] : [i])), frames: this.frame }; this.ended(this.over); }
  /** A few times a second. */
  tick(now: number) {
    if (this.over) return;
    if (!this.going) { if (now - this.began > 120000) this.finish(-2, 'off'); return; } // somebody could not load it: nobody wins or loses
    const last = Math.min(...this.known.filter((_, i) => this.gone[i] === Infinity));
    // silent, or holding everybody up again and again
    this.known.forEach((k, i) => { if (!this.over && this.gone[i] === Infinity && k === last && (now - this.moved[i] > 8000 || this.spent[i] + Math.max(0, now - this.moved[i] - 1000) > 25000)) { this.seats[i].send({ t: 'out' }); this.leave(i, now); } });
    if (now - this.paced > 500) { this.paced = now; this.seats.forEach((s, i) => { const o = this.known.filter((_, k) => k !== i && this.gone[k] === Infinity); if (o.length && this.gone[i] === Infinity) s.send({ t: 'pace', a: (this.known[i] - o.reduce((x, y) => x + y, 0) / o.length) / 2 }); }); }
  }
}
