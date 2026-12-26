import { Btn, Fighter, Match } from './types';
import { CHARACTERS, SHOTS } from './moves';
import { ballOf, random } from './sim';
import { exitAt, STAGES } from './stage';
import { clever, type Skill } from './brain';
import { LEVELS, master } from './master';

// What the computer likes to do: keys, distance from and to, depth, MP it wants, chance per tick
type Habit = [input: string, near: number, far: number, depth: number, mp: number, chance: number, when?: (f: Fighter, foe: Fighter, m: Match) => boolean];
const up = (h: number) => (_: Fighter, o: Fighter) => o.y > h, low = (_: Fighter, o: Fighter) => o.y <= 30;
const hurt = (f: Fighter, _: Fighter, m: Match) => m.fighters.some(o => o.team === f.team && o.hp > 0 && !o.summon && o.hp < CHARACTERS[o.char].hp * 0.65);
const HABITS: Record<string, Habit[]> = {
  keenban: [['DFA', 80, 210, 14, 30, 0.02, low]],
  keenhunt: [['DFJ', 120, 300, 46, 60, 0.02, low]],
  keenthai: [['DUA', 0, 66, 16, 50, 0.08, up(20)], ['DUA', 0, 62, 15, 50, 0.01, low], ['DFJ', 105, 230, 15, 60, 0.022, low]],
  keentitan: [['A', 0, 420, 60, 0, 0.35, (f, _, m) => !!ballOf(m, f, true)], ['DVJ', 70, 420, 60, 20, 0.05, (f, _, m) => !!ballOf(m, f, false)], ['DUA', 0, 80, 18, 50, 0.12, up(20)], ['DUA', 0, 72, 16, 110, 0.01, low], ['DVA', 0, 72, 15, 80, 0.045, low], ['DFA', 120, 340, 12, 50, 0.03, low], ['DFJ', 130, 330, 34, 60, 0.026, low], ['DUJ', 110, 290, 16, 70, 0.02, low]],
  keenbear: [['DVA', 0, 66, 15, 60, 0.07, low], ['DFA', 90, 230, 15, 40, 0.022, low]],
  ironhide: [['DUA', 0, 82, 20, 50, 0.1, up(20)], ['DUA', 0, 82, 18, 50, 0.012, low], ['DVA', 0, 80, 34, 90, 0.012], ['DFJ', 130, 290, 16, 60, 0.035], ['DFA', 130, 340, 60, 70, 0.022]],
  urrbot: [['DUA', 0, 72, 18, 50, 0.1, up(20)], ['DUA', 0, 68, 16, 50, 0.012, low], ['DFJ', 60, 250, 18, 90, 0.028, low], ['DFA', 120, 340, 14, 50, 0.03]],
  dss: [['DUA', 0, 80, 18, 70, 0.12, up(20)], ['DUA', 0, 74, 16, 120, 0.014, low], ['DVA', 0, 96, 16, 90, 0.025, low], ['DFA', 130, 360, 14, 50, 0.026]],
  benniwr: [['DUJ', 0, 72, 18, 80, 0.12, up(20)], ['DUJ', 0, 66, 16, 130, 0.012, low], ['DVA', 0, 92, 16, 100, 0.022, low], ['DFJ', 90, 220, 15, 60, 0.03], ['DUA', 90, 320, 18, 250, 0.03, low], ['DFA', 130, 360, 14, 45, 0.022]],
  eisomarto: [['DUA', 0, 80, 20, 70, 0.12, up(20)], ['DUA', 0, 74, 18, 110, 0.012, low], ['DVA', 40, 130, 16, 70, 0.028, low], ['DUJ', 40, 240, 90, 170, 0.014], ['DFJ', 120, 360, 40, 60, 0.026], ['DFA', 110, 340, 13, 50, 0.028]],
  darthnox: [['DVA', 0, 75, 20, 75, 0.12, up(30)], ['DVA', 0, 75, 20, 75, 0.012, low], ['DUA', 0, 65, 16, 140, 0.02], ['DFA', 140, 400, 14, 120, 0.03], ['DFJ', 90, 200, 16, 150, 0.025]],
  kries: [['DVJ', 0, 80, 16, 110, 0.09, up(20)], ['DVJ', 0, 80, 16, 110, 0.018, low], ['DUAA', 0, 90, 28, 120, 0.012], ['DFA', 60, 170, 14, 80, 0.025], ['DFJ', 90, 280, 16, 120, 0.03], ['DVA', 130, 440, 60, 220, 0.03, (f, o) => f.face * (o.x - f.x) > 0]],
  mathilde: [['DVA', 0, 80, 16, 70, 0.1, up(20)], ['DVA', 0, 80, 16, 70, 0.012, low], ['DFA', 90, 205, 12, 80, 0.026], ['DUA', 160, 520, 70, 150, 0.03], ['DUJ', 60, 200, 22, 190, 0.03], ['DVJ', 180, 700, 190, 300, 0.02, (f, _, m) => !m.fighters.some(o => o.team === f.team && o.summon)], ['DJA', 90, 210, 16, 60, 0.02], ['DFJ', 0, 74, 16, 60, 0.05, up(10)], ['DFJ', 0, 80, 15, 90, 0.012, low]],
  cod1eh: [['DFA', 110, 300, 30, 60, 0.016], ['DVA', 90, 215, 14, 80, 0.03], ['DVJ', 120, 480, 150, 180, 0.02], ['DUJ', 0, 90, 40, 130, 0.015], ['DJA', 0, 60, 14, 140, 0.04]],
  j4jc3: [['DUA', 0, 72, 18, 90, 0.04], ['DVJ', 30, 100, 18, 120, 0.02], ['DFA', 90, 210, 16, 70, 0.04], ['DVA', 80, 170, 34, 120, 0.03], ['DFJ', 60, 180, 20, 120, 0.025], ['DJA', 120, 600, 22, 200, 0.02]],
  sjo: [['DVA', 0, 70, 16, 90, 0.12, up(20)], ['DVA', 0, 62, 14, 180, 0.014, low], ['DUA', 0, 62, 16, 90, 0.05, low], ['DFJ', 50, 150, 14, 110, 0.045, low], ['DFA', 90, 250, 14, 130, 0.05], ['DVJ', 50, 130, 16, 130, 0.02]],
  jeth: [['DUA', 0, 86, 18, 80, 0.2, up(20)], ['DUA', 0, 78, 16, 160, 0.015, low], ['DVA', 0, 84, 24, 90, 0.03], ['DFA', 110, 330, 14, 60, 0.045], ['DFJ', 90, 250, 14, 120, 0.045, low], ['DVJ', 80, 420, 150, 220, 0.018, (f, _, m) => !m.shots.some(s => s.owner === f.id && s.kind === 'bug')]],
  cragg: [['DJA', 0, 420, 190, 0, 0.1, f => f.hp <= CHARACTERS.cragg.hp / 2], ['DUA', 0, 82, 18, 80, 0.14, up(20)], ['DUA', 0, 76, 16, 160, 0.012, low], ['DVA', 0, 84, 30, 80, 0.02, low], ['DUJ', 0, 66, 15, 120, 0.035, low], ['DFA', 60, 150, 16, 100, 0.03], ['DVJ', 105, 165, 18, 150, 0.02, (f, _, m) => !m.pillars.some(p => p.owner === f.id)]],
  craggex: [['DUA', 0, 76, 18, 90, 0.12, up(20)], ['DUA', 0, 70, 16, 180, 0.012, low], ['DUJ', 0, 62, 15, 110, 0.05, low], ['DFA', 90, 230, 16, 90, 0.03], ['DVA', 60, 210, 16, 90, 0.025, low], ['DFJ', 110, 240, 18, 100, 0.02], ['DVJ', 180, 420, 16, 100, 0.025]],
  briefkees: [['DUA', 0, 80, 18, 80, 0.12, up(20)], ['DUA', 0, 74, 16, 80, 0.05, low], ['DVA', 0, 62, 15, 100, 0.05, low], ['DFA', 80, 170, 15, 70, 0.028], ['DFJ', 110, 280, 16, 130, 0.03, low], ['DFJ', 90, 420, 18, 130, 0.12, (f, _, m) => m.shots.some(s => s.team !== f.team && SHOTS[s.kind].dmg > 0 && !!SHOTS[s.kind].vx && (s.x - f.x) * s.face < 0 && Math.abs(s.z - f.z) < 24)], ['DUJ', 20, 95, 24, 130, 0.03, low], ['DJA', 0, 100, 24, 100, 0.012], ['DVJ', 130, 900, 190, 60, 0.05, f => f.cash > 5 && f.hp < 380]],
  iamkaos: [['DUJ', 0, 85, 60, 135, 0.09, (f, o) => o.state !== 'hurt' && o.state !== 'dizzy' && o.state !== 'fall'], ['DUJ', 0, 900, 190, 380, 0.02, (f, _, m) => !f.giftT && m.fighters.some(o => o !== f && o.team === f.team && o.hp > 0)], ['DVJ', 0, 190, 80, 260, 0.04, f => !f.bubble],
    ['DFA', 80, 330, 15, 110, 0.06], ['DVA', 45, 190, 40, 190, 0.1, (f, _, m) => !m.shots.some(s => s.owner === f.id && s.kind === `ktotem${f.style}`)], ['DUA', 90, 260, 17, 290, 0.08, (f, _, m) => !m.shots.some(s => s.owner === f.id && s.kind.startsWith('kdisc'))], ['DJA', 130, 900, 190, 20, 0.02], ['DJA', 110, 900, 190, 60, 0.03, (f, _, m) => m.shots.some(s => s.owner === f.id && s.kind === `ktotem${f.style}`)]],
  godschalk: [['DFA', 110, 290, 13, 190, 0.06], ['DUA', 130, 600, 120, 200, 0.055], ['DUJ', 150, 900, 190, 260, 0.05, hurt], ['DVA', 220, 900, 190, 160, 0.02, f => f.hp < 330], ['DVJ', 90, 230, 24, 80, 0.04], ['DJA', 0, 110, 40, 170, 0.045], ['DFJ', 0, 60, 14, 80, 0.05, low]],
};

