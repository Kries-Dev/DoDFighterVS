import { Btn, Fighter, Match } from './types';
import { CHARACTERS } from './moves';
import { random } from './sim';

// What the computer likes to do: keys, distance from and to, depth, MP it wants, chance per tick
type Habit = [input: string, near: number, far: number, depth: number, mp: number, chance: number, when?: (f: Fighter, foe: Fighter, m: Match) => boolean];
const up = (h: number) => (_: Fighter, o: Fighter) => o.y > h, low = (_: Fighter, o: Fighter) => o.y <= 30;
const hurt = (f: Fighter, _: Fighter, m: Match) => m.fighters.some(o => o.team === f.team && o.hp > 0 && !o.summon && o.hp < CHARACTERS[o.char].hp * 0.65);
const HABITS: Record<string, Habit[]> = {
  ironhide: [['DUA', 0, 82, 20, 50, 0.1, up(20)], ['DUA', 0, 82, 18, 50, 0.012, low], ['DVA', 0, 80, 34, 90, 0.012], ['DFJ', 130, 290, 16, 60, 0.035], ['DFA', 130, 340, 60, 70, 0.022]],
  urrbot: [['DUA', 0, 72, 18, 50, 0.1, up(20)], ['DUA', 0, 68, 16, 50, 0.012, low], ['DFJ', 60, 250, 18, 90, 0.028, low], ['DFA', 120, 340, 14, 50, 0.03]],
  dss: [['DUA', 0, 80, 18, 70, 0.12, up(20)], ['DUA', 0, 74, 16, 120, 0.014, low], ['DVA', 0, 96, 16, 90, 0.025, low], ['DFA', 130, 360, 14, 50, 0.026]],
  benniwr: [['DUJ', 0, 72, 18, 80, 0.12, up(20)], ['DUJ', 0, 66, 16, 130, 0.012, low], ['DVA', 0, 92, 16, 100, 0.022, low], ['DFJ', 90, 220, 15, 60, 0.03], ['DUA', 90, 320, 18, 250, 0.03, low], ['DFA', 130, 360, 14, 45, 0.022]],
  eisomarto: [['DUA', 0, 80, 20, 70, 0.12, up(20)], ['DUA', 0, 74, 18, 110, 0.012, low], ['DVA', 40, 130, 16, 70, 0.028, low], ['DUJ', 40, 240, 90, 170, 0.014], ['DFJ', 120, 360, 40, 60, 0.026], ['DFA', 110, 340, 13, 50, 0.028]],
  darthnox: [['DVA', 0, 75, 20, 75, 0.12, up(30)], ['DVA', 0, 75, 20, 75, 0.012, low], ['DUA', 0, 65, 16, 140, 0.02], ['DFA', 140, 400, 14, 120, 0.03], ['DFJ', 90, 200, 16, 150, 0.025]],
  kries: [['DVJ', 0, 80, 16, 110, 0.09, up(20)], ['DVJ', 0, 80, 16, 110, 0.018, low], ['DUAA', 0, 90, 28, 120, 0.012], ['DFA', 60, 170, 14, 80, 0.025], ['DFJ', 90, 280, 16, 120, 0.03], ['DVA', 130, 440, 60, 220, 0.03, (f, o) => f.face * (o.x - f.x) > 0]],
  mathilde: [['DVA', 0, 80, 16, 70, 0.1, up(20)], ['DVA', 0, 80, 16, 70, 0.02, low], ['DFA', 90, 205, 12, 80, 0.045], ['DUA', 160, 520, 70, 150, 0.03], ['DUJ', 60, 200, 22, 190, 0.03], ['DVJ', 180, 700, 190, 300, 0.02, (f, _, m) => !m.fighters.some(o => o.team === f.team && o.summon)], ['DJA', 90, 210, 16, 60, 0.02]],
  cod1eh: [['DFA', 90, 300, 30, 60, 0.03], ['DVA', 90, 215, 14, 80, 0.04], ['DVJ', 120, 480, 150, 180, 0.02], ['DUJ', 0, 90, 40, 130, 0.015], ['DJA', 0, 60, 14, 140, 0.04]],
  j4jc3: [['DUA', 0, 72, 18, 90, 0.04], ['DVJ', 30, 100, 18, 120, 0.02], ['DFA', 90, 210, 16, 70, 0.04], ['DVA', 80, 170, 34, 120, 0.03], ['DFJ', 60, 180, 20, 120, 0.025], ['DJA', 120, 600, 22, 200, 0.02]],
  sjo: [['DVA', 0, 70, 16, 90, 0.12, up(20)], ['DVA', 0, 62, 14, 180, 0.014, low], ['DUA', 0, 62, 16, 90, 0.035, low], ['DFJ', 50, 150, 14, 110, 0.03, low], ['DFA', 100, 250, 14, 130, 0.035], ['DVJ', 50, 130, 16, 130, 0.02]],
  jeth: [['DUA', 0, 82, 18, 80, 0.12, up(20)], ['DUA', 0, 78, 16, 160, 0.015, low], ['DVA', 0, 84, 24, 90, 0.018], ['DFA', 130, 330, 14, 60, 0.03], ['DFJ', 90, 250, 14, 120, 0.03, low], ['DVJ', 80, 420, 150, 220, 0.018, (f, _, m) => !m.shots.some(s => s.owner === f.id && s.kind === 'bug')]],
  cragg: [['DJA', 0, 420, 190, 0, 0.1, f => f.hp <= CHARACTERS.cragg.hp / 2], ['DUA', 0, 82, 18, 80, 0.14, up(20)], ['DUA', 0, 76, 16, 160, 0.012, low], ['DVA', 0, 84, 30, 80, 0.02, low], ['DUJ', 0, 66, 15, 120, 0.035, low], ['DFA', 60, 150, 16, 100, 0.03], ['DVJ', 64, 112, 18, 150, 0.02, (f, _, m) => !m.pillars.some(p => p.owner === f.id)]],
  craggex: [['DUA', 0, 76, 18, 90, 0.12, up(20)], ['DUA', 0, 70, 16, 180, 0.012, low], ['DUJ', 0, 78, 15, 150, 0.025, low], ['DFA', 90, 230, 16, 90, 0.03], ['DVA', 60, 210, 16, 90, 0.025, low], ['DFJ', 110, 240, 18, 100, 0.02], ['DVJ', 180, 420, 16, 100, 0.025]],
  godschalk: [['DFA', 130, 285, 13, 190, 0.04], ['DUA', 220, 600, 120, 220, 0.02], ['DUJ', 150, 900, 190, 260, 0.05, hurt], ['DVA', 220, 900, 190, 160, 0.02, f => f.hp < 330], ['DVJ', 100, 230, 24, 80, 0.025], ['DJA', 0, 110, 40, 170, 0.025]],
};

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
  const waiting = !f.summon && !boss && m.fighters.filter(a => a !== f && a.team === f.team && a.hp > 0 && !a.summon && !['fall', 'lie', 'getup', 'wall'].includes(a.state) && Math.abs(a.x - goal.x) < 120 && Math.abs(a.x - goal.x) < Math.abs(f.x - goal.x)).length > (grunt ? 1 : 0);
  const dx = foe.x - f.x, dz = foe.z - f.z;
  const ax = Math.abs(dx), az = Math.abs(dz);
  const toward = dx > 0 ? Btn.right : Btn.left, away = dx > 0 ? Btn.left : Btn.right;
  const seq = (...b: number[]) => { let q = 0; for (let i = b.length - 1; i >= 0; i--) q = q * 128 + b[i]; f.ai.buttons = q; return 0; };
  const chance = (p: number) => random(m) < p;
  const ready = f.state === 'idle' || f.state === 'walk' || f.state === 'run';
  const threat = foe.state === 'move' && ax < 120 && az < 24 && foe.t < 6;
  const incoming = m.shots.some(s => s.team !== f.team && s.vx * (f.x - s.x) > 0 && Math.abs(s.x - f.x) < 150 && Math.abs(s.z - f.z) < 24);

  if (f.state === 'defend') return threat || incoming || f.t < 10 ? Btn.defend : 0;
  if (ready && (threat || incoming)) {
    if (f.mp >= 100 && (f.char === 'darthnox' || f.shadow) && chance(0.05)) return seq(Btn.defend, Btn.jump, Btn.attack);
    if (f.char === 'jeth' && incoming && !threat && f.mp >= 100 && chance(0.06)) return seq(Btn.defend, Btn.down, Btn.attack);
    if (f.char === 'sjo' && threat && f.mp >= 90 && chance(0.08)) return seq(Btn.defend, Btn.jump, Btn.attack);
    if (f.char === 'cragg' && incoming && !threat && !f.shield && f.mp >= 80 && chance(0.12)) return seq(Btn.defend, toward, Btn.jump);
    if (chance(grunt ? 0.03 : 0.16)) return Btn.defend | (f.face * dx < 0 ? toward : 0);
  }
  if (f.state === 'move' && f.move === 'surge') return f.charge < 40 && ax > 40 && chance(0.93) ? Btn.attack : 0;
  if (f.state === 'move' && f.move === 'lariat') return ax > 40 ? toward | (az > 8 ? (dz > 0 ? Btn.down : Btn.up) : 0) : 0;
  if (f.state === 'move' && f.move === 'turn') return f.t < 14 && f.charge < 45 && ax > 70 && chance(0.9) ? Btn.jump : 0;
  if (f.state === 'move' && f.move === 'flip') return f.landed && ax < 100 && m.tick % 3 === 0 && chance(0.35) ? Btn.attack : 0;
  if (f.state === 'move' && f.move === 'tiger') return f.landed && f.mp > 120 && ax < 90 && foe.y > 10 && m.tick % 3 === 0 && chance(0.4) ? Btn.attack : 0;
  if (f.state === 'move' && f.char === 'mathilde' && f.t > 9 && foe.y > 0 && ax < 170) {
    if (['extend', 'whirl', 'launcher'].includes(f.move) && chance(0.3)) return Btn.jump;
    if (f.move.startsWith('vault') && ax < 85 && chance(0.4)) return Btn.attack;
  }
  if (f.state === 'move' && f.move.startsWith('hammer')) return f.t > 18 && ax < 120 && az < 22 && foe.state !== 'lie' && foe.state !== 'getup' && m.tick % 3 === 0 && chance(0.5) ? Btn.attack : 0;
  if (f.state === 'move' && (f.move === 'shoot' || f.move.startsWith('throw'))) return ax < 300 && az < 14 && m.tick % 4 === 0 && chance(f.ammo > 0 || f.char === 'cod1eh' ? 0.35 : 0.08) ? Btn.attack : 0;
  if (f.char === 'kries' && f.state === 'move') {
    if (f.move === 'launch' || f.move === 'chase' || f.move.startsWith('air')) return m.tick % 3 === 0 && ax < 110 && chance(0.6) ? Btn.attack : 0;
    if (f.landed && f.move !== 'slash5' && m.tick % 4 === 0 && ax < 60 && chance(0.12)) return Btn.attack | Btn.up;
  }
  if (f.state === 'move') return /^slash[1-4]$/.test(f.move) && !!CHARACTERS[f.char].moves[f.move].next && ax < 90 && az < 18 && m.tick % 4 === 0 && chance(grunt ? 0.45 : 0.7) ? Btn.attack : 0;
  if (f.state === 'air' || f.state === 'dash') return ax < 85 && az < 18 && chance(0.4) ? Btn.attack : 0;

  // a new intention now and then, and every so often a breather
  if (m.tick >= f.ai.until) { f.ai.calm = !f.ai.calm && random(m) < 0.4; f.ai.until = m.tick + (f.ai.calm ? 14 : 24) + Math.floor(random(m) * 26); }
  const down = foe.state === 'lie' || foe.state === 'getup' || foe.invuln > 0, rest = (f.ai.calm || waiting) && !f.summon;
  if (ready && !down && !f.summon && (!rest || foe.y > 20)) for (const [input, lo, hi, reach, mp, p, when] of HABITS[f.char] ?? []) {
    if (ax < lo || ax > hi || az > reach || f.mp < mp || (when && !when(f, foe, m)) || !chance(p)) continue;
    const k = { D: Btn.defend, F: toward, U: Btn.up, V: Btn.down, A: Btn.attack, J: Btn.jump } as Record<string, number>;
    return seq(...[...input].map(c => k[c]));
  }
  if (m.stage && f.team === 1 && ready) return hunt(m, f, goal, waiting, down);
  const keep = f.char === 'godschalk' && !f.ammo ? undefined : CHARACTERS[f.char].range; // out of bullets: go in
  let b = 0;
  if (down) { if (ax < 110) b |= away; }
  else if (rest && f.state !== 'run') { const stay = waiting ? 170 : 95; if (ax < stay - 15) b |= away; else if (ax > stay + 40) b |= toward; else if (f.face * dx < 0) b |= toward; if (waiting) return b; }
  else if (f.state === 'run') { if (f.face * dx < 0) b |= toward; else if (ax < 95 && az < 18 && chance(0.4)) b |= Btn.attack; else if (ax < 60) b |= away; }
  else if (keep && ax < keep[0] && foe.state !== 'dizzy' && foe.state !== 'wall' && f.x > 90 && f.x < m.width - 90 && ax > 40) b |= away;
  else if (keep && ax < keep[1] + 60 && ax > keep[0]) { if (f.face * dx < 0) b |= toward; else if (az < 12 && chance(grunt ? 0.05 : f.ammo > 0 || f.char === 'cod1eh' ? 0.1 : 0.02)) b |= Btn.attack; if (ax > keep[1]) b |= toward; }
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
  if (ahead && ax < (c.boss ? 88 : 74) && az < 15 && chance(c.boss ? 0.12 : 0.075)) return Btn.attack;
  return b;
}
