import { Btn, type Fighter, type Match } from './types';
import { CHARACTERS, SHOTS } from './moves';
import { BOOK } from './book';
import { step } from './sim';
import { doing, options, press, reeling, type Doing } from './brain';

/** The computer on Normal, Hard and Insane. Three things make it strong, none of them cheating:
 *  1. Before it does something it plays its own options against everything the other one might do now, in a copy of the fight, and mixes
 *     them so that it cannot be read (`choose`). What the other one does often counts for more, so it learns his habits.
 *  2. A blow is worth the combo it opens (`worthOf`), not only its own damage.
 *  3. After a blow has landed it looks several steps ahead for the longest way to go on (`route`).
 *  It sees what the other one does only `react` ticks later and presses the same buttons as a player. */
export interface Level { react: number; depth: number; width: number; drop: number; noise: number; pause: number; habit: number }
export const LEVELS: (Level | null)[] = [null, // Beginner: brain.ts
  { react: 6, depth: 1, width: 2, drop: 0.22, noise: 10, pause: 0.3, habit: 0.2 },
  { react: 4, depth: 2, width: 2, drop: 0.05, noise: 4, pause: 0.06, habit: 0.5 },
  { react: 2, depth: 4, width: 4, drop: 0, noise: 1, pause: 0, habit: 0.7 }];

const CALM = ['idle', 'walk', 'run', 'defend'], DOWN = ['lie', 'getup', 'dead'], STEPS: Record<string, number> = { in: 5, out: 6, up: 6, down: 6, inup: 6, indown: 6, wait: 4, block: 9 };
/** Buttons for one tick of something he is doing; more kinds of steps than in brain.ts. */
export function drive(f: Fighter, o: Fighter, d: Doing): number {
  const toward = o.x > f.x ? Btn.right : Btn.left, turned = (o.x - f.x) * f.face < 0;
  if (d.tok === 'inup' || d.tok === 'indown') { if (d.k++ >= STEPS[d.tok]) { d.k = -1; return 0; } return (Math.abs(o.x - f.x) > 46 ? toward : 0) | (d.tok === 'inup' ? Btn.up : Btn.down); }
  if (d.tok === 'dA') { // runs, jumps and kicks
    const k = d.k++; if (f.state === 'move') { d.began = true; return 0; } if (k > 50) { d.k = -1; return 0; } if (f.state === 'dash') return f.vy < 8 && k % 2 ? Btn.attack : 0;
    if (f.state === 'run') { if (turned) { d.k = -1; return 0; } return Math.abs(o.x - f.x) < 210 && k % 2 ? Btn.jump : 0; } return k % 2 ? 0 : toward;
  }
  if (d.tok === 'roll') { const k = d.k++; if (f.state === 'roll') { d.began = true; return 0; } if (k > 24) { d.k = -1; return 0; } return f.state === 'run' ? (k % 2 ? Btn.defend : 0) : k % 2 ? 0 : toward; }
  return press(f, o, d);
}

/** What a blow of his is worth when it lands as the first one: about the best combo known from there with this much energy. */
const memo = new Map<string, number>();
function worthOf(f: Fighter, tok: string): number {
  const key = `${f.char} ${tok} ${f.mp >> 6}`, had = memo.get(key); if (had !== undefined) return had; let best = 0; const t = tok === 'dA' ? 'jA' : tok;
  for (const [line, dmg, mp] of BOOK[f.char] ?? []) if (dmg && mp <= f.mp + 20 && line.split(' ')[0].split('~')[0] === t) best = Math.max(best, dmg);
  memo.set(key, best); return best;
}
const tokenOf = (f: Fighter): string => { // which press a move of his came from
  const c = CHARACTERS[f.char], s = Object.keys(c.specials).find(k => c.specials[k] === f.move); return s ?? (f.move === 'runSlash' ? 'rA' : f.move === 'airSlash' ? 'jA' : f.move === 'dashSlash' ? 'dA' : /^slash1$/.test(f.move) ? 'A' : '');
};