/** How good he is. Everybody sees a blow only after `react` ticks, like a person, and presses the same buttons as a player;
 *  a better one reads more of them, uses every opening and carries on only when he hits. */
const keys = (input: string, toward: number) => { const k = { D: Btn.defend, F: toward, U: Btn.up, V: Btn.down, A: Btn.attack, J: Btn.jump } as Record<string, number>; return [...input].map(c => k[c]); };
const GRABS: Record<string, string> = { sjo: 'DUA', cragg: 'DUJ', craggex: 'DUJ', briefkees: 'DVA', godschalk: 'DFJ', keenbear: 'DVA', keentitan: 'DVA' }; // a guard does not help against these
interface Head { react: number; guard: number; wary: number; punish: number; string: number; special: number; mind?: Skill }
const GRUNT: Head = { react: 8, guard: 0.45, wary: 0.05, punish: 0.1, string: 0.5, special: 0 }, HERO: Head = { react: 5, guard: 0.75, wary: 0.2, punish: 0.3, string: 0.85, special: 0.3, mind: { react: 5, slip: 3, combo: 0.95, guard: 0.6 } }, CHIEF: Head = { react: 5, guard: 0.8, wary: 0.22, punish: 0.42, string: 0.92, special: 0.55, mind: { react: 5, slip: 3, combo: 0.95, guard: 0.6 } }, RAGING: Head = { react: 4, guard: 0.85, wary: 0.22, punish: 0.6, string: 0.95, special: 0.75, mind: { react: 4, slip: 2, combo: 1, guard: 0.5 } };
const headOf = (f: Fighter) => { const c = CHARACTERS[f.char]; return c.boss ? f.rage > 1 ? RAGING : CHIEF : c.grunt || f.summon ? GRUNT : HERO; };
const lastHit = (o: Fighter) => { const v = CHARACTERS[o.char].moves[o.move]; return v ? Math.max(0, ...v.hits.map(h => h.to), ...(v.shots ?? []).map(s => s.at)) : 0; };
/** He has swung and cannot take it back yet, or he is reeling. */
const isOpen = (o: Fighter) => o.y <= 5 && (o.state === 'hurt' || o.state === 'dizzy' || (o.state === 'move' && o.t > lastHit(o) + 1 && CHARACTERS[o.char].moves[o.move].ticks - o.t > 4));
/** What is about to hit him: who or what (id), how far along it is, and whether it flies. */
function danger(m: Match, f: Fighter): { id: number; t: number; flies: boolean; x: number; z: number } | null {
  for (const o of m.fighters) {
    if (o.team === f.team || o.hp <= 0 || o.state !== 'move') continue; const v = CHARACTERS[o.char].moves[o.move]; if (!v?.hits.length) continue;
    const end = Math.max(...v.hits.map(h => h.to)), gap = (f.x - o.x) * o.face; if (o.t > end + 1 || gap < -40) continue;
    const reach = Math.max(...v.hits.map(h => h.box[1])) + (v.drive ?? []).reduce((a, d) => a + d.vx * Math.max(0, Math.min(d.to, end) - Math.max(d.from, o.t)), 0);
    if (gap < Math.min(230, reach) + 18 && Math.abs(o.z - f.z) < Math.max(...v.hits.map(h => h.z ?? 16)) + 6) return { id: o.id, t: o.t, flies: false, x: o.x, z: o.z };
  }
  for (const s of m.shots) {
    const k = SHOTS[s.kind]; if (s.team === f.team || s.dead || k.heal || k.ends || !k.dmg || Math.abs(s.z - f.z) > k.z + 8) continue; const gap = (f.x - s.x) * s.face;
    if (k.vx ? gap > -10 && gap < Math.abs(s.vx || k.vx) * 13 + 40 : gap > k.box[0] - 14 && gap < k.box[1] + 14) return { id: 1000 + s.id, t: s.t, flies: true, x: s.x, z: s.z };
  }
  return null;
}

