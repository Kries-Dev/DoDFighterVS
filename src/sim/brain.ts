import { Btn, type Fighter, type Match } from './types';
import { CHARACTERS, SHOTS } from './moves';
import { BOOK } from './book';
import { step } from './sim';

/** How the better computer players decide: they try a few things out in a copy of the fight, a second ahead, and do what turns out best.
 *  They see what the other one does only after `react` ticks, like a person, and they press the same buttons as a player.
 *  Everything is plain numbers and the match's own state, so a replay or a rolled-back match decides the same again. */
export interface Skill { react: number; slip: number; combo: number; guard: number }

const DIR: Record<string, number> = { F: 0, U: Btn.up, D: Btn.down, J: Btn.jump };
/** One thing to do: A attack, UA with up, J jump, rA run in and attack, jA jump in and attack, DFA... specials (`~6` waits first), and walking, stepping aside, guarding. */
export interface Doing { tok: string; k: number; began: boolean; was: string; wt: number }
export const doing = (tok: string): Doing => ({ tok, k: 0, began: false, was: '', wt: 0 });
const LAST: Record<string, number> = { in: 5, out: 7, up: 7, down: 7, wait: 5, block: 8, crossup: 7 };
/** The buttons for this tick. `d.began` turns true when the move has started, and k below 0 means it did not work out or is over. */
export function press(f: Fighter, o: Fighter, d: Doing): number {
  const [what, wait] = d.tok.split('~'), toward = o.x > f.x ? Btn.right : Btn.left, away = o.x > f.x ? Btn.left : Btn.right, turned = (o.x - f.x) * f.face < 0;
  let k = d.k++; const now = f.state === 'move' ? f.move : f.state;
  if (LAST[what]) { if (k >= LAST[what]) { d.k = -1; return 0; } const lane = Math.abs(o.z - f.z) > 7 ? (o.z > f.z ? Btn.down : Btn.up) : 0; return what === 'in' ? (Math.abs(o.x - f.x) > 40 || turned ? toward : 0) | lane : what === 'out' ? away : what === 'up' ? Btn.up : what === 'down' ? Btn.down : what === 'block' ? Btn.defend | (turned ? toward : 0) : 0; }
  if (k > 0 && f.state === 'move' && (now !== d.was || f.t < d.wt)) { const s = CHARACTERS[f.char].specials[what]; if (!s || s === now) { d.began = true; return 0; } }
  d.was = now; d.wt = f.t; if (wait) { k -= +wait; if (k < 0) return 0; }
  const free = f.state === 'idle' || f.state === 'walk', stop = (n: number) => { if (k > n) d.k = -1; };
  if (what === 'A' || what === 'UA') { stop(24); return free && turned ? toward : k % 3 ? (what === 'UA' ? Btn.up : 0) : Btn.attack | (what === 'UA' ? Btn.up : 0); }
  if (what === 'J') { stop(20); if (f.state === 'air' && k > 1) d.began = true; return k % 3 ? 0 : Btn.jump; }
  if (what === 'rA') { stop(70); if (f.state !== 'run') { if (k > 40) d.k = -1; return k % 2 ? 0 : toward; } if (turned) { d.k = -1; return 0; } const lane = Math.abs(o.z - f.z) > 8 ? (o.z > f.z ? Btn.down : Btn.up) : 0; return Math.abs(o.x - f.x) < 105 ? Btn.attack | lane : lane; }
  if (what === 'jA') { stop(60); if (f.state !== 'air' && f.state !== 'dash') { if (k > 30) d.k = -1; return (k % 3 ? 0 : Btn.jump) | toward; } return f.vy < 9 && k % 2 === 0 ? Btn.attack : 0; }
  stop(30); const n = k % 7, b = n === 0 ? Btn.defend : n === 2 ? DIR[what[1]] || toward : n === 4 ? (what[2] === 'A' ? Btn.attack : Btn.jump) : 0; return b;
}