/** A copy with only who matters, and without what he cannot have seen yet. */
function copy(m: Match, f: Fighter, o: Fighter, react: number) {
  const some = [f, o, ...m.fighters.filter(q => q !== f && q !== o && q.team !== f.team && q.hp > 0 && Math.abs(q.x - f.x) < 130 && Math.abs(q.z - f.z) < 34).slice(0, 1)].sort((a, b) => a.id - b.id);
  const c = structuredClone({ ...m, fighters: some, stage: undefined, practice: undefined, money: [], events: [], shots: m.shots.filter(s => s.team === f.team || s.t >= react) }) as Match; delete c.stage; delete c.practice;
  for (const q of c.fighters) { q.cpu = false; if (q.team !== f.team && !reeling(q) && ((q.state === 'move' && !q.landed) || q.state === 'squat') && q.t < react) { q.state = 'idle'; q.t = 0; q.move = ''; } }
  return { m: c, f: c.fighters.find(q => q.id === f.id)!, o: c.fighters.find(q => q.id === o.id)! };
}
type Node = ReturnType<typeof copy>;
const again = (n: Node): Node => { const m = structuredClone(n.m) as Match; return { m, f: m.fighters.find(q => q.id === n.f.id)!, o: m.fighters.find(q => q.id === n.o.id)! }; };
const danger = (m: Match, f: Fighter) => m.shots.some(s => s.team !== f.team && !s.dead && SHOTS[s.kind].dmg > 0 && Math.abs(s.z - f.z) < 26 && Math.abs(s.x - f.x) < 190 && (!s.vx || (f.x - s.x) * s.vx > 0));