// The computer plays by pressing buttons, like a person. It uses the match's own random
// numbers, so a replay or a rolled-back match makes it decide the same things again.
export function think(m: Match, f: Fighter): number {
  const b = decide(m, f), sides = b & (Btn.left | Btn.right); if (!sides || !m.pillars.length || f.ai.buttons || !['idle', 'walk', 'run'].includes(f.state)) return b;
  // a pillar in the way: smash it from a distance if it is theirs, or walk round it
  const dir = sides === Btn.right ? 1 : -1, p = m.pillars.find(q => (q.x - f.x) * dir > 0 && Math.abs(q.x - f.x) < 80 && Math.abs(q.z - f.z) < 19); if (!p) return b;
  if (p.team !== f.team && f.face === dir && random(m) < 0.03) return Btn.attack;
  const front = f.z === p.z ? p.z < m.depth / 2 : f.z > p.z, room = front ? p.z + 20 <= m.depth : p.z - 20 < 0;
  return (b & ~(Btn.up | Btn.down)) | (room ? Btn.down : Btn.up);
}
function decide(m: Match, f: Fighter): number {
  if (f.hp <= 0) return 0;
  if (m.tick < 40 || m.winner !== -1) return 0;
  if (m.stage?.open && f.team === 0) { // the level is won: he goes where somebody already stands, or takes the first way
    const all = STAGES[m.stage.n].exits!, by = m.fighters.filter(o => o !== f && o.team === 0 && !o.summon && !o.cpu && o.hp > 0), i = Math.max(0, ...by.map(o => exitAt(m.stage!.n, o))), e = all[i]; if (by.length && exitAt(m.stage.n, by[0]) < 0) return 0;
    if (exitAt(m.stage.n, f) === i) return 0; const dx = e.x - f.x, dz = e.z - f.z; return (Math.abs(dx) > 12 ? (dx > 0 ? Btn.right : Btn.left) : 0) | (Math.abs(dz) > (e.how === 'up' ? 1 : 6) && e.how !== 'on' ? (dz > 0 ? Btn.down : Btn.up) : 0);
  }
  // finish a queued special: each step held one tick, one tick apart
  const queue = f.ai.buttons;
  if (queue) {
    if (m.tick % 2) return 0;
    f.ai.buttons = Math.floor(queue / 128);
    return queue % 128;
  }
  if (m.stage && f.team === 1 && f.x > m.stage.gate - 44 && (f.state === 'idle' || f.state === 'walk' || f.state === 'run')) return Btn.left; // still outside: come in
  let foe: Fighter | null = null, best = 1e9;
  for (const o of m.fighters) {
    if (o.team === f.team || o.hp <= 0) continue;
    // rather somebody free than somebody two friends are already on
    const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z) * 2 + 140 * m.fighters.filter(a => a !== f && a.team === f.team && a.hp > 0 && !a.summon && Math.abs(a.x - o.x) < 110 && Math.abs(a.z - o.z) < 40).length;
    if (d < best) { best = d; foe = o; }
  }
  if (!foe) return 0;
  const goal = foe, boss = !!CHARACTERS[f.char].boss, grunt = !!CHARACTERS[f.char].grunt && !boss;
  // one at a time: whoever is closest fights, the others wait their turn a few steps away
  const waiting = !f.summon && !boss && (grunt || (Math.floor(m.tick / 50) + f.id) % 4 > 0) && m.fighters.filter(a => a !== f && a.team === f.team && a.hp > 0 && !a.summon && !['fall', 'lie', 'getup', 'wall'].includes(a.state) && Math.abs(a.x - goal.x) < 120 && Math.abs(a.x - goal.x) < Math.abs(f.x - goal.x)).length > (grunt ? 1 : 0);
  const dx = foe.x - f.x, dz = foe.z - f.z;
  const ax = Math.abs(dx), az = Math.abs(dz);
  const toward = dx > 0 ? Btn.right : Btn.left, away = dx > 0 ? Btn.left : Btn.right;
  const seq = (...b: number[]) => { let q = 0; for (let i = b.length - 1; i >= 0; i--) q = q * 128 + b[i]; f.ai.buttons = q; return 0; };
  const chance = (p: number) => random(m) < p;
  const ready = f.state === 'idle' || f.state === 'walk' || f.state === 'run';
  const head = headOf(f), open = isOpen(foe), peril = danger(m, f), threat = !!peril && !peril.flies, incoming = !!peril?.flies;
  if (peril) { // a new blow or shot: read it once, and act on it a moment later
    if (peril.id !== f.ai.seen || peril.t < f.ai.seenT || f.ai.at < m.tick - 45) {
      f.ai.seen = peril.id; f.ai.at = m.tick + head.react + Math.floor(random(m) * 4); f.ai.plan = f.state === 'defend' ? 1 : chance(head.guard) ? (peril.flies && head !== GRUNT && chance(0.4) ? 2 : 1) : 0;
    }
    f.ai.seenT = peril.t;
  } else f.ai.plan = 0;

  const level = head.mind ? LEVELS[m.level ?? 0] : null;
  if (level && !waiting) { const b = master(m, f, foe, level, () => random(m), m.fighters.filter(q => q.hp > 0 && !q.summon && q.cpu).length > 2); if (b !== null) return b; }
  else if (head.mind && !waiting) { const b = clever(m, f, foe, head.mind, !!peril, !!peril && f.ai.plan > 0 && m.tick === f.ai.at, () => random(m)); if (b !== null) return b; }
  if (f.state === 'hurt' || f.state === 'getup') { // the next blow is coming: hold the guard, so that it is up the moment he can move
    if (f.t <= 1) f.ai.cover = ax < 130 && az < 30 && chance(head.guard);
    return f.ai.cover && f.t > 2 ? Btn.defend | (f.face * dx < 0 ? toward : 0) : 0;
  }
  if (f.state === 'defend') { // hold it until the string is over, then answer
    if (peril || f.t < 10) return Btn.defend | (peril && (peril.x - f.x) * f.face < -8 ? (peril.x > f.x ? Btn.right : Btn.left) : 0);
    if (foe.state === 'move' && !open && ax < 110 && az < 24 && f.t < 40) return Btn.defend;
    return 0;
  }
  if (ready && peril && f.ai.plan && m.tick >= f.ai.at) { // seen it: a special that beats it, the guard, or a step aside
    if (m.tick === f.ai.at) {
      if (f.mp >= 100 && (f.char === 'darthnox' || f.shadow) && chance(0.2)) return seq(Btn.defend, Btn.jump, Btn.attack);
      if (f.char === 'jeth' && incoming && f.mp >= 100 && chance(0.25)) return seq(Btn.defend, Btn.down, Btn.attack);
      if (f.char === 'sjo' && threat && f.mp >= 90 && chance(0.25)) return seq(Btn.defend, Btn.jump, Btn.attack);
      if (f.char === 'cragg' && incoming && !f.shield && f.mp >= 80 && chance(0.35)) return seq(Btn.defend, toward, Btn.jump);
    }
    if (f.ai.plan === 1) return Btn.defend | (f.face * (peril.x - f.x) < 0 ? (peril.x > f.x ? Btn.right : Btn.left) : 0);
    return f.z > peril.z ? (f.z > m.depth - 24 ? Btn.up : Btn.down) : f.z < 24 ? Btn.down : Btn.up; // out of its line
  }
  const near = ready && !open && foe.state !== 'lie' && foe.state !== 'getup' && !f.summon && ax < 80 && az < 18 && (f.x - foe.x) * foe.face > 0;
  if (near && foe.state !== 'move' && foe.state !== 'defend' && !(f.guard > 25) && chance(head.wary * (foe.state === 'run' ? 2.5 : 1))) return Btn.defend | (f.face * dx < 0 ? toward : 0); // toe to toe: rather safe than sorry
  // an opening: go and take it
  if (ready && open && !waiting && f.invuln <= 0 && az < 15 && ax < 82 && f.state !== 'run') { if (f.face * dx < 0) return toward; if (ax > 58) { if (chance(head.punish)) return Btn.attack; return toward; } if (chance(head.punish)) return Btn.attack; }
  else if (ready && open && !waiting && head !== GRUNT && az < 30 && ax > 95 && ax < 230 && f.state !== 'run' && chance(head.punish * 0.4)) return seq(toward, toward);
  if (f.state === 'move' && f.move === 'surge') return f.charge < 40 && ax > 40 && chance(0.93) ? Btn.attack : 0;
  if (f.state === 'move' && f.move === 'deadline') return f.charge < 40 && (ax > 110 || foe.state === 'lie' || foe.state === 'getup' || foe.state === 'dizzy') && chance(0.95) ? Btn.jump : 0;
  if (f.state === 'move' && f.move === 'takeover') return az > 8 ? (dz > 0 ? Btn.down : Btn.up) : 0;
  if (f.state === 'move' && f.move === 'lariat') return ax > 40 ? toward | (az > 8 ? (dz > 0 ? Btn.down : Btn.up) : 0) : 0;
  if (f.state === 'move' && f.move === 'turn') return f.t < 14 && f.charge < 45 && (ax > 70 || foe.state === 'lie' || foe.state === 'getup' || foe.state === 'dizzy') && chance(0.95) ? Btn.jump : 0;
  if (f.state === 'move' && f.move === 'flip') return f.landed && ax < 100 && m.tick % 3 === 0 && chance(0.35) ? Btn.attack : 0;
  if (f.state === 'move' && f.move === 'tiger') return f.landed && f.mp > 120 && ax < 90 && foe.y > 10 && m.tick % 3 === 0 && chance(0.4) ? Btn.attack : 0;
  if (f.state === 'move' && f.char === 'mathilde' && f.t > 9 && foe.y > 0 && ax < 170) {
    if (f.move === 'slash4' && f.landed && f.t > 10 && m.tick % 3 === 0 && chance(0.5)) return seq(...keys(f.mp >= 60 && chance(0.5) ? 'DVA' : 'DFJ', toward));
    if (['extend', 'whirl', 'launcher'].includes(f.move) && chance(0.3)) return Btn.jump;
    if (f.move.startsWith('vault') && ax < 85 && chance(0.4)) return Btn.attack;
  }
  if (f.state === 'move' && f.move.startsWith('hammer')) return f.t > 18 && ax < 120 && az < 22 && foe.state !== 'lie' && foe.state !== 'getup' && m.tick % 3 === 0 && chance(0.5) ? Btn.attack : 0;
  if (f.state === 'move' && (f.move === 'shoot' || f.move.startsWith('throw'))) return ax < 300 && az < 14 && m.tick % 4 === 0 && chance(f.char === 'cod1eh' ? 0.2 : f.ammo > 0 ? 0.5 : 0.08) ? Btn.attack : 0;
  if (f.char === 'briefkees' && f.state === 'move') { // his combos: two blows, smash, up after him, two more, stamp, and out of the stamp into whatever is left
    const go = (k: string, mp: number, p: number) => f.mp >= mp && chance(p) ? seq(...keys(k, toward)) : 0, smash = !foe.rep.overhead, grip = !foe.rep.sign, beat = m.tick % 3 === 0;
    if (f.move === 'slash1' && f.landed && f.t > 5 && foe.state !== 'defend' && beat && chance(0.7)) return Btn.attack;
    if (f.move === 'slash2' && f.landed && foe.state === 'hurt' && f.t > 5 && beat) { if (smash && f.mp >= 70 && chance(0.6)) return go('DUA', 70, 1); if (grip && f.mp >= 90 && chance(0.4)) return go('DVA', 90, 1); }
    if (f.move === 'stamp' && f.t >= 18 && beat) { if (smash && f.mp >= 70 && chance(0.6)) return go('DUA', 70, 1); if (f.mp >= 130 && chance(0.3)) return go('DFJ', 130, 1); }
  }
  if (f.char === 'briefkees' && ready && foe.state === 'fall' && f.combo === 0 && foe.combo > 0 && ax < 75 && az < 16 && foe.y < 75 && foe.vy < 4) { // still in the air in front of him: keep going
    if (f.face * dx < 0) return toward;
    if (m.tick % 2 === 0) { if (!foe.rep.sign && f.mp >= 90 && foe.y < 55 && chance(0.25)) return seq(...keys('DVA', toward)); if (chance(0.5)) return Btn.attack; }
  }
  if ((f.char === 'briefkees' || f.char === 'j4jc3') && f.state === 'move') {
    if (f.move === (f.char === 'briefkees' ? 'overhead' : 'slash3')) return f.landed && f.t > 8 && m.tick % 3 === 0 && chance(f.char === 'briefkees' ? 0.75 : 0.35) ? Btn.jump : 0;
    if (f.move === 'follow' || f.move === 'air1') return m.tick % 3 === 0 && ax < 110 && chance(0.6) ? Btn.attack : 0;
  }
  if (CHARACTERS[f.char].boss && f.state === 'move') { // up after whoever the launcher has sent there
    if (CHARACTERS[f.char].moves[f.move].chase) { if (f.landed && f.t > 8 && foe.y > 0 && ax < 95 && m.tick % 3 === 0 && chance(head.string * 0.45)) return Btn.jump; if (f.move !== 'flip') return 0; }
    if (f.move === 'follow' || f.move === 'air1') return m.tick % 3 === 0 && ax < 110 && chance(0.55) ? Btn.attack : 0;
  }
  if (f.state === 'move' && f.move === 'landslide') return f.landed && f.t > 9 && foe.y > 0 && ax < 80 && m.tick % 3 === 0 && chance(0.5) ? Btn.attack : 0;
  if (f.char === 'kries' && f.state === 'move') {
    if (f.move === 'launch' || f.move === 'chase' || f.move.startsWith('air')) return m.tick % 3 === 0 && ax < 110 && chance(0.6) ? Btn.attack : 0;
    if (f.landed && f.move !== 'slash5' && m.tick % 4 === 0 && ax < 60 && chance(0.12)) return Btn.attack | Btn.up;
  }
  if (f.state === 'move' && f.landed && foe.state === 'hurt' && f.move.startsWith('slash') && f.move !== 'slash1' && m.tick % 5 === 0 && chance(head.special)) { // hit: end it with a special
    const fit = (HABITS[f.char] ?? []).filter(([, lo, hi, reach, mp, , when]) => ax >= lo - 10 && ax <= Math.max(hi, 90) && lo < 80 && az <= reach && f.mp >= mp && (!when || when(f, foe!, m))); if (fit.length) return seq(...keys(fit[Math.floor(random(m) * fit.length)][0], toward));
  }
  if (f.state === 'move') return /^slash[1-4]$/.test(f.move) && !!CHARACTERS[f.char].moves[f.move].next && ax < 90 && az < 18 && m.tick % 4 === 0 && chance(f.landed && foe.state !== 'defend' ? head.string : f.t < 5 ? 0.3 : 0.12) ? Btn.attack : 0;
  if (f.state === 'air' || f.state === 'dash') return ax < 85 && az < 18 && chance(0.4) ? Btn.attack : 0;

  // money on the floor: worth a few steps when nobody is close enough to punish it
  if (CHARACTERS[f.char].cash && !f.summon && ready && !peril && m.money.length && (ax > 190 || foe.state === 'lie' || foe.state === 'fall')) {
    let near = 190, go = null as { x: number; z: number } | null; for (const b of m.money) { const d = Math.abs(b.x - f.x) + Math.abs(b.z - f.z) * 1.6; if (b.t > 8 && d < near) { near = d; go = b; } }
    if (go) { const gx = go.x - f.x, gz = go.z - f.z; return (Math.abs(gx) > 12 ? (gx > 0 ? Btn.right : Btn.left) : 0) | (Math.abs(gz) > 8 ? (gz > 0 ? Btn.down : Btn.up) : 0); }
  }
  // who fights from afar shoots whenever the line is free, and gets away from whoever stands on her toes
  const kite = CHARACTERS[f.char].eager; if (kite && ready && !peril && !waiting && foe.state !== 'lie' && foe.state !== 'getup' && foe.y < 30) {
    const room = dx > 0 ? f.x > 230 : f.x < m.width - 230;
    if (ax < 75 && room && foe.state !== 'hurt' && foe.state !== 'dizzy' && f.state !== 'run' && chance(0.12)) return seq(away, away);
    if (ax > 34 && ax < 250 && az < 15 && f.state !== 'run' && chance(foe.state === 'dizzy' ? 0.7 : kite)) return f.face * dx < 0 ? toward : Btn.attack;
    if (ax < 260 && az > 9 && az < 60 && f.state !== 'run' && chance(0.5)) return dz > 0 ? Btn.down : Btn.up; // into the same line
  }
  // a new intention now and then, and every so often a breather
  if (m.tick >= f.ai.until) { f.ai.calm = !f.ai.calm && random(m) < 0.4; f.ai.until = m.tick + (f.ai.calm ? 14 : 24) + Math.floor(random(m) * 26); }
  const down = foe.state === 'lie' || foe.state === 'getup' || foe.invuln > 0, rest = (f.ai.calm || waiting) && !f.summon;
  if (ready && f.char === 'kries' && foe.state === 'lie' && !foe.picked && f.mp >= 75 && ax < 62 && az < 24 && chance(0.12)) return seq(Btn.defend, Btn.up, Btn.jump); // up again
  const pace = boss && m.stage ? (f.rage > 1 ? 2 : 1.35) : 1;
  if (ready && !down && !f.summon && (!rest || foe.y > 20 || (boss && m.stage))) for (const [input, lo, hi, reach, mp, p, when] of HABITS[f.char] ?? []) {
    if (ax < lo || ax > hi || az > reach || f.mp < mp || (when && !when(f, foe, m)) || !chance(p * pace * (open ? (lo >= 80 ? 1.3 : 3) : foe.state === 'defend' ? (GRABS[f.char] === input ? 3 : 0.4) : foe.y > 20 ? 1.3 : 0.9))) continue;
    return seq(...keys(input, toward));
  }
  if (ready && head !== GRUNT && !rest && !down && !peril && foe.state !== 'move' && CHARACTERS[f.char].moves.airSlash && ax > 95 && ax < 175 && az < 12 && chance(0.012)) return seq(toward | Btn.jump, toward); // in from above
  if (m.stage && f.team === 1 && ready) return hunt(m, f, goal, waiting, down);
  const keep = (f.char === 'godschalk' && !f.ammo) || (f.char === 'cod1eh' && f.mp < 40) ? undefined : CHARACTERS[f.char].range; // out of bullets: go in
  let b = 0;
  if (down) { if (ax < 110) b |= away; }
  else if (rest && f.state !== 'run') { const stay = waiting ? 170 : 95; if (ax < stay - 15) b |= away; else if (ax > stay + 40) b |= toward; else if (f.face * dx < 0) b |= toward; if (waiting) return b; }
  else if (f.state === 'run' && CHARACTERS[f.char].eager && f.face * dx < 0) { if (ax < 200 && (dx > 0 ? f.x > 110 : f.x < m.width - 110)) b |= az < 40 ? (f.z > m.depth / 2 ? Btn.up : Btn.down) : 0; else b |= toward; } // she runs until there is room, then turns round
  else if (f.state === 'run') { if (f.face * dx < 0) b |= toward; else if (ax < 95 && az < 18 && chance(0.4)) b |= Btn.attack; else if (ax < 60) b |= away; }
  else if (keep && CHARACTERS[f.char].eager && ready && ax < 125 && ax > 30 && foe.state !== 'dizzy' && (dx > 0 ? f.x > 260 : f.x < m.width - 260) && chance(0.12)) return seq(away, away);
  else if (keep && ax < keep[0] && foe.state !== 'dizzy' && foe.state !== 'wall' && f.x > 90 && f.x < m.width - 90 && ax > 40) b |= away;
  else if (keep && ax < keep[1] + 60 && ax > keep[0]) { if (f.face * dx < 0) b |= toward; else if (az < 12 && chance(CHARACTERS[f.char].eager ?? (grunt ? 0.05 : f.char === 'cod1eh' ? 0.05 : f.ammo > 0 ? 0.24 : 0.02))) b |= Btn.attack; if (ax > keep[1]) b |= toward; }
  else if (ax > 260 && az < 60 && chance(0.05)) return seq(toward, toward);
  else if (ax > 52) b |= toward;
  if (az > 7 && f.state !== 'run') b |= dz > 0 ? Btn.down : Btn.up;
  if (ready && !down && !rest && ax < 78 && az < 15 && f.state !== 'run') {
    if (f.face * dx < 0) b |= toward;
    else if (chance(grunt ? 0.07 : boss ? 0.12 : 0.22)) b |= Btn.attack;
  }
  return b;
}