const REEL = ['hurt', 'fall', 'wall', 'held', 'dizzy'], DOWN = ['lie', 'getup', 'dead'];
export const reeling = (o: Fighter) => REEL.includes(o.state);
/** A copy of the fight with only who matters here, and without what he cannot have seen yet. */
function copy(m: Match, f: Fighter, o: Fighter, react: number): { m: Match; f: Fighter; o: Fighter } {
  const some = m.fighters.filter(q => q === f || q === o || (q.team !== f.team && q.hp > 0 && Math.abs(q.x - f.x) < 150 && Math.abs(q.z - f.z) < 40)).slice(0, 4); if (!some.includes(f)) some.push(f); if (!some.includes(o)) some.push(o);
  const c = structuredClone({ ...m, fighters: some, stage: undefined, practice: undefined, money: [], events: [], shots: m.shots.filter(s => s.team === f.team || s.t >= react) }) as Match; delete c.stage; delete c.practice;
  for (const q of c.fighters) { q.cpu = false; if (q.team !== f.team && q.state === 'move' && q.t < react && !q.landed) { q.state = 'idle'; q.t = 0; q.move = ''; } }
  return { m: c, f: c.fighters.find(q => q.id === f.id)!, o: c.fighters.find(q => q.id === o.id)! };
}
/** What the other one might do meanwhile: 0 nothing, 1 guard, 2 come and hit. */
function other(m: Match, q: Fighter, me: Fighter, how: number, k: number): number {
  const to = me.x > q.x ? Btn.right : Btn.left, turned = (me.x - q.x) * q.face < 0;
  if (how === 1) return Btn.defend | (turned ? to : 0);
  if (q.state === 'run' && how !== 1) { const gap = (me.x - q.x) * q.face; return gap > 0 && gap < 100 ? Btn.attack : 0; }
  if (how === 2) { const ax = Math.abs(me.x - q.x), az = Math.abs(me.z - q.z); return k < 3 ? 0 : ax < 78 && az < 18 && !turned ? (k % 3 ? 0 : Btn.attack) : (ax > 40 || turned ? to : 0) | (az > 8 ? (me.z > q.z ? Btn.down : Btn.up) : 0); }
  return 0;
}
/** Tries one thing out and says how well it went: damage done minus damage taken, and who can act first afterwards. */
export function trial(m: Match, f: Fighter, o: Fighter, tok: string, how: number, react: number, ticks: number): { gain: number; dealt: number; mp: number; began: boolean } {
  const c = copy(m, f, o, react), d = doing(tok), hp = c.f.hp, foes = c.m.fighters.filter(q => q.team !== f.team), was = foes.reduce((a, q) => a + q.hp, 0); let mp = 0, spent = c.f.mp, busy = 0, loose = 0; let began = false;
  for (let i = 0; i < ticks; i++) {
    const b = d.began ? 0 : d.k < 0 ? 0 : press(c.f, c.o, d); if (d.began) began = true; const input: Record<number, number> = { [f.id]: b };
    for (const q of foes) input[q.id] = other(c.m, q, c.f, how, i);
    step(c.m, input); if (c.f.mp < spent) mp += spent - c.f.mp; spent = c.f.mp;
    const mine = ['idle', 'walk', 'run', 'defend'].includes(c.f.state), his = reeling(c.o);
    if ((began || d.k < 0) && mine) { if (his) { busy++; if (busy > 5) break; } else if (++loose > 3) break; }
    if (c.f.hp <= 0 || c.o.hp <= 0) break;
  }
  const far = CHARACTERS[c.f.char].eager ? Math.min(1, Math.abs(c.o.x - c.f.x) / 170) * 9 : 0, dealt = was - foes.reduce((a, q) => a + q.hp, 0), taken = hp - c.f.hp; let gain = far + dealt - taken * 1.15;
  if (reeling(c.f)) gain -= 10; if (reeling(c.o) && !reeling(c.f)) gain += 7; if (DOWN.includes(c.o.state) && dealt) gain += 4;
  if (c.f.state === 'move' && !c.f.landed && began && !dealt) gain -= 5; if (c.o.hp <= 0) gain += 60; if (c.f.hp <= 0) gain -= 60;
  gain += (c.o.hp > 0 ? c.o.ache - o.ache : 0) - (c.f.ache - f.ache) * 1.1; // what still burns
  for (const q of c.m.shots) if (q.owner === f.id && q.id >= m.nextId && !q.dead) { const k = SHOTS[q.kind], gap = (c.o.x - q.x) * q.face; if (k.totem || k.every < 40) gain += Math.abs(c.o.x - q.x) < 200 ? 9 : 2; else if (k.dmg && gap > -20 && gap < 320 && Math.abs(c.o.z - q.z) < 26) gain += k.dmg * 0.4; }
  return { gain, dealt, mp, began };
}

/** Everything he could press from here. */
export const options = (f: Fighter): string[] => { const c = CHARACTERS[f.char]; return Object.keys(c.specials).filter(k => { const v = c.moves[c.specials[k]]; return f.mp >= (v.mp ?? 0) && (v.hits.length || v.shots || v.grab || v.teleport || v.swap || v.warp) && (!v.swap || f.shadow); }); };
/** How a combo that began like this can go on, by the book: the next step and how much there is still to win. */
export function lines(f: Fighter, path: string): Map<string, number> {
  const out = new Map<string, number>(), done = path ? path.split(' ') : [];
  for (const [line, dmg, mp] of BOOK[f.char] ?? []) { const all = line.split(' '); if (all.length <= done.length || !done.every((t, i) => t === all[i].split('~')[0])) continue; const left = (all.length - done.length) / all.length; if (mp * left > f.mp + 25) continue; const w = (dmg || 60) * left; if (w > (out.get(all[done.length]) ?? 0)) out.set(all[done.length], w); }
  return out;
}
export const flies = (m: Match, f: Fighter) => m.shots.some(s => s.team !== f.team && !s.dead && !!SHOTS[s.kind].dmg && Math.abs(s.z - f.z) < 30 && Math.abs(s.x - f.x) < 200);