/** Plays one plan of his against one of the other one and says how it ended for him. */
function play(m: Match, f: Fighter, o: Fighter, mine: string, his: string, react: number, ticks: number): number {
  const c = copy(m, f, o, react), a = doing(mine), b = doing(his), hp = c.f.hp, ohp = c.o.hp, mp = c.f.mp; let first = '', got = '', dealt = 0, taken = 0, free = 0, over = 0;
  if (his === '') b.k = -1; const extra = c.m.fighters.filter(q => q !== c.f && q !== c.o);
  for (let i = 0; i < ticks; i++) {
    const guard = (q: Fighter, e: Fighter) => Btn.defend | ((e.x - q.x) * q.face < 0 ? (e.x > q.x ? Btn.right : Btn.left) : 0);
    const mb = a.began || a.k < 0 ? (CALM.includes(c.f.state) && (c.o.state === 'move' || c.o.state === 'air' || danger(c.m, c.f)) ? guard(c.f, c.o) : 0) : drive(c.f, c.o, a);
    const ob = his === 'mash' ? (Math.abs(c.o.x - c.f.x) < 84 && Math.abs(c.o.z - c.f.z) < 18 ? (i % 3 ? 0 : Btn.attack) : (c.f.x > c.o.x ? Btn.right : Btn.left) | (Math.abs(c.o.z - c.f.z) > 8 ? (c.f.z > c.o.z ? Btn.down : Btn.up) : 0)) : his === 'hold' ? guard(c.o, c.f) : b.began || b.k < 0 ? (c.o.state === 'move' ? (i % 3 || !c.o.landed ? 0 : Btn.attack) : his && i > 14 ? guard(c.o, c.f) : 0) : drive(c.o, c.f, b);
    const input: Record<number, number> = { [f.id]: mb, [o.id]: ob }; for (const q of extra) input[q.id] = 0; step(c.m, input);
    if (!first && c.f.state === 'move') first = tokenOf(c.f) || mine; const d = ohp - c.o.hp, t = hp - c.f.hp;
    if (d > dealt) { dealt = d; if (!got && reeling(c.o)) got = 'me'; } if (t > taken) { taken = t; if (!got && reeling(c.f)) got = 'he'; }
    if (got === 'me' && ++over > 7) break; if (got === 'he' && ++over > 7) break;
    if ((a.began || a.k < 0) && CALM.includes(c.f.state) && CALM.includes(c.o.state) && (b.began || b.k < 0) && !danger(c.m, c.f)) { if (++free > 3) break; } else free = 0;
    if (c.f.hp <= 0 || c.o.hp <= 0) break;
  }
  let v = dealt - taken * 1.05 + (c.o.hp > 0 ? c.o.ache - o.ache : 0) - (c.f.ache - f.ache);
  if (got === 'me') v += Math.max(0, worthOf(f, first || mine) - dealt) * 0.9 + 4; if (got === 'he') v -= Math.max(30, worthOf(o, tokenOf(c.o) || his) - taken) * 0.5;
  if (reeling(c.f) && got !== 'he') v -= 12; if (c.o.hp <= 0) v += 80; if (c.f.hp <= 0) v -= 80;
  // who can act first when both are close
  const gap = Math.abs(c.o.x - c.f.x), left = (q: Fighter) => (q.state === 'move' ? Math.max(0, CHARACTERS[q.char].moves[q.move].ticks - q.t) : q.state === 'air' ? 6 : 0); if (!got && gap < 120) v += Math.max(-12, Math.min(12, left(c.o) - left(c.f))) * 1.1;
  for (const s of c.m.shots) if (s.owner === f.id && s.id >= m.nextId && !s.dead) { const k = SHOTS[s.kind]; if (k.totem || k.every < 40) v += Math.abs(c.o.x - s.x) < 200 ? 8 : 2; else if (k.dmg && (c.o.x - s.x) * s.face > -20 && Math.abs(c.o.z - s.z) < 26) v += k.dmg * 0.25; }
  const far = CHARACTERS[f.char].eager || CHARACTERS[f.char].range ? CHARACTERS[f.char].range![0] + 20 : 78; v -= Math.min(200, Math.abs(gap - far)) * (CHARACTERS[f.char].eager ? 0.09 : 0.035) + Math.abs(c.o.z - c.f.z) * 0.02; // where he likes to stand
  const edge = Math.min(c.f.x, c.m.width - c.f.x), oedge = Math.min(c.o.x, c.m.width - c.o.x); if (edge < 110) v -= (110 - edge) * 0.05; if (oedge < 110) v += (110 - oedge) * 0.05;
  return v - Math.max(0, mp - c.f.mp) * (got === 'me' ? 0.05 : CHARACTERS[f.char].eager ? 0.06 : 0.11);
}