/** Enemies of stage mode want one thing: the hero. They never walk off; who has to wait for his turn circles close by,
 *  the archer looks for a free line, and everybody else goes in. */
function hunt(m: Match, f: Fighter, foe: Fighter, waiting: boolean, down: boolean): number {
  const c = CHARACTERS[f.char], dx = foe.x - f.x, dz = foe.z - f.z, ax = Math.abs(dx), az = Math.abs(dz), toward = dx > 0 ? Btn.right : Btn.left, ahead = f.face * dx > 0, chance = (p: number) => random(m) < p;
  const lane = az > 6 ? (dz > 0 ? Btn.down : Btn.up) : 0;
  if (f.state === 'run') { if (!ahead) return toward; return ax < 92 && az < 18 && !down && chance(0.35) ? Btn.attack : ax < 46 ? (toward === Btn.right ? Btn.left : Btn.right) : lane; } // the opposite button brakes
  if (ax > 230 && chance(waiting ? 0.03 : 0.07)) { f.ai.buttons = toward * 128 + toward; return 0; }
  const spot = c.range && !waiting ? c.range[1] - 40 : waiting ? 92 + (f.id % 3) * 22 : down ? 58 : 44; // how close he wants to be
  let b = ax > spot ? toward : ahead ? 0 : toward;
  if (waiting && ax < 150) { if (m.tick % 90 < 45 === (f.id % 2 === 0) && f.z > 14) b |= Btn.up; else if (f.z < m.depth - 14) b |= Btn.down; return b; } // round and round, looking for an opening
  b |= lane; if (down) return b;
  if (c.range && ahead && ax > 70 && ax < c.range[1] + 30 && az < 12) return chance(0.07) ? Btn.attack : b;
  if (ahead && ax < (c.boss ? 88 : 74) && az < 15 && chance(c.boss ? f.rage > 1 ? 0.24 : 0.16 : 0.075)) return Btn.attack;
  return b;
}