const FREE = ['idle', 'walk', 'run'];
/** The buttons of a good player, or null: then the plain rules in ai.ts decide (walking up, shooting from afar, waiting his turn, holding a charge). */
export function clever(m: Match, f: Fighter, o: Fighter, skill: Skill, threat: boolean, alarm: boolean, chance: () => number): number | null {
  const s = f.ai, c = CHARACTERS[f.char];
  const ax = Math.abs(o.x - f.x), az = Math.abs(o.z - f.z), free = FREE.includes(f.state);
  if (reeling(f) || DOWN.includes(f.state)) { s.tok = ''; s.path = ''; s.part = 0; return null; }
  const start = (tok: string) => { s.tok = tok; s.k = 0; s.was = ''; s.wt = 0; const d = doing(tok), b = press(f, o, d); s.k = d.k; s.was = d.was; s.wt = d.wt; return b; };
  if (s.tok === 'block' && f.state === 'defend') { s.tok = ''; s.part = 0; return null; } // up: ai.ts holds it until the string is over
  if (alarm && f.state === 'run' && !s.path && chance() < skill.guard + 0.2) { s.tok = ''; s.part = 0; return Btn.defend; } // rolls through it
  if (alarm && (free || f.state === 'defend') && !s.path && chance() < skill.guard + 0.2) { s.part = 0; return start('block'); }
  if (s.tok) {
    const d: Doing = { tok: s.tok, k: s.k, began: false, was: s.was, wt: s.wt }, b = press(f, o, d); s.k = d.k; s.was = d.was; s.wt = d.wt;
    if (d.began) { s.path += (s.path ? ' ' : '') + s.tok.split('~')[0]; s.tok = ''; s.fresh = true; return f.state === 'air' ? null : 0; }
    if (d.k < 0) { s.tok = ''; if (f.state === 'move') return 0; } else if (LAST[s.tok] && d.k > LAST[s.tok] - 3 && FREE.concat('defend').includes(f.state) && !DOWN.includes(o.state) && !reeling(o)) return ponder(b); else return b;
  }
  /** Weighs a third of what he could do in each of three ticks, so that no single tick takes long; the last one picks. While it lasts he keeps on walking. */
  function ponder(b = 0): number {
    const open = o.state === 'move' && o.t >= skill.react, tok = (t: string, w: number): [string, number] => [t, w]; if (s.part === 0) { s.top = -1e9; s.best = 'wait'; }
    const plans = [tok('A', 0), ...(f.state !== 'run' && ax > 60 ? [tok('rA', -2)] : []), ...(ax > 55 ? [tok('jA', -1)] : []), ...options(f).map(t => tok(t, 0)), tok('in', ax > 55 ? 2.5 : -1), tok('out', -1), tok('up', -1), tok('down', -1), tok('block', threat ? 5 : ax < 95 && (f.x - o.x) * o.face > 0 && f.guard < 22 && chance() < skill.guard * 0.5 ? 9 : -0.5), tok('wait', -1.5)];
    const mix = open || threat ? [[0, 0.6], [2, 0.4]] : [[0, 0.25], [1, 0.35], [2, 0.4]];
    plans.forEach(([t, bonus], i) => {
      if (i % 3 !== s.part) return; let w = bonus - (t === s.last && !LAST[t] ? 5 : 0) + chance() * skill.slip; const long = Math.min(54, Math.max(32, (c.moves[c.specials[t]]?.ticks ?? 0) + 14));
      for (const [how, share] of mix) { const r = trial(m, f, o, t, how, skill.react, long); w += share * (r.gain - r.mp * 0.04); } if (w > s.top) { s.top = w; s.best = t; }
    });
    if (++s.part < 3) return b; s.part = 0; if (!LAST[s.best]) s.last = s.best; return start(s.best);
  }
  // it has hit: go on for as long as he cannot get out of it
  if ((f.state === 'move' && f.landed && s.fresh || free && s.path) && reeling(o) && f.freeze <= 0) {
    s.fresh = false; if (chance() > skill.combo) { s.path = ''; return f.state === 'move' ? 0 : null; }
    const book = lines(f, s.path), all = new Set([...book.keys(), ...(c.moves[f.move]?.next || free || c.moves[f.move]?.chase ? ['A'] : []), ...options(f), ...(free ? ['rA'] : ['J'])]); let best = '', top = 0;
    for (const tok of all) { const t = trial(m, f, o, tok, 1, 0, 44); if (t.dealt <= 0) continue; const w = t.gain + (book.get(tok) ?? 0) * 0.8 - t.mp * 0.05; if (w > top) { top = w; best = tok; } }
    if (best) return start(best); if (f.state === 'move') return null; s.path = '';
  }
  if (f.state === 'move') return /^slash\d$/.test(f.move) && !f.landed ? 0 : f.landed && s.fresh && o.state === 'defend' ? (s.fresh = false, 0) : null;
  if (!free) return null; if (!reeling(o)) s.path = '';
  const near = ax < (o.state === 'run' && (f.x - o.x) * o.face > 0 ? 240 : c.eager ? 125 : 175) && az < 60;
  if (DOWN.includes(o.state) || (!near && !threat)) { s.part = 0; return null; }
  return ponder();
}