/** The way on after a blow has landed: the next steps that hurt most while he cannot get out, found by looking `depth` steps ahead. */
export function route(m: Match, f: Fighter, o: Fighter, depth: number, width: number, last: string): string {
  interface Way { n: Node; path: string; dmg: number; v: number }
  const start: Way = { n: copy(m, f, o, 0), path: '', dmg: 0, v: 0 }, hp = o.hp, pays = f.mp; let beam = [start], best = start;
  for (let d = 0; d < depth && beam.length; d++) {
    const next: Way[] = [];
    for (const w of beam) {
      const c = CHARACTERS[w.n.f.char], mv = w.n.f.state === 'move' ? c.moves[w.n.f.move] : undefined, air = w.n.f.state === 'air' || w.n.f.y > 0;
      const toks = [...(!mv || mv.next || mv.chase ? ['A'] : []), ...(f.char === 'kries' || f.char === 'mathilde' ? ['UA'] : []), ...(mv?.chase || mv?.jump ? ['J'] : []), ...(air ? [] : ['rA', 'jA']), ...options(w.n.f), ...(mv && !mv.next ? ['A~6'] : [])];
      for (const tok of toks) {
        const n = again(w.n), a = doing(tok), was = n.o.hp; let ok = false, late = 0;
        for (let i = 0; i < 52; i++) {
          const b = a.began ? 0 : drive(n.f, n.o, a); if (a.k < 0 && !a.began) break;
          step(n.m, { [f.id]: b, [o.id]: Btn.defend }); if (n.o.hp < was && (reeling(n.o) || n.o.hp <= 0)) { ok = true; break; }
          if (tok === 'J' && a.began && n.f.state === 'move') { ok = true; break; } // up after him: the blow follows
          if (!reeling(n.o)) break; if (a.began && CALM.includes(n.f.state) && ++late > 2) break;
        }
        if (!ok) continue; const dmg = hp - n.o.hp, spent = Math.max(0, pays - n.f.mp);
        next.push({ n, path: w.path + (w.path ? ' ' : '') + tok, dmg, v: dmg - spent * 0.03 + (n.o.hp <= 0 ? 100 : 0) - (tok === last && !w.path ? 1 : 0) + (tok === 'J' ? 12 : 0) + (CHARACTERS[n.f.char].moves[n.f.move]?.next || n.f.y <= 0 ? 4 : 0) + (n.o.state === 'wall' || n.o.y > 30 ? 4 : 0) });
      }
    }
    next.sort((p, q) => q.v - p.v); if (next[0] && next[0].v > best.v) best = next[0];
    const kinds: Record<string, number> = {}; beam = next.filter(w => { const k = w.n.f.move + (w.n.o.y > 20); return (kinds[k] = (kinds[k] ?? 0) + 1) < 2; }).slice(0, width);
  }
  return best.path;
}

/** How a combo that began like this can go on by the book, when looking ahead does not find anything better. */
export function clear(f: Fighter) { const s = f.ai; s.tok = ''; s.path = ''; s.part = 0; }

/** What he saw the other one do, as presses, to know his habits. */
function watch(f: Fighter, o: Fighter) {
  const s = f.ai, now = o.state === 'move' ? o.move : o.state; if (s.sawT <= o.t && s.saw === now) { s.sawT = o.t; return; } s.saw = now; s.sawT = o.t;
  const t = o.state === 'move' ? tokenOf(o) : o.state === 'defend' ? 'hold' : ''; if (!t) return; for (const k of Object.keys(s.habits)) s.habits[k] *= 0.94; s.habits[t] = (s.habits[t] ?? 0) + 1;
}

