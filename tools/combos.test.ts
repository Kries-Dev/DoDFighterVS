// The best combos the rules allow, by search, in moves a person can press. Copy to test/ and run; WHO=sjo,cod1eh MP=500 WALL=0,130 (from the victim to the wall, 0 = none) STYLE=0 OUT=/tmp/combos.json to choose.
// Steps: A attack, UA attack with up held, J jump, rA run in and attack, jA jump in and attack, DFA... specials, hDUJ held to the full; ~6 waits six ticks first. 
// The victim holds block from the first hit on, so whatever is not a true combo is blocked. STEPS=5: at most that many. EASY=3: only presses that also work three ticks (a tenth of a second) after the first moment they are possible. Attack, jump and specials can be pressed 8 to 12 ticks early, so only running in and pauses need this.
// `slack`: for every step, how many ticks after that first moment it still connects; the smallest one is what makes a combo hard.
import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { CHARACTERS, HEROES } from '../src/sim/moves';
import { cloneMatch, createMatch, step } from '../src/sim/sim';
import { Btn, type Match } from '../src/sim/types';
const F = Btn.right, SEQ: Record<string, number> = { DFA: F, DUA: Btn.up, DDA: Btn.down, DFJ: F, DUJ: Btn.up, DDJ: Btn.down, DJA: Btn.jump };
const busy = ['hurt', 'fall', 'wall', 'held', 'dizzy'], WIDE = 1e6, HP = 5000;
const EASY = Number(process.env.EASY ?? 0), STEPS = Number(process.env.STEPS ?? 14), RUNS = Number(process.env.RUNS ?? 99), PLAIN = !!process.env.PLAIN; // PLAIN: standing on the ground, no jumping, running, pauses or charging
interface Node { at?: number; m: Match; path: string[]; dmg: number; mp: number; free: boolean; log: string[] }
function act(n: Node, token: string, late = 0): Node | null {
  const m = cloneMatch(n.m), [a, o] = m.fighters; let free = n.free, mp = n.mp, spent = a.mp; const [what, wait] = token.split('~'), start = o.hp, log: string[] = [];
  let count = 0, first = -1;
  const go = (b: number) => { if (free) return; count++; step(m, { 1: b, 2: o.hp < HP - 1 ? Btn.defend : 0 }); if (a.mp < spent) mp += spent - a.mp; spent = a.mp; if (o.hp < HP && !busy.includes(o.state)) free = true; };
  const toward = () => (o.x > a.x ? F : Btn.left), still = () => a.state === 'move' ? a.move : a.state;
  for (let i = 0; i < +(wait ?? 0) + late && !free; i++) go(0);
  let began = false, was = still(), t0 = a.t;
  const fresh = () => { const now = still(), yes = a.state === 'move' && (now !== was || a.t < t0); was = now; t0 = a.t; return yes; };
  if (what === 'A' || what === 'UA') { const b = Btn.attack | (what === 'UA' ? Btn.up : 0); for (let i = 0; i < 64 && !began && !free; i++) { go(i % 3 ? (what === 'UA' ? Btn.up : 0) : b); began = fresh(); } }
  else if (what === 'J') { for (let i = 0; i < 34 && !began && !free; i++) { go(i % 3 ? 0 : Btn.jump); began = fresh() || (a.state === 'air' && i > 2); } }
  else if (what === 'rA') { for (let i = 0; i < 44 && a.state !== 'run' && !free; i++) go(i % 2 ? 0 : toward()); if (a.state !== 'run' && !free) return null; first = count - 3; for (let i = 0; i < 40 && a.state === 'run' && !free; i++) { go(Math.abs(o.x - a.x) < 105 ? Btn.attack : a.face * (o.x - a.x) > 0 ? 0 : 0); if ((began = fresh())) break; } }
  else if (what === 'jA') { for (let i = 0; i < 34 && a.state !== 'air' && !free; i++) go((i % 3 ? 0 : Btn.jump) | toward()); first = count - 4; for (let i = 0; i < 30 && a.state === 'air' && !free; i++) { go(a.vy < 9 && i % 2 === 0 ? Btn.attack : 0); if ((began = fresh())) break; } }
  else { const c = what.replace('h', ''), dir = SEQ[c] === F ? toward() : SEQ[c], end = c[2] === 'A' ? Btn.attack : Btn.jump, name = CHARACTERS[a.char].specials[c]; for (let k = 0; k < 5 && !began && !free; k++) for (const b of [Btn.defend, 0, dir, 0, end, ...(what[0] === 'h' ? [] : [0, 0])]) { go(b); if (fresh() && a.move === name) { began = true; break; } } if (began && what[0] === 'h') for (let i = 0; i < 62 && !free; i++) go(end); }
  if (first < 0) first = count - (what === 'A' || what === 'UA' || what === 'J' ? 1 : 5);
  if (!began && !free) return null;
  const at = still(); for (let i = 0; i < 46 && !free && o.hp >= start && still() === at; i++) go(0); // until it lands
  if (o.hp < start) log.push(`${what}=${at} ${HP - o.hp}${o.state === 'wall' ? ' wall' : ''}`); else log.push(`${what}=${at}`);
  return { at: Math.max(0, first - +(wait ?? 0)), m, path: [...n.path, token], dmg: HP - o.hp, mp, free, log: [...n.log, ...log] };
}
/** Lets everything finish that is still under way. */
function rest(n: Node): Node { const m = cloneMatch(n.m), o = m.fighters[1]; if (!n.free) for (let i = 0; i < 90; i++) { step(m, {}); if (o.hp < HP && !busy.includes(o.state)) break; } return { ...n, m, dmg: HP - o.hp }; }
/** The same step, pressed `more` ticks after the first moment it works. */
const later = (n: Node, token: string, q: Node, more: number) => act(n, token, (q.at ?? 0) + more);
/** Works at every one of the `room` ticks after the first moment too, not only at the last. */
const roomy = (n: Node, t: string, q: Node, room: number) => { for (let k = 1; k <= room; k++) { const l = later(n, t, q, k); if (!l || (q.dmg > n.dmg + 1 && l.dmg <= n.dmg + 1) || (l.free && !q.free)) return false; } return true; };
const worth = (n: Node) => n.dmg - n.path.length * Number(process.env.PEN ?? 4) - n.path.filter(t => t.includes('~')).length * 3;
it('combos', () => {
  const out: unknown[] = [], full = Number(process.env.MP ?? 500), whos = process.env.WHO?.split(',') ?? HEROES, walls = (process.env.WALL ?? '0').split(',').map(Number);
  for (const who of whos) for (const wall of walls) {
    const m = createMatch([{ char: who, team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 7919); m.width = WIDE; const [a, o] = m.fighters; a.x = WIDE / 2; o.x = a.x + 48; if (wall) m.width = o.x + 42 + wall; a.z = o.z = 90; a.mp = full; a.style = Number(process.env.STYLE ?? 0); o.hp = o.redHp = HP; for (let i = 0; i < 3; i++) step(m, {});
    const root: Node = { m, path: [], dmg: 0, mp: 0, free: false, log: [] }, c = CHARACTERS[who], base = ['A', 'rA', 'jA', 'J', ...(who === 'kries' || who === 'mathilde' ? ['UA'] : []), ...Object.keys(c.specials).filter(k => c.moves[c.specials[k]].hits.length || c.moves[c.specials[k]].shots || c.moves[c.specials[k]].grab || c.moves[c.specials[k]].teleport || c.moves[c.specials[k]].swap), ...Object.keys(c.specials).filter(k => c.moves[c.specials[k]].charge).map(k => 'h' + k)];
    const tokens = PLAIN ? base.filter(t => !["rA", "jA", "J"].includes(t) && t[0] !== "h") : base.flatMap(t => t === "J" ? [t] : [t, t + "~6", t + "~13"]); let beam: Node[] = [root], best = root, cheap = root;
    for (let depth = 0; depth < STEPS && beam.length; depth++) {
      const seen = new Set<string>(), next: Node[] = [];
      for (const n of beam) for (const t of tokens) { if ((t[0] === 'r' || t.includes('~')) && n.path.filter(x => x[0] === 'r' || x.includes('~')).length >= RUNS) continue; const q = act(n, t); if (!q || (t === 'J' && !n.dmg) || q.dmg <= n.dmg + 1 && t[0] !== 'J' && t[0] !== 'D' && t[0] !== 'h') continue; if (EASY && (PLAIN || t[0] === 'r' || t.includes('~'))) { if (!roomy(n, t, q, EASY)) continue; } if (worth(q) > worth(best)) best = q; if (q.mp <= 200 && worth(q) > worth(cheap)) cheap = q; if (q.free) continue; const [x, y] = q.m.fighters, key = [x.state, x.move, x.t >> 1, y.state, y.y >> 3, (y.x - x.x) >> 3, x.mp >> 5, q.dmg >> 2].join(); if (seen.has(key)) continue; seen.add(key); next.push(q); }
      next.sort((p, q) => (q.dmg - q.mp * 0.08) - (p.dmg - p.mp * 0.08)); const kinds: Record<string, number> = {};
      beam = next.filter(q => { const [x, y] = q.m.fighters, k = [y.state, y.y > 25, Math.min(4, Math.abs(y.x - x.x) / 40 | 0), x.state === 'move' ? x.move : x.state, q.mp <= 200].join(); return (kinds[k] = (kinds[k] ?? 0) + 1) <= Number(process.env.KEEP ?? 3); }).slice(0, Number(process.env.KEEP ?? 3) * 30);
    }
    const play = (path: string[], late = () => 0) => { let n = root; for (const t of path) { if (n.free) break; const q = act(n, t, late()); if (!q) break; n = q; } return rest(n); };
    const show = (b: Node) => {
      let path = b.path; const floor = play(path).dmg * 0.97;
      const fits = (p: string[]) => { let n = root, runs = 0, at = 0; for (const t of p) { const q = act(n, t); if (!q) return false; const timed = t[0] === 'r' || t.includes('~'); if (timed && ++runs > RUNS) return false; if (EASY && (PLAIN || timed)) { if (!roomy(n, t, q, EASY)) return false; } n = q; if (n.free && ++at < p.length) return false; at += n.free ? 0 : 1; } return true; }; // shorter must not mean harder for (let turn = 0; turn < 2; turn++) for (let i = path.length - 1; i >= 0; i--) { const cut = path.filter((_, j) => j !== i); if (play(cut).dmg >= floor && fits(cut)) { path = cut; continue; } if (path[i].includes('~')) { const p = path.map((q, j) => (j === i ? q.split('~')[0] : q)); if (play(p).dmg >= floor && fits(p)) path = p; } }
      const end = play(path), slack: number[] = []; { let n = root; for (const t of path) { const q = act(n, t); if (!q) break; let k = 0; while (k < 9) { const l = later(n, t, q, k + 1); if (!l || (q.dmg > n.dmg + 1 && l.dmg <= n.dmg + 1)) break; k++; } slack.push(k); n = q; if (n.free) break; } }
      return { dmg: end.dmg, mp: end.mp, walls: end.m.fighters[1].wall, slack: slack.join(' '), path: path.join(' '), log: end.log.join(' | ') };
    };
    out.push({ who, wall, style: a.style, best: show(best), cheap: show(cheap) }); writeFileSync(process.env.OUT ?? '/tmp/combos.json', JSON.stringify(out, null, 1));
  }
}, 7200000);
