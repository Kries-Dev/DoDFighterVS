import { CHARACTERS } from './sim/moves';
import type { Match } from './sim/types';

/** Three combos to begin with for every fighter, found with tools/combos.test.ts and checked in test/starters.test.ts: true combos on a standing DarthNox from anywhere
 *  between touching and an arm's length, nothing has to be pressed at an exact moment. A attack, UA with up held, rA out of a run, jA in the air, DFA and so on the specials. */
export const STARTERS: Record<string, string[]> = {
  darthnox: ['A A DUA', 'A A DUA DFA', 'rA DUA A A A'],
  kries: ['A A DDJ', 'A A UA DFJ', 'A A A A DDJ'],
  mathilde: ['A A A A DFJ', 'A A A A DDA', 'DDA A DJA A'],
  cod1eh: ['A A A', 'A A A DFA', 'DDA A A A'],
  j4jc3: ['A A DFA', 'A A A jA', 'A A A DUA'],
  godschalk: ['A A DDJ', 'A A DDJ A A', 'A A DDJ DDJ DDJ'],
  sjo: ['A A A A', 'rA DDA A', 'A A A A DFA'],
  jeth: ['A A DUA', 'A A DDA', 'rA DUA'],
  briefkees: ['DUA A A A', 'DUA jA A', 'DUA A A DDA A'],
  iamkaos: ['DDA rA', 'DDA jA', 'DDA jA A'],
  cragg: ['A A A DUA', 'A DUJ A A', 'A A A DFA'],
  craggex: ['A A DUA', 'A A DUA A', 'A A DUA DUJ'],
  // the bosses, for the admin page
  ironhide: ['A A A', 'DUA jA', 'A A DUA jA'],
  urrbot: ['A A A', 'DFA A A A', 'A A DUA jA A'],
  dss: ['A A DDA', 'DUA A', 'A A DUA jA A'],
  benniwr: ['A A A A', 'A A A A DFJ', 'A A A DUJ jA A'],
  eisomarto: ['A A DDA', 'A A A DFA', 'A A DUA jA'],
  keentitan: ['A A A', 'A A DDA', 'A A DUA jA A'],
};

/** Follows what somebody does in practice and says how far along each starter he is. */
export class Coach {
  private row: string[] = []; private state = ''; private move = ''; private t = 0; private hits = 0; private fresh = true; private char = '';
  /** Steps done of each combo, and which have been done from start to end. */
  at: number[] = []; done: boolean[] = [];
  reset(char = '') { this.char = char; this.row = []; this.fresh = true; this.at = (STARTERS[char] ?? []).map(() => 0); this.done = this.at.map(() => false); }
  tick(m: Match, me: number) {
    const f = m.fighters.find(o => o.id === me), p = m.practice; if (!f || !p) return; if (f.char !== this.char) this.reset(f.char);
    const now = f.state === 'move' ? f.move : '', before = CHARACTERS[f.char].moves[this.move], began = !!now && (now !== this.move || f.t < this.t) && !(before && now !== this.move && JSON.stringify({ ...before, next: 0 }).includes(`"${now}"`)); // a grab that turns into its throw is still the same step
    const up = (n: string) => !!CHARACTERS[f.char].moves[n]?.leap && !CHARACTERS[f.char].moves[n].hits.length && !!CHARACTERS[f.char].moves[n].next; // jumping after somebody: the blow that follows is the step
    if (!p.over) this.fresh = false; else if (!this.fresh) { this.row = []; this.fresh = true; } // the dummy is free again
    if (began && !up(now)) {
      const c = CHARACTERS[f.char], special = Object.keys(c.specials).find(k => c.specials[k] === now), step = special ? now : this.state === 'run' ? 'run' : this.state === 'air' || this.state === 'dash' || up(this.move) ? 'jump' : 'A';
      if (this.fresh) this.row = []; this.row.push(step); this.hits = p.over ? 0 : p.hits;
    }
    this.state = f.state; this.move = now; this.t = f.t;
    const landed = !p.over && p.hits > this.hits, full = this.row.length - (landed ? 0 : 1), is = (token: string) => (token === 'A' || token === 'UA' ? 'A' : token === 'rA' ? 'run' : token === 'jA' ? 'jump' : CHARACTERS[f.char].specials[token]);
    (STARTERS[f.char] ?? []).forEach((line, i) => { const want = line.split(' '); this.at[i] = this.row.length <= want.length && this.row.every((s, k) => s === is(want[k])) ? Math.max(0, full) : 0; if (this.at[i] === want.length) this.done[i] = true; });
  }
}