/** Weighs his plans against the other one's and draws one, so often as it pays when the other one knows him well. */
function choose(m: Match, f: Fighter, o: Fighter, L: Level, chance: () => number, busy: boolean): string {
  const s = f.ai, ax = Math.abs(o.x - f.x), az = Math.abs(o.z - f.z), c = CHARACTERS[f.char], oc = CHARACTERS[o.char];
  const mine = ['in', 'wait', 'block', 'out', f.z > m.depth / 2 ? 'inup' : 'indown', f.z > m.depth / 2 ? 'up' : 'down'];
  if (ax < (c.moves.slash1.shots ? c.range![1] + 60 : 130)) mine.push('A'); if (ax > 70 && ax < 420) mine.push('rA', 'dA'); if (ax > 50 && ax < 230) mine.push('jA');
  for (const k of options(f)) { const v = c.moves[c.specials[k]], reach = v.shots ? 520 : Math.max(0, ...v.hits.map(h => h.box[1]), v.grab?.box[1] ?? 0) + (v.drive ?? []).reduce((a, d) => a + Math.abs(d.vx) * (d.to - d.from), 0) + (v.leap ? 150 : 0) + 60; if (ax < reach || v.teleport || (v.warp && ax < 160)) mine.push(k); }
  // what he may do: carry on with what he is doing, or anything he likes
  const acting = o.state === 'move' && o.t >= L.react || reeling(o) || DOWN.includes(o.state), flying = o.state === 'air' || o.state === 'dash';
  const liked = Object.entries(s.habits).sort((a, b) => b[1] - a[1]).map(e => e[0]).filter(t => !['hold', 'A', 'jA'].includes(t) && (oc.specials[t] ? o.mp >= (oc.moves[oc.specials[t]].mp ?? 0) : true)).slice(0, busy ? 1 : 2);
  const his = acting ? ['', 'mash'] : flying ? ['jA', ''] : [...new Set([ax < 200 ? 'mash' : 'in', 'hold', ...(ax < 260 ? ['jA'] : []), ...(ax > 90 && !busy ? ['rA'] : []), ...liked, ...(busy ? [] : ['wait'])])];
  const all = Object.values(s.habits).reduce((a, b) => a + b, 0), prior = his.map(t => 1 + L.habit * 3 * his.length * ((s.habits[t === 'mash' ? 'A' : t] ?? 0) / Math.max(4, all))), sum = prior.reduce((a, b) => a + b, 0);
  const long = (t: string) => Math.min(56, Math.max(30, (c.moves[c.specials[t]]?.ticks ?? 0) + 12));
  const U = mine.map(t => { const n = (chance() - 0.5) * L.noise * 2 - (t === s.last && !STEPS[t] ? 4 : 0); return his.map(h => play(m, f, o, t, h, L.react, long(t)) + n); });
  // both learn from each other for a while: what is left over is a mix that cannot be read
  const row = mine.map(() => 0), pay = mine.map((_, i) => U[i].reduce((a, u, j) => a + (u * prior[j]) / sum, 0) * 4), col = his.map(() => 0); let foe = 0;
  for (let k = 0; k < 60; k++) {
    let bi = 0; for (let i = 1; i < mine.length; i++) if (pay[i] > pay[bi]) bi = i; row[bi]++;
    for (let j = 0; j < his.length; j++) col[j] += U[bi][j]; foe = 0; for (let j = 1; j < his.length; j++) if (col[j] < col[foe]) foe = j;
    for (let i = 0; i < mine.length; i++) pay[i] += 0.45 * U[i][foe] + 0.55 * U[i].reduce((a, u, j) => a + (u * prior[j]) / sum, 0);
  }
  void az; let r = chance() * 60; for (let i = 0; i < mine.length; i++) { r -= row[i]; if (r < 0) return mine[i]; } return mine[0];
}

/** The buttons of a strong player, or null: then ai.ts decides (holding a charge, setting something up from afar, waiting his turn). */
export function master(m: Match, f: Fighter, o: Fighter, L: Level, chance: () => number, crowd: boolean): number | null {
  const s = f.ai, c = CHARACTERS[f.char]; watch(f, o);
  if (reeling(f)) { clear(f); return f.state === 'hurt' ? Btn.defend | ((o.x - f.x) * f.face < 0 ? (o.x > f.x ? Btn.right : Btn.left) : 0) : 0; }
  if (f.state === 'lie' || f.state === 'dead') { clear(f); return 0; }
  const start = (tok: string) => { s.tok = tok; s.k = 0; s.was = ''; s.wt = 0; const d = doing(tok), b = drive(f, o, d); s.k = d.k; s.was = d.was; s.wt = d.wt; return b; };
  const free = f.state === 'idle' || f.state === 'walk' || f.state === 'run' || f.state === 'skid' || f.state === 'land', near = Math.abs(o.x - f.x) < 330 && Math.abs(o.z - f.z) < 90;
  // something new to answer: drop what was only a step
  const news = !reeling(o) && ((o.state === 'move' && !o.landed) || o.state === 'air' || o.state === 'dash' || o.state === 'run') && o.t >= L.react && o.t < L.react + 2 && near && s.alarm !== o.state + o.move && (free || f.state === 'defend') && (!s.tok || !!STEPS[s.tok] || f.state === 'run'); if (o.state === 'idle' || o.state === 'walk') s.alarm = '';
  if (news) { s.alarm = o.state + o.move; if (chance() >= L.pause) return start(choose(m, f, o, L, chance, true)); }
  if (s.tok) {
    const d: Doing = { tok: s.tok, k: s.k, began: false, was: s.was, wt: s.wt }, b = drive(f, o, d); s.k = d.k; s.was = d.was; s.wt = d.wt;
    if (d.began) { s.path += (s.path ? ' ' : '') + s.tok.split('~')[0]; if (!STEPS[s.tok]) s.last = s.tok; s.tok = ''; s.fresh = true; s.top = o.hp; return 0; }
    if (d.k < 0) { s.tok = ''; if (f.state === 'move') return 0; } else return b;
  }
  if (reeling(o) && o.hp > 0 && (o.hp < s.top || o.state === 'dizzy') && ((f.state === 'move' && f.landed && s.fresh) || (free && (s.path || Math.abs(o.x - f.x) < 200)))) { // it has hit: on with it
    s.top = o.hp; s.fresh = false; if (s.path && chance() < L.drop) { s.path = ''; s.fresh = false; return 0; }
    const way = route(m, f, o, crowd ? Math.min(2, L.depth) : L.depth, crowd ? 1 : L.width, s.last); if (way) return start(way.split(' ')[0]); s.fresh = f.state === 'move'; s.top = o.hp;
  }
  if (f.state === 'move' && CHARACTERS[f.char].moves[f.move]?.chase && f.landed && o.y > 0) return null;
  if (f.state === 'move') return /^slash\d$/.test(f.move) ? 0 : null; if (f.state === 'air' || f.state === 'dash') return Math.abs(o.x - f.x) < 95 && Math.abs(o.z - f.z) < 18 && f.vy < 6 ? (m.tick % 2 ? 0 : Btn.attack) : 0;
  if (f.state === 'defend') { const hot = ((o.state === 'move' && !(o.t > Math.max(0, ...c.moves.slash1.hits.map(() => 0), ...(CHARACTERS[o.char].moves[o.move]?.hits ?? []).map(h => h.to)) + 1)) || o.state === 'air' || o.state === 'dash') && Math.abs(o.x - f.x) < 170 && Math.abs(o.z - f.z) < 34 || danger(m, f); if (hot || f.t < 5) return Btn.defend | ((o.x - f.x) * f.face < 0 ? (o.x > f.x ? Btn.right : Btn.left) : 0); }
  else if (!free) return f.state === 'getup' ? Btn.defend : 0;
  s.path = '';
  if (o.state === 'lie' || (o.state === 'getup' && o.t < 12)) { const gap = Math.abs(o.x - f.x), to = o.x > f.x ? Btn.right : Btn.left, lane = Math.abs(o.z - f.z) > 8 ? (o.z > f.z ? Btn.down : Btn.up) : 0; if (f.char === 'kries' && o.state === 'lie' && !o.picked && f.mp >= 75 && gap < 62 && Math.abs(o.z - f.z) < 24) return start('DUA'); return gap > 105 ? to | lane : gap < 80 ? (o.x > f.x ? Btn.left : Btn.right) | lane : (o.x - f.x) * f.face < 0 ? to : lane; } // wait for him, just out of reach
  if (c.moves.bubble && !f.bubble && f.mp >= 330 && Math.abs(o.x - f.x) < 200 && Math.abs(o.x - f.x) > 110 && o.state !== 'move' && o.state !== 'air') return start('DDJ'); // slows him down for the next seconds
  if (!near) return Math.abs(o.x - f.x) > 330 && Math.abs(o.z - f.z) < 90 && chance() < 0.12 && f.state !== 'run' ? start('dA') : null;
  if (chance() < L.pause) return start(['wait', 'in', 'block'][Math.floor(chance() * 3)]);
  return start(choose(m, f, o, L, chance, crowd));
}
