import { Btn, Fighter, GameEvent, Match, Money, Pillar, Practice, Shot } from './types';
import { CHARACTERS, Hit, Move, SHOTS, ShotSpec } from './moves';
import { think } from './ai';
import { RAGE } from './rage';
import { enterStage, stageStep, wallAt } from './stage';

const GRAVITY = 1.7;
const body = (f: Fighter): [number, number, number, number] => { const k = sizeOf(f); return [-17 * k, 17 * k, 0, (CHARACTERS[f.char].tall ?? 78) * k]; };
/** What money does to BriefKees: 1% larger and faster and 1.5% harder blows with every bundle. */
export const sizeOf = (f: Fighter) => 1 + f.cash * 0.01;
const might = (f: Fighter) => (1 + f.cash * 0.015) * (f.giftT > 0 && f.gift === 0 ? 1.1 : 1) * (f.rage > 1 ? RAGE.might : 1);
/** IamKaos: what the elements do, and the bubble in which time drags. */
export const KAOS = { bubble: 190, gift: 270, shock: 0.3, frost: 0.9, wide: 130, deep: 62, shots: 0.4, calm: 0.75, ache: 15 };
const inBubble = (b: Fighter, x: number, z: number) => b.bubble > 0 && b.hp > 0 && ((x - b.x) / KAOS.wide) ** 2 + ((z - b.z) / KAOS.deep) ** 2 < 1;
/** The share of a blow that gets through to him: frost armor, and a friend's bubble round him. */
const soft = (m: Match, o: Fighter) => (o.giftT > 0 && o.gift === 1 ? KAOS.frost : 1) * (m.fighters.some(b => b.team === o.team && inBubble(b, o.x, o.z)) ? KAOS.calm : 1);
/** Damage that comes bit by bit over about four seconds. It never beats anybody by itself. */
function hurts(o: Fighter, dmg: number, is: number) { if (dmg <= 0 || o.hp <= 0) return; o.ache = Math.min(60, o.ache + dmg); o.acheBy = Math.max(1, Math.round(o.ache / 8)); o.acheIs = is; }
const GRIT = 180; // ticks without a blow until the armour is whole again
const MONEY = { life: 270, lasts: 270, runsOut: 9, most: 40 };
/** The bandits and hunters of stage mode are on their feet again sooner, and can be hit sooner. */
const plain = (f: Fighter) => !!CHARACTERS[f.char].grunt && !CHARACTERS[f.char].boss;
const LYING_TICKS = 24;
const EDGE = 42;
const WALL = { speed: 6, ticks: 9, dmg: 15, max: 2, vx: 5.5, vy: 9 };
const JUGGLE_MAX = 12;
export const SHADOW_TICKS = 75;
const DAGGERS = 15;       // energy for the two daggers of a new shadow
// Buttons pressed a little early still count, also when the blow lands on somebody and time stands still.
const EARLY = { attack: 9, jump: 8, defend: 6, special: 12 };
const GAIN = 9;           // energy for a plain blow that lands: fighting up close pays for the specials
const SWAT = ['carrot', 'crescent', 'staff', 'star', 'kunai', 'arrow', 'gilt', 'freekick', 'banana', 'smashball', 'skull', 'dagger', 'coin', 'edge', 'iceball', 'fireball', 'violet', 'slug', 'knife', 'kblast0', 'kblast1', 'kblast2', 'kdrop0', 'kdrop1', 'kdrop2', 'kball0', 'kball1', 'kball2']; // a blow knocks these out of the air
const PLAIN = ['slash1', 'slash2', 'slash3', 'slash4', 'slash5', 'launch', 'runSlash'];

export interface Entry { char: string; team: number; cpu: boolean }

export function createMatch(entries: Entry[], seed: number): Match {
  const m: Match = { tick: 0, rng: (seed >>> 0) || 1, nextId: 1, width: 1600, depth: 190,
    fighters: [], shots: [], pillars: [], money: [], winner: -1, overAt: 0, events: [] };
  const counts: Record<number, number> = {};
  for (const e of entries) {
    const n = counts[e.team] = (counts[e.team] ?? 0) + 1;
    const size = entries.filter(o => o.team === e.team).length;
    const side = e.team === 0 ? -1 : 1;
    m.fighters.push(fighter(m, e, m.width / 2 + side * (170 + (n % 2) * 40), (m.depth * n) / (size + 1), side === -1 ? 1 : -1));
  }
  return m;
}

function fighter(m: Match, e: Entry, x: number, z: number, face: 1 | -1): Fighter {
  const c = CHARACTERS[e.char];
  return { id: m.nextId++, char: e.char, team: e.team, cpu: e.cpu, x, y: 0, z, vx: 0, vy: 0, vz: 0, face, state: 'idle', t: 0, move: '', hits: {},
    hp: c.hp, redHp: c.hp, mp: 200, guard: 0, stagger: 0, wall: 0, juggle: 0, invuln: 0, freeze: 0, buttons: 0, taps: [], buffer: 0, jumpBuf: 0, defBuf: 0, want: '', wantUntil: 0, landed: false,
    hurtSide: 0, charge: 0, shadow: null, slow: 0, hold: 0, ammo: c.magazine ?? 0, reload: 0, shot: 0, shotUntil: 0, grit: 0, gritT: 0, shield: 0, shieldLeft: 0, iced: 0, tally: 0, summon: 0, cash: 0, cashT: 0, combo: 0, room: 0, style: 0, gift: 0, giftT: 0, ache: 0, acheBy: 0, acheIs: 0, bubble: 0, jolt: 0, rep: {}, rage: 0, picked: 0, ai: { until: 0, buttons: 0, calm: false, seen: 0, seenT: 0, at: 0, plan: 0, cover: false, tok: '', k: 0, was: '', wt: 0, part: 0, best: '', last: '', top: 0, path: '', fresh: false, saw: '', sawT: 0, alarm: '', habits: {} } };
}

/** Stage mode: all players on one side against the waves of stage n. */
export function createStage(entries: Entry[], seed: number, n = 0): Match { const m = createMatch(entries.map(e => ({ ...e, team: 0 })), seed); enterStage(m, n); return m; }

/** Turns a fresh match into practice: the first fighter of team 2 becomes the dummy. */
export function practice(m: Match, does: Practice['does'], energy: boolean) {
  m.practice = { dummy: m.fighters.find(f => f.team === 1)!.id, does, energy, last: 0, total: 0, hits: 0, best: 0, over: true };
  toMiddle(m);
}
/** Puts both back in the middle of the street. */
export function toMiddle(m: Match) {
  m.shots = []; m.pillars = []; m.money = []; m.fighters = m.fighters.filter(f => !f.summon);
  for (const f of m.fighters) {
    f.char = CHARACTERS[f.char].form ?? f.char; f.shield = 0;
    enter(f, 'idle'); const side = f.team === 0 ? -1 : 1;
    f.x = m.width / 2 + side * 36; f.z = m.depth / 2; f.y = f.vx = f.vy = f.vz = 0; f.face = side === -1 ? 1 : -1;
    f.hold = f.stagger = f.juggle = f.wall = f.freeze = f.invuln = f.slow = f.guard = f.cash = f.combo = f.giftT = f.ache = f.bubble = f.jolt = 0; f.shadow = null;
  }
}
const CALM: Fighter['state'][] = ['idle', 'walk', 'run', 'skid'];
const RELOAD = 240;       // eight seconds without attacking, jumping, blocking or being hit
const STARS = { cost: 12, most: 3 }; // Cod1eh's stars: the third in a row knocks down, and nobody who falls is hit by one
const BULLETS = 2;        // as many as can hit one fighter before he is back on his feet
const REELING: Fighter['state'][] = ['hurt', 'fall', 'wall', 'lie', 'held', 'dizzy'];
function drill(m: Match, p: Practice) {
  for (const f of m.fighters) {
    if (f.summon) continue;
    const c = CHARACTERS[f.char], reeling = REELING.includes(f.state);
    if (!reeling) { f.hp = f.redHp = c.hp; if (f.id === p.dummy) p.over = true; }
    if (p.energy) f.mp = c.mp;
  }
}
function score(m: Match, o: Fighter, dmg: number, hit: number) {
  const p = m.practice; if (!p || o.id !== p.dummy) return;
  if (p.over) { p.over = false; p.total = p.hits = 0; }
  if (hit) p.last = dmg;
  p.total += dmg; p.hits += hit; p.best = Math.max(p.best, p.total);
}
function dummyButtons(m: Match, f: Fighter, does: Practice['does']): number {
  if (does === 'fight') return think(m, f);
  const foe = m.fighters.find(o => o.team !== f.team && !o.summon);
  if (foe && ['idle', 'walk', 'defend'].includes(f.state)) f.face = foe.x >= f.x ? 1 : -1;
  return does === 'block' ? Btn.defend : does === 'jump' && f.state === 'idle' && f.t > 8 ? Btn.jump : 0;
}

export const cloneMatch = (m: Match): Match => structuredClone(m);

// xorshift32: the same sequence on every machine
export function random(m: Match): number {
  let r = m.rng;
  r ^= r << 13; r ^= r >>> 17; r ^= r << 5;
  m.rng = r >>> 0;
  return m.rng / 4294967296;
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

function emit(m: Match, kind: GameEvent['kind'], f: { x: number; y: number; z: number; face: number; id: number }, dx = 0, dy = 40, power = 1) {
  m.events.push({ kind, x: f.x + dx * f.face, y: f.y + dy, z: f.z, face: f.face, power, who: f.id });
}

function enter(f: Fighter, state: Fighter['state'], move = '') {
  f.state = state; f.t = 0; f.move = move; f.hits = {}; f.landed = false;
}

const moveOf = (f: Fighter): Move | null => (f.state === 'move' ? CHARACTERS[f.char].moves[f.move] : null);

/** Advances the match one tick. inputs: buttons held per fighter id (CPU fighters decide for themselves). */
export function step(m: Match, inputs: Record<number, number>): void {
  m.tick++;
  m.events = [];
  const held: Record<number, number> = {};
  for (const f of m.fighters) held[f.id] = m.practice?.dummy === f.id ? dummyButtons(m, f, m.practice.does) : f.cpu ? think(m, f) : (inputs[f.id] ?? 0);
  for (const f of m.fighters) control(m, f, held[f.id]);
  for (const f of m.fighters) physics(m, f);
  grips(m);
  for (const f of m.fighters) if (f.shadow) {
    if (++f.shadow.t > SHADOW_TICKS || f.hp <= 0) { f.shadow = null; continue; }
    if (f.shadow.t === 4 && f.mp >= DAGGERS) { // a new shadow throws two void daggers
      f.mp -= DAGGERS; const s = f.shadow;
      for (const [x, y] of [[44, 14], [26, 0]]) m.shots.push({ id: m.nextId++, kind: 'dagger', owner: f.id, team: f.team, x: s.x + s.face * x, y, z: s.z, vx: s.face * SHOTS.dagger.vx, vy: 0, vz: 0, off: 0, by: 'shadow', face: s.face, t: 0, hits: {}, power: 1, dead: false, done: false });
      m.events.push({ kind: 'throw', x: s.x, y: 50, z: s.z, face: s.face, power: 1, who: f.id });
    }
  }
  for (const s of m.shots) fly(m, s);
  earth(m);
  for (const f of m.fighters) attack(m, f);
  for (const s of m.shots) shotHits(m, s);
  clash(m);
  for (const s of m.shots) if (s.dead && s.kind === 'case') spill(m, s.x, 40, s.z, SHOTS.case.cash!, s.owner);
  cash(m);
  m.shots = m.shots.filter(s => !s.dead);
  separate(m);
  for (const f of m.fighters) if (f.summon && (--f.summon === 0 || f.hp <= 0 || m.winner !== -1)) { f.summon = -1; emit(m, 'swap', f, 0, 40); }
  if (m.fighters.some(f => f.summon < 0)) m.fighters = m.fighters.filter(f => f.summon >= 0);
  if (m.practice) drill(m, m.practice);
  if (m.stage) for (const f of m.fighters) if (f.rage === 1 && f.hp > 0 && f.y <= 0 && ['idle', 'walk', 'run', 'defend', 'getup'].includes(f.state)) {
    f.rage = 2; f.mp = CHARACTERS[f.char].mp; f.invuln = Math.max(f.invuln, 24); emit(m, 'rage', f, 0, 50, 2);
    m.shots.push({ id: m.nextId++, kind: 'roar', owner: f.id, team: f.team, x: f.x, y: 0, z: f.z, vx: 0, vy: 0, vz: 0, off: 0, by: 'rage', face: f.face, t: 0, hits: {}, power: 0.6, dead: false, done: false });
  }
  if (m.stage) stageStep(m, (char, x, z, face) => { const f = fighter(m, { char, team: 1, cpu: true }, x, z, face); m.fighters.push(f); return f; }, () => random(m), (kind, x, z, who) => m.events.push({ kind, x, y: 50, z, face: 1, power: 1, who }));
  else if (m.winner === -1) {
    const alive = [...new Set(m.fighters.filter(f => f.hp > 0 && !f.summon).map(f => f.team))];
    if (alive.length <= 1) { m.winner = alive.length ? alive[0] : -2; m.overAt = m.tick; }
  }
}

/** Money falls out of the briefcase, or out of somebody's pockets. */
function spill(m: Match, x: number, y: number, z: number, n: number, who: number) {
  for (let i = 0; i < n; i++) m.money.push({ id: m.nextId++, x: clamp(x, EDGE, m.width - EDGE), y: Math.max(y, 1), z, vx: (random(m) - 0.5) * 9, vy: 5 + random(m) * 4, vz: (random(m) - 0.5) * 4, t: 0 });
  if (m.money.length > MONEY.most) m.money.splice(0, m.money.length - MONEY.most);
  m.events.push({ kind: 'spill', x, y, z, face: 1, power: 1, who });
}
function cash(m: Match) {
  if (!m.money.length) return;
  const took = (b: Money) => {
    b.t++; if (b.y > 0) { b.y += b.vy; b.vy -= 0.9; b.x = clamp(b.x + b.vx, EDGE, (m.stage?.gate ?? m.width) - EDGE); b.z = clamp(b.z + b.vz, 4, m.depth - 4); if (b.y <= 0) b.y = 0; }
    if (b.t < 10 || b.y > 30) return b.t >= MONEY.life;
    const f = m.fighters.find(o => CHARACTERS[o.char].cash && !o.summon && o.hp > 0 && o.y < 24 && !REELING.includes(o.state) && o.state !== 'getup' && Math.abs(o.x - b.x) < 30 && Math.abs(o.z - b.z) < 17); if (!f) return b.t >= MONEY.life;
    f.cash = Math.min(CHARACTERS[f.char].cash!, f.cash + 1); f.cashT = MONEY.lasts; emit(m, 'cash', f, 0, 50); return true;
  };
  m.money = m.money.filter(b => !took(b));
}

/** Not more than three balls lie about at once: the oldest one goes. */
function loosen(m: Match, s: Shot) { const all = m.shots.filter(q => q.kind === 'loose' && q.owner === s.owner && !q.dead); if (all.length > 2) all[0].dead = true; }
/** Shots in flight: arcs, steering, and the ones that stay with their owner. */
function fly(m: Match, s: Shot) {
  const k = SHOTS[s.kind];
  if (s.kind === 'loose' && s.aim) { // called back to his foot
    const o = m.fighters.find(f => f.id === s.aim); if (o && moveOf(o)?.ball) { const g = o.x + o.face * 40 - s.x; s.x += Math.abs(g) < 12 ? g : Math.sign(g) * Math.max(12, Math.abs(g) * 0.32); s.z += (o.z - s.z) * 0.35; s.y += (6 - s.y) * 0.3; s.face = g > 0 ? 1 : -1; s.vx = s.vz = s.vy = 0; return; }
    s.aim = undefined;
  }
  // in somebody's time bubble it crawls, and grows old as slowly
  s.drag = k.vx && !k.follow && !k.heal && m.fighters.some(b => b.team !== s.team && inBubble(b, s.x, s.z)) ? KAOS.shots : undefined; const pace = s.drag ?? 1;
  if (!s.drag || m.tick % 5 < 2) s.t++;
  if (k.totem && s.t >= k.totem.from && (s.t - k.totem.from) % k.totem.every === 0 && s.t < k.life - 8) {
    const q = k.totem; let x = s.x + s.face * (q.x ?? 0), z = s.z, best = q.seek ?? 0, foe = !q.seek;
    if (q.seek) for (const o of m.fighters) { const d = Math.abs(o.x - s.x) + Math.abs(o.z - s.z); if (o.team !== s.team && canBeHit(o) && d < best) { best = d; x = o.x; z = o.z; foe = true; } }
    if (foe) { m.shots.push({ id: m.nextId++, kind: q.kind, owner: s.owner, team: s.team, x, y: 0, z, vx: s.face * SHOTS[q.kind].vx, vy: 0, vz: 0, off: 0, by: s.by, face: s.face, t: 0, hits: {}, power: s.power, dead: false, done: false }); m.events.push({ kind: q.kind === 'kzap' ? 'bolt' : 'whirl', x, y: 40, z, face: s.face, power: 0.4, who: s.owner }); }
  }
  if (k.sheds && s.t >= k.sheds.from && (s.t - k.sheds.from) % k.sheds.every === 0 && s.t < k.life - 8) { // small ones, one after the other to all sides
    const q = SHOTS[k.sheds.kind], a = ((s.t - k.sheds.from) / k.sheds.every) * 2.4; for (const side of [1, -1] as const) m.shots.push({ id: m.nextId++, kind: k.sheds.kind, owner: s.owner, team: s.team, x: s.x, y: 0, z: s.z, vx: side * q.vx * (0.55 + 0.45 * Math.abs(Math.cos(a))), vy: 0, vz: side * 3 * Math.sin(a), off: 0, by: s.by, face: side, t: 0, hits: {}, power: s.power, dead: false, done: false });
  }
  if (s.t === k.stop) s.vx = 0;
  if (k.follow) {
    const o = m.fighters.find(f => f.id === s.owner);
    if (!o || o.state !== 'move' || o.move !== s.by || o.hp <= 0) { s.dead = true; return; }
    s.x = o.x + o.face * s.off; s.z = o.z; s.y = o.y;
  }
  if (k.homing) {
    let goal: Fighter | null = null, best = 1e9;
    for (const o of m.fighters) {
      if (o.hp <= 0 || (k.heal ? o.team !== s.team || o.summon : o.team === s.team || !canBeHit(o))) continue;
      const d = k.heal ? (o.hp / CHARACTERS[o.char].hp) * 1000 + Math.abs(o.x - s.x) * 0.01 : Math.abs(o.x - s.x) + Math.abs(o.z - s.z) * 2;
      if (o.id === s.aim) { goal = o; break; }
      if (d < best) { best = d; goal = o; }
    }
    if (goal && s.t > 6) {
      const dx = goal.x - s.x, dz = goal.z - s.z;
      s.vx = clamp(s.vx + Math.sign(dx) * k.homing * 0.45, -k.vx, k.vx); s.vz = clamp(dz * 0.2, -k.homing * 1.6, k.homing * 1.6);
      s.y += ((goal.y > 0 ? goal.y * 0.7 : 0) - s.y) * 0.12;
      if (Math.abs(s.vx) > 1) s.face = s.vx > 0 ? 1 : -1;
    }
  }
  if (k.bends) { if (!s.hops) s.hops = s.vz < 0 ? -1 : 1; s.vz -= s.hops * k.bends * pace; }
  s.x += s.vx * pace; s.z = clamp(s.z + s.vz * pace, 0, m.depth);
  if (k.rolls) { const end = m.stage?.gate ?? m.width; if (s.x < 14 || s.x > end - 14) { s.x = clamp(s.x, 14, end - 14); s.vx *= -0.7; } }
  if (k.rolls && s.y <= 0 && s.t > 1) { s.y = 0; s.vx *= 0.95; s.vz = 0; }
  else if (k.g) {
    s.y += s.vy * pace; s.vy -= k.g * pace;
    if (s.y <= 0 && (s.hops ?? 0) < (k.bounces ?? 0)) { s.hops = (s.hops ?? 0) + 1; s.y = 0.1; s.vy = Math.min(10, Math.abs(s.vy) * 0.8); m.events.push({ kind: 'step', x: s.x, y: 0, z: s.z, face: 1, power: 0.8, who: s.owner }); } else if (s.y <= 0 && k.rolls) s.y = 0; else if (s.y <= 0) { s.y = 0; s.dead = !k.rests; if (k.rests) s.t = k.life; m.events.push({ kind: s.kind === 'safe' ? 'slam' : 'step', x: s.x, y: 0, z: s.z, face: 1, power: 1, who: s.owner }); }
  }
  if (k.creeps) {
    let goal: Fighter | null = null, best = 1e9;
    for (const o of m.fighters) { const d = Math.abs(o.x - s.x) + Math.abs(o.z - s.z) * 2; if (o.team !== s.team && o.hp > 0 && d < best) { best = d; goal = o; } }
    const dx = goal ? goal.x - s.x : 0; s.vx = goal ? clamp(dx * 0.12, -k.vx, k.vx) : 0; s.vz = goal ? clamp((goal.z - s.z) * 0.12, -k.vx * 0.6, k.vx * 0.6) : 0;
    if (Math.abs(dx) > 14) s.face = dx > 0 ? 1 : -1;
  }
  if (k.ends) {
    const under = !k.creeps && s.t > 2 && m.fighters.some(o => o.team !== s.team && o.hp > 0 && o.state !== 'lie' && o.y < 50 && Math.abs(o.z - s.z) < k.z && Math.abs(o.x - s.x) < 14);
    if (under || s.t >= k.life) {
      s.dead = true; m.shots.push({ id: m.nextId++, kind: k.ends, owner: s.owner, team: s.team, x: clamp(s.x, 0, m.width), y: 0, z: s.z, vx: 0, vy: 0, vz: 0, off: k.creeps ? 0 : s.t * k.vx, by: s.by, face: s.face, t: 0, hits: {}, power: s.power, dead: false, done: false });
      m.events.push({ kind: k.creeps ? 'boom' : 'vine', x: s.x, y: 30, z: s.z, face: s.face, power: 1, who: s.owner }); return;
    }
  }
  if (k.rests && s.t >= k.life && s.x > 0 && s.x < m.width) { loosen(m, s); s.kind = k.rests; s.y += k.g ? 0 : k.box[2] + 8; s.t = 0; s.hops = 1; s.vx *= 0.35; s.vy = k.g ? 5 : 3; s.vz = 0; s.power = Math.min(1, s.power); s.hits = {}; return; }
  if (s.t >= k.life || s.x < -340 || s.x > m.width + 340) s.dead = true;
}

/** Moves whoever is in somebody's grip, and lets go when the grip is broken. */
function grips(m: Match) {
  for (const f of m.fighters) {
    if (!f.hold) continue;
    const o = m.fighters.find(p => p.id === f.hold), v = moveOf(f);
    if (!o || o.state !== 'held' || !v || (!v.carry && !v.reel)) { f.hold = 0; continue; }
    if (v.carry === 'swing') { const a = f.t * 0.62; o.x = clamp(f.x + f.face * Math.cos(a) * 66, EDGE, wallAt(m, f, EDGE)); o.z = clamp(f.z + Math.sin(a) * 15, 0, m.depth); o.y = 16; o.face = Math.cos(a) * f.face > 0 ? -1 : 1; }
    if (v.carry === 'drop') { o.x = f.x + f.face * 14; o.z = Math.max(0, f.z - 1); o.y = f.y + 4; o.face = f.face === 1 ? -1 : 1; }
    if (v.carry === 'hug') { o.x = clamp(f.x + f.face * 27, EDGE, wallAt(m, f, EDGE)); o.z = Math.max(0, f.z - 1); o.y = f.y + 13; o.face = f.face === 1 ? -1 : 1; }
    if (v.carry === 'hip') { const k = clamp((f.t - 5) / 12, 0, 1); o.x = clamp(f.x + f.face * (30 - 34 * Math.sin(Math.PI * k) + 12 * k), EDGE, wallAt(m, f, EDGE)); o.z = Math.max(0, f.z - 1); o.y = 4 + 52 * Math.sin(Math.PI * k); o.face = f.face === 1 ? -1 : 1; }
    if (v.carry === 'over') { const k = clamp((f.t - 6) / 12, 0, 1), a = Math.PI * k; o.x = clamp(f.x + f.face * (4 + 32 * Math.cos(a)), EDGE, wallAt(m, f, EDGE)); o.z = Math.max(0, f.z - 1); o.y = 6 + 74 * Math.sin(a); o.face = f.face === 1 ? -1 : 1; }
    if (v.carry === 'leg') { const a = Math.PI * (0.75 - 0.85 * clamp((f.t - 2) / 10, 0, 1)); o.x = clamp(f.x + f.face * 46 * Math.cos(a), EDGE, wallAt(m, f, EDGE)); o.z = Math.max(0, f.z - 1); o.y = Math.max(0, f.y + 24 + 56 * Math.sin(a)); o.face = f.face === 1 ? -1 : 1; }
    if (v.reel) {
      const gap = Math.abs(o.x - f.x); o.x += (f.x > o.x ? 1 : -1) * Math.min(v.reel, Math.max(0, gap - 46)); o.y = Math.max(0, o.y - 6); o.z += clamp(f.z - o.z, -2, 2);
      if (gap <= 47) { f.hold = 0; const fresh = o.combo <= 30; enter(o, fresh ? 'dizzy' : 'hurt'); if (!fresh) o.t = 4; o.iced = o.jolt = 0; enter(f, 'idle'); } // dizzy only when the rope came first
    }
    if (v.carry === 'lift') { const k = clamp(f.t / 13, 0, 1); o.x = clamp(f.x + f.face * (34 - 26 * k), EDGE, wallAt(m, f, EDGE)); o.z = Math.max(0, f.z - 1); o.y = 4 + 78 * k * k; o.face = f.face === 1 ? -1 : 1; }
    if (v.carry === 'mount' || v.carry === 'pin') {
      o.x = clamp(f.x + f.face * (v.carry === 'pin' ? 38 * sizeOf(f) : 34), EDGE, wallAt(m, f, EDGE)); o.z = Math.max(0, f.z - 1); o.y = 0; o.face = f.face === 1 ? -1 : 1;
      if (v.pounds?.at.includes(f.t) && !f.hits[-f.t]) {
        f.hits[-f.t] = 1;
        const dmg = wear(o, v.pounds.dmg * might(f) * CHARACTERS[o.char].armor * soft(m, o), f); o.hp = Math.max(1, o.hp - dmg); o.redHp = Math.max(o.hp, o.redHp - Math.round(dmg / 3)); score(m, o, dmg, 1); f.freeze = 3;
        m.events.push({ kind: 'hit', x: o.x, y: 16, z: o.z, face: f.face, power: dmg / 20, who: o.id, with: `${f.char}:${f.move}` });
      }
    }
    if (v.release && f.t >= v.release.at) { if (v.carry !== 'swing') o.juggle += 2; if (v.cash) spill(m, o.x, 24, o.z, v.cash, f.id); letGo(m, f, o, Math.round(v.release.dmg * might(f)), v.release.vx, v.release.vy, v.release.back); }
  }
  for (const o of m.fighters) if (o.state === 'held' && !m.fighters.some(f => f.hold === o.id)) { enter(o, 'fall'); o.vy = 3; o.y = Math.max(o.y, 0.1); }
}
function letGo(m: Match, f: Fighter, o: Fighter, dmg: number, vx: number, vy: number, back = false) {
  const way = back ? -f.face : f.face; f.hold = 0; o.y = Math.max(o.y, 0.1); o.x = clamp(f.x + way * 40, EDGE, wallAt(m, f, EDGE)); o.z = clamp(o.z, 0, m.depth);
  strike(m, o, f.x, way, { from: 0, to: 0, box: [0, 0, 0, 0], dmg, stagger: 90, push: vx, lift: vy, stop: 6, unblockable: true }, null, 'throw', f);
  f.freeze = 6;
}

/** Pillars grow old, stop what flies at them, and take their enemies along when they are smashed. */
export const PILLAR = { hp: 20, half: 24, deep: 13, top: 62, fall: 112, life: 300, most: 2 };
const stone = [-PILLAR.half, PILLAR.half, 0, 96] as const;
function earth(m: Match) {
  for (const p of m.pillars) {
    p.t++;
    if (p.hp > 0) for (const s of m.shots) {
      const k = SHOTS[s.kind], dmg = k.dmg * s.power;
      if (s.team === p.team || s.dead || !dmg || k.ends || k.heal || s.t < (k.from ?? 0) || (s.hits[-p.id] ?? -1) > m.tick) continue;
      const reach = k.grow ? Math.min(1, s.t / k.grow) : 1;
      if (Math.abs(s.z - p.z) > k.z + 6 || !overlap(s.x, s.y, s.face, [k.box[0], k.box[0] + (k.box[1] - k.box[0]) * reach, k.box[2], k.box[3]], p.x, 0, stone)) continue;
      s.hits[-p.id] = m.tick + k.every; if (k.vx && !k.follow && s.kind !== 'guard') s.dead = true;
      chip(m, p, dmg); if (p.hp <= 0) break;
    }
    if (p.hp <= 0) {
      m.events.push({ kind: 'crumble', x: p.x, y: 40, z: p.z, face: p.face, power: 1, who: p.owner });
      m.shots.push({ id: m.nextId++, kind: 'rubble', owner: p.owner, team: p.team, x: p.x, y: 0, z: p.z, vx: 0, vy: 0, vz: 0, off: 0, by: 'pillar', face: p.face, t: 0, hits: {}, power: 1, dead: false, done: false });
    } else if (p.t >= PILLAR.life) m.events.push({ kind: 'crumble', x: p.x, y: 40, z: p.z, face: p.face, power: 0.4, who: p.owner }); // old age harms nobody
  }
  if (m.pillars.some(p => p.hp <= 0 || p.t >= PILLAR.life)) m.pillars = m.pillars.filter(p => p.hp > 0 && p.t < PILLAR.life);
}
function chip(m: Match, p: Pillar, dmg: number) { p.hp -= dmg; m.events.push({ kind: 'rock', x: p.x, y: 44, z: p.z, face: p.face, power: 1, who: p.owner }); }
function raise(m: Match, f: Fighter, x: number) {
  const own = m.pillars.filter(p => p.owner === f.id), at = clamp(f.x + f.face * x, EDGE, wallAt(m, f, EDGE));
  for (const p of m.pillars) if ((own.length >= PILLAR.most && p === own[0]) || (Math.abs(p.x - at) < 50 && Math.abs(p.z - f.z) < 20)) p.t = PILLAR.life - 1; // makes room
  m.pillars.push({ id: m.nextId++, owner: f.id, team: f.team, x: at, z: f.z, face: f.face, hp: PILLAR.hp, t: 0 });
  m.shots.push({ id: m.nextId++, kind: 'spire', owner: f.id, team: f.team, x: at, y: 0, z: f.z, vx: 0, vy: 0, vz: 0, off: 0, by: f.move, face: f.face, t: 0, hits: {}, power: 1, dead: false, done: false });
  m.events.push({ kind: 'rise', x: at, y: 0, z: f.z, face: f.face, power: 1, who: f.id });
}
/** The pillar he would walk or fly into on his way from f.x to x. */
const blockedBy = (m: Match, f: Fighter, x: number, z = f.z) => m.pillars.find(p => p.hp > 0 && p.t > 2 && f.y < (f.state === 'fall' ? PILLAR.fall : PILLAR.top) && Math.abs(p.z - z) < PILLAR.deep
  && Math.max(f.x, x) > p.x - PILLAR.half - 12 && Math.min(f.x, x) < p.x + PILLAR.half + 12);

/** The earth shield swallows what comes at him from the front. */
function absorbs(m: Match, s: Shot, o: Fighter): boolean {
  const k = SHOTS[s.kind]; if (!o.shield || REELING.includes(o.state) || (!k.vx && !k.follow) || k.g || k.creeps || s.kind === 'guard' || Math.abs(o.z - s.z) > k.z + 4) return false;
  const from = k.follow ? m.fighters.find(f => f.id === s.owner)?.x ?? s.x : s.x - s.vx * 2; if ((from - o.x) * o.face < 0) return false;
  const reach = k.grow ? Math.min(1, s.t / k.grow) : 1; if (!overlap(s.x, s.y, s.face, [k.box[0] - Math.abs(s.vx), k.box[0] + (k.box[1] - k.box[0]) * reach, k.box[2], k.box[3]], o.x, o.y, o.face > 0 ? [-10, 46, 0, 96] : [-46, 10, 0, 96])) return false;
  s.hits[o.id] = m.tick + k.every; if (!k.follow || k.hook) s.dead = true; o.shieldLeft -= k.every < 9 ? 0.34 : 1; o.mp = Math.min(CHARACTERS[o.char].mp, o.mp + (k.every < 9 ? 3 : 10));
  emit(m, 'absorb', o, 34, 48); if (o.shieldLeft <= 0.05) { o.shield = 0; emit(m, 'crumble', o, 34, 40, 0.6); }
  return true;
}

function control(m: Match, f: Fighter, held: number) {
  const pressed = held & ~f.buttons;
  f.buttons = held;
  for (const b of Object.values(Btn)) if (pressed & b) f.taps.push(b * 1000000 + (m.tick % 1000000));
  if (f.taps.length > 6) f.taps.splice(0, f.taps.length - 6);
  if (pressed & Btn.attack) f.buffer = m.tick + EARLY.attack;
  if (pressed & Btn.jump) f.jumpBuf = m.tick + EARLY.jump;
  if (pressed & Btn.defend) f.defBuf = m.tick + EARLY.defend;
  const now = specialInput(m, f, pressed);
  if (now) { f.want = now; f.wantUntil = m.tick + EARLY.special; if (pressed & Btn.attack) f.buffer = 0; if (pressed & Btn.jump) f.jumpBuf = 0; f.defBuf = 0; }
  // in an enemy's time bubble two ticks of five are lost; whoever is reeling is left alone, so that no combo gets easier
  if (!f.freeze && (m.tick + f.id) % 5 < 2 && !REELING.includes(f.state) && f.state !== 'getup' && f.state !== 'dead' && m.fighters.some(b => b.team !== f.team && inBubble(b, f.x, f.z))) f.freeze = 1;
  if (f.freeze > 0) { if (f.buffer >= m.tick) f.buffer++; if (f.jumpBuf >= m.tick) f.jumpBuf++; if (f.defBuf >= m.tick) f.defBuf++; if (f.wantUntil >= m.tick) f.wantUntil++; return; }

  const c = CHARACTERS[f.char];
  f.t++;
  if (f.invuln > 0) f.invuln--;
  if (f.slow > 0) f.slow--;
  if (f.giftT > 0) f.giftT--;
  if (f.bubble > 0 && (--f.bubble === 0 || f.hp <= 0)) { f.bubble = 0; emit(m, 'bubble', f, 0, 40, 0.5); }
  if (f.ache > 0 && m.tick % KAOS.ache === 0) {
    if (f.hp <= 1) f.ache = 0;
    else { const d = Math.min(f.ache, f.acheBy, f.hp - 1); f.ache -= d; if (f.ache < 1) f.ache = 0; f.hp -= Math.round(d); f.redHp = Math.max(f.hp, f.redHp - Math.round(d / 2)); emit(m, 'burn', f, 0, 44, 1 + f.acheIs); if (m.practice?.dummy === f.id) { m.practice.total += Math.round(d); m.practice.best = Math.max(m.practice.best, m.practice.total); } }
  }
  if (f.cash && --f.cashT <= 0) { f.cash--; f.cashT = MONEY.runsOut; }
  if (f.shield > 0 && (--f.shield === 0 || f.hp <= 0)) { f.shield = 0; emit(m, 'crumble', f, 34, 40, 0.4); }
  if (c.magazine && f.ammo < c.magazine) {
    if (!CALM.includes(f.state)) f.reload = 0;
    else if (++f.reload >= RELOAD) { f.ammo = c.magazine; f.reload = 0; emit(m, 'click', f, 20, 50); }
  }
  if (f.shot && m.tick > f.shotUntil && !REELING.includes(f.state)) f.shot = 0;
  if (f.gritT > 0 && --f.gritT === 0) f.grit = 0;
  if (f.combo && !REELING.includes(f.state)) { f.combo = 0; f.rep = {}; }
  if (f.guard > 0 && m.tick % 3 === 0) f.guard--;
  if (f.stagger > 0 && f.state !== 'hurt') f.stagger = Math.max(0, f.stagger - 1);
  if (f.hp > 0) {
    if (m.tick % 12 === 0 && f.hp < f.redHp) f.hp = Math.min(f.redHp, f.hp + 1);
    if (m.tick % 3 === 0) f.mp = Math.min(c.mp, f.mp + (m.stage && c.boss ? f.rage > 1 ? 4 : 2 : f.hp < c.hp / 3 ? 2 : 1));
  }

  const dx = (held & Btn.right ? 1 : 0) - (held & Btn.left ? 1 : 0);
  const dz = (held & Btn.down ? 1 : 0) - (held & Btn.up ? 1 : 0);
  const special = f.wantUntil >= m.tick ? f.want : '';

  switch (f.state) {
    case 'idle': case 'walk': return neutral(m, f, held, special, pressed);
    case 'run': {
      if (startSpecial(m, f, special)) return;
      f.vx = f.face * c.run * sizeOf(f) * (f.slow > 0 ? 0.45 : 1); f.vz = dz * c.runZ;
      if (f.t % 7 === 0) emit(m, 'step', f, -6, 0);
      if (f.jumpBuf >= m.tick) { f.jumpBuf = 0; f.vy = c.dashV; f.vx = f.face * c.dashVx; f.vz = dz * c.jumpVz; f.y = 0.1; enter(f, 'dash'); emit(m, 'jump', f, 0, 0); return; }
      if (f.buffer >= m.tick) { if (c.moves.again && ballOf(m, f, true)) startMove(m, f, 'again'); else startMove(m, f, 'runSlash'); return; }
      if (f.defBuf >= m.tick && CHARACTERS[f.char].grunt) { f.defBuf = 0; enter(f, 'defend'); return; } // only heroes roll
      if (f.defBuf >= m.tick) { f.defBuf = 0; enter(f, 'roll'); f.invuln = 12; if (f.char === 'kries') { leaveShadow(f); emit(m, 'swap', f, 0, 40); } return; }
      if (dx === -f.face) { enter(f, 'skid'); emit(m, 'step', f, 12, 0, 2); }
      return;
    }
    case 'skid':
      f.vx *= 0.78; f.vz = 0;
      if (f.t >= 2 && eager(m, f, special)) return neutral(m, f, held, special, pressed);
      if (f.t >= 8) enter(f, 'idle');
      return;
    case 'squat':
      f.vx *= 0.5; f.vz *= 0.5;
      if (f.t >= 3) {
        f.vy = c.jumpV; f.vx = dx * c.jumpVx; f.vz = dz * c.jumpVz; f.y = 0.1;
        if (dx) f.face = dx as 1 | -1;
        enter(f, 'air'); emit(m, 'jump', f, 0, 0);
      }
      return;
    case 'air': case 'dash':
      if (f.buffer >= m.tick) { startMove(m, f, f.state === 'dash' ? 'dashSlash' : 'airSlash'); return; }
      if (f.state === 'air' && dx) f.face = dx as 1 | -1;
      return;
    case 'land':
      f.vx *= 0.6; f.vz = 0;
      if (f.t >= 2 && eager(m, f, special)) return neutral(m, f, held, special, pressed);
      if (f.t >= 5) enter(f, 'idle');
      return;
    case 'roll':
      if (startSpecial(m, f, special)) return; // defend, forward, attack from a run begins with a roll
      f.vx = f.face * (c.step ?? 9) * (f.t < 12 ? 1 : 0.4); f.vz = dz * 1.5;
      if (f.t >= 16) enter(f, 'idle');
      return;
    case 'defend':
      f.vx *= 0.7; f.vz = 0; f.jumpBuf = f.defBuf = 0;
      if (startSpecial(m, f, special)) return;
      if (dx) f.face = dx as 1 | -1;
      if (!(held & Btn.defend) && f.t > 8) enter(f, 'idle');
      return;
    case 'hurt':
      f.vx *= 0.82; f.vz *= 0.8;
      if (f.t >= 12) { enter(f, 'idle'); }
      return;
    case 'held': f.vx = f.vy = f.vz = 0; return;
    case 'dizzy': f.vx = f.vz = 0; if (f.t >= (f.iced || 34)) { if (f.jolt) { f.jolt = 0; f.invuln = 10; } else if (f.iced) { emit(m, 'thaw', f, 0, 40); f.invuln = 14; } enter(f, 'idle'); } return;
    case 'wall':          // stuck against the wall for a moment, open to a follow-up, then back into the fight
      f.vx = f.vz = 0;
      if (f.t >= WALL.ticks) { enter(f, 'fall'); f.vx = f.face * WALL.vx; f.vy = WALL.vy; }
      return;
    case 'lie':
      f.wall = f.juggle = f.shot = 0;
      f.vx *= 0.7; f.vz = 0;
      if (f.t >= (plain(f) ? 15 : LYING_TICKS)) { if (f.hp <= 0) enter(f, 'dead'); else { enter(f, 'getup'); f.invuln = plain(f) ? 13 : 32; f.stagger = 0; } }
      return;
    case 'getup':
      f.vx = f.vz = 0;
      f.picked = 0; if (f.t >= (plain(f) ? 13 : 18)) enter(f, 'idle');
      return;
    case 'dead': f.vx = f.vz = 0; return;
    case 'move': return runMove(m, f, held, special, pressed);
  }
}

/** Something waits to be done. */
const eager = (m: Match, f: Fighter, special: string) => !!special || f.buffer >= m.tick || f.jumpBuf >= m.tick || f.defBuf >= m.tick;
/** Free to do anything. */
function neutral(m: Match, f: Fighter, held: number, special: string, pressed: number) {
  const c = CHARACTERS[f.char], dx = (held & Btn.right ? 1 : 0) - (held & Btn.left ? 1 : 0), dz = (held & Btn.down ? 1 : 0) - (held & Btn.up ? 1 : 0);
  if (startSpecial(m, f, special)) return;
  if (f.jumpBuf >= m.tick) { f.jumpBuf = 0; enter(f, 'squat'); return; }
  if (f.buffer >= m.tick) { if (dx) f.face = dx as 1 | -1; startAttack(m, f); return; }
  if (f.defBuf >= m.tick || held & Btn.defend) { f.defBuf = 0; enter(f, 'defend'); f.vx = f.vz = 0; return; }
  if (dx && doubleTap(m, f, dx > 0 ? Btn.right : Btn.left, pressed)) { f.face = dx as 1 | -1; enter(f, 'run'); return; }
  const pace = (f.slow > 0 ? 0.45 : 1) * sizeOf(f); f.vx = dx * c.walk * pace; f.vz = dz * c.walkZ * pace;
  if (dx) f.face = dx as 1 | -1;
  const want = dx || dz ? 'walk' : 'idle';
  if (f.state !== want) enter(f, want);
}

function doubleTap(m: Match, f: Fighter, b: number, pressed: number): boolean {
  if (!(pressed & b)) return false;
  const n = f.taps.length;
  if (n < 2) return false;
  const prev = f.taps[n - 2];
  return Math.floor(prev / 1000000) === b && (m.tick % 1000000) - (prev % 1000000) <= 9;
}

/** Defend, direction, then attack or jump, pressed one after the other: "DFA", "DUA", ... */
function specialInput(m: Match, f: Fighter, pressed: number): string {
  if (!(pressed & (Btn.attack | Btn.jump))) return '';
  const n = f.taps.length, key = (i: number) => Math.floor(f.taps[i] / 1000000);
  let from = n - 2; while (from >= 0 && key(from) !== Btn.defend) from--;
  if (from < 0 || from === n - 2 || (m.tick % 1000000) - (f.taps[from] % 1000000) > 26) return '';
  // of the directions pressed in between the last one counts, so a thumb that rolls over a corner does no harm
  let way = 0, jump = false; for (let i = from + 1; i < n - 1; i++) { const k = key(i); if (k === Btn.jump) jump = true; else if (k !== Btn.attack) way = k; }
  if (jump && way) return '';
  const end = key(n - 1) === Btn.attack ? 'A' : 'J', code = jump ? 'DJ' + end : way === Btn.right ? 'DF' + end + '+' : way === Btn.left ? 'DF' + end + '-' : way === Btn.up ? 'DU' + end : way === Btn.down ? 'DD' + end : '';
  return CHARACTERS[f.char].specials[code.slice(0, 3)] ? code : '';
}

function startSpecial(m: Match, f: Fighter, input: string): boolean {
  if (!input) return false;
  let name = CHARACTERS[f.char].specials[input.slice(0, 3)];
  if (!name) return false;
  if (name === 'recall' && !ballOf(m, f, false)) name = 'kick'; // no ball about: a new one
  const v = CHARACTERS[f.char].moves[name], cost = v.mp ?? 0;
  if (f.mp < cost || (v.swap && !f.shadow) || (v.needs && f.hp > CHARACTERS[f.char].hp * v.needs && !m.practice)) { emit(m, 'nomp', f, 0, 90); f.wantUntil = 0; if (input[2] === 'A') f.buffer = m.tick; else f.jumpBuf = m.tick; return false; }
  if (input[3]) f.face = input[3] === '+' ? 1 : -1;
  f.mp -= cost;
  startMove(m, f, name);
  emit(m, 'cast', f, 10, 44);
  return true;
}

/** Somebody stands within reach of the fists. */
const foeNear = (m: Match, f: Fighter) => m.fighters.some(o => o.team !== f.team && o.hp > 0 && o.state !== 'lie' && Math.abs(o.z - f.z) < 20 && (o.x - f.x) * f.face > -10 && (o.x - f.x) * f.face < CHARACTERS[f.char].far!.gap);
/** The titan's ball while it is still about: the nearest one, or only one at his feet. */
export const ballOf = (m: Match, f: Fighter, near: boolean): Shot | null => { let best = near ? 62 : 1e9, ball: Shot | null = null; for (const s of m.shots) { const d = Math.abs(s.x - f.x); if (s.kind === 'loose' && s.owner === f.id && !s.dead && d < best && (!near || (Math.abs(s.z - f.z) < 28 && s.y < 90))) { best = d; ball = s; } } return ball; };
const nearest = (m: Match, f: Fighter, far = 1e9): Fighter | null => { let best = far, foe: Fighter | null = null; for (const o of m.fighters) { const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z); if (o.team !== f.team && o.hp > 0 && d < best) { best = d; foe = o; } } return foe; };
/** The plain attack: from a distance some fighters shoot or throw instead. */
function startAttack(m: Match, f: Fighter) {
  const c = CHARACTERS[f.char]; if (c.moves.again && ballOf(m, f, true)) { startMove(m, f, 'again'); return; }
  if (!c.far) { startMove(m, f, 'slash1'); return; }
  const near = foeNear(m, f);
  startMove(m, f, near ? 'slash1' : c.far.move);
}

function startMove(m: Match, f: Fighter, name: string) {
  enter(f, 'move', name);
  f.buffer = f.jumpBuf = f.defBuf = f.wantUntil = 0; f.charge = 0;
  f.taps = [];
  if (!CHARACTERS[f.char].moves[name].air) { f.vx *= 0.3; f.vz = 0; }
  const plays = CHARACTERS[f.char].moves[name].ball; if (plays) { const ball = ballOf(m, f, plays === 'near'), foe = nearest(m, f); if (ball) ball.aim = f.id; if (foe) f.face = foe.x >= f.x ? 1 : -1; }
}

const FIRED: Record<string, GameEvent['kind']> = { kblast: 'spit', kdrop: 'spit', kball0: 'fire', kball1: 'frost', kball2: 'jolt', kdisc: 'throw', ktotem: 'rise', case: 'throw', crash: 'slam', iceball: 'frost', icicle: 'frost', bigicicle: 'frost', fireball: 'fire', violet: 'fire', ray: 'beam', slug: 'gun', knife: 'throw', freekick: 'kick', banana: 'kick', smashball: 'kick', burst: 'burst', sphere: 'tear', cross: 'tear', rift: 'tear', bullet: 'gun', bolt: 'bolt', beam: 'beam', tornado: 'whirl', staff: 'throw', rope: 'rope', smoke: 'smoke', coin: 'coin', carrot: 'throw', bigcarrot: 'throw', quake: 'slam', tremor: 'slam', crater: 'slam', spike: 'dig', boulder: 'throw', arrow: 'throw', gilt: 'throw', edge: 'tear', roar: 'slam', skull: 'fire', angel: 'heal' };
const leaveShadow = (f: Fighter) => { f.shadow = { x: f.x, z: f.z, face: f.face, t: 0 }; };

/** Godschalk's skulls: two, and half a skull more for every enemy, rounded down: 3 against two, 4 against three, never more than 6. */
export const swarm = (foes: number) => Math.min(6, Math.max(2, Math.floor(foes * 1.5)));
function fire(m: Match, f: Fighter, s: ShotSpec, from: { x: number; z: number; face: 1 | -1 }, y: number, power = 1) {
  const c = CHARACTERS[f.char];
  if (s.kind === 'bullet' && c.magazine && f.move === 'shoot') {
    if (f.ammo > 0) { f.ammo--; f.reload = 0; } else if (f.mp >= 20) f.mp -= 20; else { emit(m, 'dry', f, 50, 56); return; }
  }
  let aim: number | undefined; if (s.nth !== undefined) { const foes = m.fighters.filter(o => o.team !== f.team && o.hp > 0 && !o.summon).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x) || a.id - b.id); if (s.nth >= swarm(foes.length)) return; aim = foes[s.nth % Math.max(1, foes.length)]?.id; }
  const price = SHOTS[s.styled ? s.kind + f.style : s.kind]?.costs; if (price) { if (f.mp < price) { emit(m, 'nomp', f, 0, 90); return; } f.mp -= price; }
  if (s.kind === 'star') { if (f.mp < STARS.cost) { emit(m, 'nomp', f, 0, 90); return; } f.mp -= STARS.cost; }
  const lv = CHARACTERS[f.char].moves[f.move].charge?.levels, kind = s.styled ? s.kind + f.style : s.third && ++f.tally % 3 === 0 ? s.third : s.levels && lv ? s.kind + (f.charge >= lv[1] ? 3 : f.charge >= lv[0] ? 2 : 1) : s.kind, k = SHOTS[kind];
  const plays = CHARACTERS[f.char].moves[f.move]?.ball; let side = s.vz ?? 0;
  if (plays) { // the ball that came back to him: every time it is kicked on it is a little softer, and it goes for the nearest one
    const ball = m.shots.find(q => q.kind === 'loose' && q.owner === f.id && q.aim === f.id && !q.dead), foe = nearest(m, f); if (!ball) return; ball.dead = true; power = Math.max(0.5, ball.power * 0.85);
    if (foe) side = clamp((foe.z - f.z) / Math.max(3, Math.abs(foe.x - f.x) / k.vx), -4.5, 4.5);
  }
  let x = from.x + from.face * s.x, z = from.z, best = s.seek ?? 0;
  if (s.seek) for (const o of m.fighters) {
    const d = (o.x - from.x) * from.face;
    if (o.team !== f.team && o.hp > 0 && d > -20 && d < best && Math.abs(o.z - from.z) < 70) { best = d; x = o.x; z = o.z; }
  }
  if (kind !== 'guard') x = clamp(x, 0, m.width);
  const face: 1 | -1 = s.back ? (from.face === 1 ? -1 : 1) : from.face;
  if (s.back) x = from.x + face * s.x;
  if (kind.startsWith('ktotem')) for (const o of m.shots) if (o.owner === f.id && o.kind === kind) { o.dead = true; m.events.push({ kind: 'topple', x: o.x, y: 40, z: o.z, face: 1, power: 0.6, who: f.id }); } // one of each element
  m.shots.push({ id: m.nextId++, kind, owner: f.id, team: f.team, x, y: y + s.y, z, vx: face * (s.vx ?? k.vx), vy: s.vy ?? k.vy ?? 0, vz: side * (k.bends && z > m.depth / 2 ? -1 : 1), off: s.x, by: f.move, face, t: 0, hits: {}, power: power * might(f), dead: false, done: false, ...(aim ? { aim } : {}) });
  const noise = FIRED[kind] ?? FIRED[kind.replace(/\d$/, '')];
  if (noise) m.events.push({ kind: noise, x: k.follow ? f.x + f.face * 40 : x, y: 40, z, face, power: kind === 'burst3' ? 3 : kind === 'burst2' ? 2 : kind === 'quake' ? 0.5 : kind === 'tremor' ? 0.7 : kind === 'crash1' ? 0.75 : kind === 'crash2' ? 1.1 : kind === 'crash3' ? 1.25 : noise === 'spit' ? 1 + f.style : 1, who: f.id });
}

function runMove(m: Match, f: Fighter, held: number, special: string, pressed: number) {
  const v = moveOf(f)!;
  if (v.charge && f.t === v.charge.at + 1 && held & (v.charge.jump ? Btn.jump : f.move === 'surge' ? Btn.attack | Btn.jump : Btn.attack) && f.charge < 60) { f.charge++; if (v.charge.blast && v.charge.levels.includes(f.charge)) emit(m, 'click', f, -10, 60, f.charge === v.charge.levels[1] ? 2 : 1); f.t--; f.vx = f.vz = 0; return; }
  if (v.swing?.includes(f.t)) emit(m, 'swing', f, 30, 44, !v.next || f.move === 'cyclone' ? 2 : 1);
  for (const [at, kind] of v.sounds ?? []) if (f.t === at) emit(m, kind, f, kind === 'slam' ? 38 : 10, 44, kind === 'slam' ? 0.9 : 1);
  if (v.leaves === f.t) leaveShadow(f);
  if (v.turns === f.t && f.landed) f.face = f.face === 1 ? -1 : 1;
  if (v.raises?.at === f.t) raise(m, f, v.raises.x);
  if (v.shields?.at === f.t) { f.shield = v.shields.ticks; f.shieldLeft = v.shields.shots; emit(m, 'rise', f, 34, 0, 0.6); }
  if (v.becomes?.at === f.t) { emit(m, 'shed', f, 0, 50, 2); f.char = v.becomes.char; f.shield = 0; startMove(m, f, v.becomes.move); f.invuln = 2; return; }
  if (v.switches === f.t) { f.style = (f.style + 1) % 3; emit(m, 'element', f, 24, 60, 1 + f.style); }
  if (v.bubble?.at === f.t) { f.bubble = v.bubble.ticks; emit(m, 'bubble', f, 0, 40); }
  if (v.warp?.at === f.t) {
    let pal: Fighter | null = null, best = v.warp.far;
    for (const o of m.fighters) { const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z); if (o !== f && o.team === f.team && o.hp > 0 && !o.summon && o.state !== 'dead' && d < best) { best = d; pal = o; } }
    emit(m, 'warp', f, 0, 40, 1 + f.style);
    if (pal) { f.x = clamp(pal.x - pal.face * 44, EDGE, wallAt(m, f, EDGE)); f.z = pal.z; f.face = pal.face; }
    else { let near: Fighter | null = null, d0 = 1e9; for (const o of m.fighters) { const d = Math.abs(o.x - f.x); if (o.team !== f.team && o.hp > 0 && d < d0) { d0 = d; near = o; } }
      const right = wallAt(m, f, EDGE), room = v.warp.alone * 0.7, way = near ? (f.x >= near.x ? 1 : -1) : -f.face, go = way > 0 ? (right - f.x > room ? 1 : -1) : f.x - EDGE > room ? -1 : 1; // with the wall behind her she goes past him
      f.x = clamp(f.x + go * (go === way ? 1 : 1.5) * v.warp.alone, EDGE, right); if (near) f.face = near.x >= f.x ? 1 : -1; }
    emit(m, 'warp', f, 0, 40, 1 + f.style);
    for (const o of pal ? [f, pal] : [f]) { o.gift = f.style; o.giftT = KAOS.gift; emit(m, 'gift', o, 0, 44, 1 + f.style); }
  }
  if (v.plunge && f.t === v.plunge.at) { f.vy = v.plunge.vy; f.vx = f.face * v.plunge.vx; }
  if (v.heal && f.t === v.heal.at) { f.redHp = Math.min(CHARACTERS[f.char].hp, f.redHp + v.heal.hp); f.hp = Math.min(CHARACTERS[f.char].hp, f.hp + v.heal.hp); emit(m, 'heal', f, 0, 50); }
  if (v.summon && f.t === v.summon.at) {
    const n = fighter(m, { char: f.char, team: f.team, cpu: true }, clamp(f.x - f.face * 46, EDGE, m.width - EDGE), clamp(f.z + 14, 0, m.depth), f.face);
    n.summon = v.summon.ticks; n.hp = n.redHp = v.summon.hp; n.mp = 0; m.fighters.push(n); emit(m, 'swap', n, 0, 40);
  }
  if (v.teleport === f.t) {
    let foe: Fighter | null = null, best = 520;
    for (const o of m.fighters) { const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z); if (o.team !== f.team && o.hp > 0 && d < best) { best = d; foe = o; } }
    emit(m, 'swap', f, 0, 40);
    if (foe) { f.x = clamp(foe.x - foe.face * 44, EDGE, wallAt(m, f, EDGE)); f.z = foe.z; f.face = foe.x >= f.x ? 1 : -1; emit(m, 'swap', f, 0, 40); }
  }
  if (v.grab && !f.hold && f.t >= v.grab.from && f.t <= v.grab.to) for (const o of m.fighters) {
    if (o.team === f.team || !canBeHit(o) || Math.abs(o.z - f.z) > (v.grab.z ?? 16) || !overlap(f.x, f.y, f.face, v.grab.box, o.x, o.y, body(o))) continue;
    if (v.most) { if (!REELING.includes(o.state)) o.rep = {}; if ((o.rep[f.move] ?? 0) >= v.most) continue; o.rep[f.move] = (o.rep[f.move] ?? 0) + 1; }
    startMove(m, f, v.grab.then); f.hold = o.id; enter(o, 'held'); o.freeze = 0; emit(m, 'grab', o, 0, 44); return;
  }
  if (v.jump && f.t >= v.jump.from && pressed & Btn.jump) {
    const cost = CHARACTERS[f.char].moves[v.jump.move].mp ?? 0;
    if (f.mp >= cost) { f.mp -= cost; startMove(m, f, v.jump.move); return; }
  }
  if (v.swap === f.t && f.shadow) {
    emit(m, 'swap', f, 0, 40);
    const s = f.shadow; f.shadow = { x: f.x, z: f.z, face: f.face, t: Math.min(s.t, 20) }; f.x = s.x; f.z = s.z;
    emit(m, 'swap', f, 0, 40);
    if (v.faces) { let best = 170, foe: Fighter | null = null; for (const o of m.fighters) { const d = Math.abs(o.x - f.x) + Math.abs(o.z - f.z); if (o.team !== f.team && o.hp > 0 && d < best) { best = d; foe = o; } } if (foe) { f.face = foe.x >= f.x ? 1 : -1; f.z = foe.z; f.x = clamp(foe.x - f.face * Math.min(46, Math.abs(foe.x - f.x)), EDGE, wallAt(m, f, EDGE)); } }
  }
  if (v.invuln && f.t >= v.invuln[0] && f.t <= v.invuln[1]) f.invuln = Math.max(f.invuln, 1);
  if (f.y <= 0 && !v.air) { f.vx *= 0.75; f.vz = 0; }
  if (v.steer) { f.vx = ((held & Btn.right ? 1 : 0) - (held & Btn.left ? 1 : 0)) * v.steer; f.vz = ((held & Btn.down ? 1 : 0) - (held & Btn.up ? 1 : 0)) * v.steer * 0.6; }
  if (v.lane) f.vz = ((held & Btn.down ? 1 : 0) - (held & Btn.up ? 1 : 0)) * v.lane;
  if (v.cashout?.at === f.t) { const full = CHARACTERS[f.char].hp, hp = v.cashout.base + v.cashout.each * f.cash; f.redHp = Math.min(full, f.redHp + hp); f.hp = Math.min(full, f.hp + hp); f.cash = 0; emit(m, 'heal', f, 0, 50); }
  for (const d of v.drive ?? []) if (f.t >= d.from && f.t <= d.to) f.vx = f.face * d.vx;
  // blows up close stop in front of somebody instead of walking through him
  if (f.y <= 0 && f.move !== 'runSlash' && (PLAIN.includes(f.move) || (CHARACTERS[f.char].boss && f.move !== 'charge' && f.move !== 'palm'))) for (const o of m.fighters) {
    const d = (o.x - f.x) * f.face; if (o.team !== f.team && o.hp > 0 && o.state !== 'lie' && o.y < 30 && Math.abs(o.z - f.z) < 18 && d > -14 && d - Math.abs(f.vx) < 30) f.vx = f.face * Math.min(Math.abs(f.vx), Math.max(0, d - 30));
  }
  if (v.leap && f.t === v.leap.at) { f.vy = v.leap.vy; f.vx = f.face * v.leap.vx; if (!v.leap.on) f.y = 0.1; else { if (f.y > 70) f.vy *= 0.7; f.y = Math.max(f.y, 0.1); } }
  for (const s of v.shots ?? []) if (f.t === s.at) {
    fire(m, f, s, f, f.y);
    if (s.echo && f.shadow) fire(m, f, s, f.shadow, 0, 0.6);
  }
  for (const c of v.cancel ?? [])
    if (f.t >= c.from && f.t <= c.to && special.startsWith(c.input) && startSpecial(m, f, special)) return;
  if (v.chase && f.landed && f.t >= v.chase.from && (f.jumpBuf >= m.tick || (!v.chase.jump && f.buffer >= m.tick))) { const hit = f.buffer >= m.tick; if (v.turns && f.t < v.turns) f.face = f.face === 1 ? -1 : 1; startMove(m, f, v.chase.move); if (hit) f.buffer = m.tick + 8; return; }
  if (v.up && held & Btn.up && f.t >= v.up.from && f.buffer >= m.tick) { startMove(m, f, v.up.move); return; }
  if (v.next && f.t >= v.next.from && f.buffer >= m.tick) {
    const cost = v.next.pays ? CHARACTERS[f.char].moves[v.next.move].mp ?? 0 : 0;
    if (f.mp < cost) { emit(m, 'nomp', f, 0, 90); f.buffer = 0; return; }
    f.mp -= cost;
    const dx = (held & Btn.right ? 1 : 0) - (held & Btn.left ? 1 : 0);
    if (dx) f.face = dx as 1 | -1;
    if (v.shots?.length && CHARACTERS[f.char].far && !f.y && foeNear(m, f)) startMove(m, f, 'slash1'); else startMove(m, f, v.next.move);
    return;
  }
  if (f.y <= 0 && PLAIN.includes(f.move) && (!CHARACTERS[f.char].grunt || CHARACTERS[f.char].boss)) {
    // a blow that lands opens the way to any special, and nobody stands in the end of his own swing
    if (f.landed && startSpecial(m, f, special)) return;
    const last = v.hits.reduce((a, h) => Math.max(a, h.to), 0), heavy = !v.next;
    if (f.t >= (f.landed ? last + 3 : heavy ? v.ticks : last + 4)) {
      if (startSpecial(m, f, special)) return;
      if (f.jumpBuf >= m.tick || f.defBuf >= m.tick || (!(v.next && f.buffer >= m.tick) && f.t >= (v.settles ?? 0) && held & (Btn.left | Btn.right | Btn.up | Btn.down))) { const wait = f.buffer; f.buffer = 0; neutral(m, f, held, '', pressed); f.buffer = wait; return; }
    }
  }
  if (f.t >= v.ticks) enter(f, f.y > 0 ? 'air' : 'idle');
}

function bounce(m: Match, f: Fighter, off = '') {
  f.face = f.vx > 0 ? -1 : 1;
  f.wall++; f.room += 45;
  enter(f, 'wall');
  f.vx = f.vy = f.vz = 0; f.freeze = 5;
  if (f.hp > 0) { f.hp = Math.max(1, f.hp - WALL.dmg); score(m, f, WALL.dmg, 0); }
  f.redHp = Math.max(f.hp, f.redHp - 5);
  emit(m, 'wall', f, -14, 44, 2); if (off) m.events[m.events.length - 1].with = off;
}

function physics(m: Match, f: Fighter) {
  if (f.freeze > 0) { f.freeze--; return; }
  if (f.state === 'held') return;
  if (f.state === 'wall') { f.y = Math.max(0.1, f.y - 1.2); return; }
  const was = f.x, to = f.x + f.vx;
  f.x = clamp(to, EDGE, wallAt(m, f, EDGE));
  if (f.state === 'fall' && f.y > 0 && to !== f.x && Math.abs(f.vx) >= WALL.speed && f.wall < WALL.max) {
    bounce(m, f);
    return;
  }
  const p = m.pillars.length ? blockedBy(m, f, f.x) ?? null : null, side = p ? (f.x < p.x || (f.x === p.x && f.face > 0) ? -1 : 1) : 0;
  if (p && f.state !== 'dead') {
    const free = p.x + side * (PILLAR.half + 12);
    if (f.state === 'fall' && f.y > 0 && Math.abs(f.vx) >= WALL.speed && f.wall < WALL.max && f.vx * side < 0) { f.x = free; bounce(m, f, 'pillar'); chip(m, p, p.hp); return; }
    f.x = f.x === was ? was + side * Math.min(4, Math.abs(free - was)) : free; // came up under him: he is pushed off
  }
  const z = clamp(f.z + f.vz, 0, m.depth); if (p || !f.vz || !m.pillars.length || !blockedBy(m, f, f.x, z)) f.z = z;
  if (f.y > 0 || f.vy > 0) {
    f.y += f.vy;
    f.vy -= GRAVITY;
    if (f.y <= 0) {
      f.y = 0;
      const speed = -f.vy;
      f.vy = 0;
      if (f.state === 'fall') {
        emit(m, 'thud', f, 0, 0, speed > 9 ? 2 : 1);
        if (speed > 11) { f.vy = 5; f.y = 0.1; f.vx *= 0.5; f.vz *= 0.5; } else enter(f, 'lie');
      } else {
        const v = moveOf(f), o = f.hold ? m.fighters.find(p => p.id === f.hold) : null;
        if (v?.slam && o) { emit(m, 'slam', f, 14, 0, 2); letGo(m, f, o, v.slam.dmg, 4, v.slam.vy); }
        if (v?.lands) fire(m, f, v.lands, f, 0);
        emit(m, 'land', f, 0, 0);
        enter(f, 'land');
      }
    }
  }
}

function overlap(ax: number, ay: number, aface: number, a: readonly number[], bx: number, by: number, b: readonly number[]) {
  const l = aface > 0 ? ax + a[0] : ax - a[1], r = aface > 0 ? ax + a[1] : ax - a[0];
  return l < bx + b[1] && r > bx + b[0] && ay + a[2] < by + b[3] && ay + a[3] > by + b[2];
}

/** Turning so fast that nothing thrown finds him. */
const slips = (f: Fighter) => { const w = moveOf(f)?.slips; return !!w && f.t >= w[0] && f.t <= w[1]; };
const canBeHit = (f: Fighter) => f.invuln <= 0 && f.state !== 'held' && f.state !== 'lie' && f.state !== 'getup' && f.state !== 'dead';

function attack(m: Match, f: Fighter) {
  const v = moveOf(f);
  if (!v || f.freeze > 0) return;
  if (v.shatters && f.t >= v.shatters[0] && f.t <= v.shatters[1]) for (const s of m.shots) {
    const k = SHOTS[s.kind]; if (s.team === f.team || s.dead || !k.vx || k.follow || k.heal || s.kind === 'guard' || Math.abs(s.z - f.z) > k.z + 10 || !overlap(f.x, f.y, f.face, [-30, 100, 0, 110], s.x, s.y, [-24, 24, k.box[2], k.box[3]])) continue;
    s.dead = true; m.events.push({ kind: 'break', x: s.x, y: s.y + 45, z: s.z, face: f.face, power: 2, who: f.id });
  }
  for (let i = 0; i < v.hits.length; i++) {
    const boost = v.charge?.boost, full = !!boost && f.charge >= v.charge!.levels[1], h = boost ? { ...v.hits[i], dmg: Math.round(v.hits[i].dmg * (1 + boost * Math.min(1, f.charge / v.charge!.levels[1]))), unblockable: full } : { ...v.hits[i] };
    if (v.charge?.blast) { const k = Math.min(1, f.charge / v.charge.levels[1]); h.push *= 1 + (v.charge.blast * k); h.lift = (h.lift ?? 0) + Math.round(5 * k * k); if (full) h.stop = 20; }
    if (f.cash || f.giftT || f.rage > 1) { const k = sizeOf(f); h.dmg = Math.round(h.dmg * might(f)); h.box = h.box.map(n => n * k) as Hit['box']; }
    if (f.t < h.from || f.t > h.to) continue;
    for (const s of m.shots) if (s.team !== f.team && !s.dead && s.kind.startsWith('ktotem') && !f.hits[-9000 - s.id] && Math.abs(s.z - f.z) <= (h.z ?? 16) + 6 && overlap(f.x, f.y, f.face, h.box, s.x, s.y, [-16, 16, 0, 84])) { // two blows and it falls
      f.hits[-9000 - s.id] = 9999; f.freeze = Math.max(f.freeze, 3); s.hits[-1] = (s.hits[-1] ?? 0) + (h.lift ? 2 : 1); const down = s.hits[-1] >= 2; if (down) s.dead = true; m.events.push({ kind: down ? 'topple' : 'rock', x: s.x, y: 44, z: s.z, face: f.face, power: 1, who: s.owner });
    }
    for (const s of m.shots) if (s.team !== f.team && !s.dead && SWAT.includes(s.kind) && Math.abs(s.z - f.z) <= (h.z ?? 16) + 4 && overlap(f.x, f.y, f.face, h.box, s.x, s.y, [-12, 12, SHOTS[s.kind].box[2], SHOTS[s.kind].box[3]])) {
      s.dead = true; if (!v.mp) f.mp = Math.min(CHARACTERS[f.char].mp, f.mp + 5); m.events.push({ kind: 'break', x: s.x, y: s.y + 45, z: s.z, face: f.face, power: 1, who: f.id });
    }
    for (const o of m.fighters) {
      const floor = !!h.lifts && o.state === 'lie' && o.hp > 0 && !o.picked;
      if (o.team === f.team || !(canBeHit(o) || floor)) continue;
      if (o.id === f.hold) continue;
      const key = o.id * 8 + (v.lane ? 0 : i); // a charge hits everybody once
      if ((f.hits[key] ?? -1) > f.t) continue;
      if (Math.abs(o.z - f.z) > (h.z ?? 16) || !overlap(f.x, f.y, f.face, h.box, o.x, o.y, body(o))) continue;
      f.hits[key] = h.every ? f.t + h.every : 9999; if (floor) { o.picked = 1; o.juggle = 3; o.wall = 1; h.lift = h.lifts; h.push = 2.5; }
      let spent = false; if (v.once) { if (!REELING.includes(o.state)) o.rep = {}; spent = !!o.rep[f.move]; if (o.state !== 'defend') o.rep[f.move] = 1; if (spent) Object.assign(h, v.once); }
      const hp = o.hp; strike(m, o, f.x, h.behind ? -f.face : h.box[0] < -40 ? (o.x >= f.x ? 1 : -1) : f.face, h, f);
      if (o.hp < hp) { if (o.state !== 'defend') { if (h.chill) { o.slow = Math.max(o.slow, h.chill); emit(m, 'frost', o, 0, 40); } if (v.cash && !f.landed) spill(m, o.x, 50, o.z, v.cash, f.id); f.landed = !spent; if (h.float) { f.vy = h.float; f.vx = f.face * 3; } if (!v.mp) f.mp = Math.min(CHARACTERS[f.char].mp, f.mp + GAIN); } o.mp = Math.min(CHARACTERS[o.char].mp, o.mp + 3); }
      f.freeze = h.stop ?? 3; if (full && v.charge?.blast) emit(m, 'slam', o, 0, 44, 2); // the street feels it
    }
    // stone breaks under any blow; his own side only smashes it when nobody else was hit
    for (const p of m.pillars) {
      const key = -1000 - p.id * 8 - i; if (p.hp <= 0 || p.t < 4 || f.hits[key] || (p.team === f.team && (f.landed || f.char === 'cragg' && f.move === 'shield'))) continue;
      if (Math.abs(p.z - f.z) > (h.z ?? 16) || !overlap(f.x, f.y, f.face, h.box, p.x, 0, stone)) continue;
      f.hits[key] = 9999; chip(m, p, h.dmg); f.freeze = Math.max(f.freeze, 3);
    }
  }
}

function shotHits(m: Match, s: Shot) {
  const k = SHOTS[s.kind];
  if ((s.dead && s.kind !== 'safe') || k.ends || k.totem) return;
  if (k.heal) {
    for (const o of m.fighters) if (o.team === s.team && o.hp > 0 && !o.summon && s.t > 14 && Math.abs(o.x - s.x) < 26 && Math.abs(o.z - s.z) < 20) {
      const full = CHARACTERS[o.char].hp; o.redHp = Math.min(full, o.redHp + k.heal); o.hp = Math.min(full, o.hp + k.heal); s.dead = true; emit(m, 'heal', o, 0, 50); return;
    }
    return;
  }
  if (k.slow) { for (const o of m.fighters) if (o.team !== s.team && Math.abs(o.z - s.z) < k.z && Math.abs(o.x - s.x) < k.box[1]) o.slow = 8; return; }
  if (s.t < (k.from ?? 0) || s.done) return;
  const reach = k.grow ? Math.min(1, s.t / k.grow) : 1, box = [s.t === 1 && k.vx >= 20 && !k.follow ? k.box[0] - k.vx - Math.max(0, s.off - 12) : k.box[0], k.box[0] + (k.box[1] - k.box[0]) * reach, k.box[2], k.box[3]];
  const closing = !!k.last && s.t >= k.last.at; // everyone inside takes the closing cut once
  if (closing) { s.done = true; s.hits = {}; }
  for (const o of m.fighters) {
    if (o.team !== s.team && o.shield && o.hp > 0 && (s.hits[o.id] ?? -1) <= m.tick && absorbs(m, s, o)) { if (s.dead) return; continue; }
    if (o.team === s.team || !(canBeHit(o) || (k.lifts && o.state === 'lie' && o.hp > 0 && !o.picked)) || (s.hits[o.id] ?? -1) > m.tick || ((k.vx || k.follow) && slips(o))) continue;
    if (Math.abs(o.z - s.z) > k.z || !overlap(s.x, s.y, s.face, box, o.x, o.y, body(o))) continue;
    if (k.most) { if (!REELING.includes(o.state)) o.rep = {}; if ((o.rep[s.kind] ?? 0) >= k.most) { s.dead = true; m.events.push({ kind: 'break', x: s.x, y: s.y + 50, z: s.z, face: s.face, power: 1, who: s.owner }); return; } if (o.state !== 'defend') o.rep[s.kind] = (o.rep[s.kind] ?? 0) + 1; }
    const lifts = !!k.lifts && o.state === 'lie'; if (lifts) { o.picked = 1; if (s.kind === 'bolt') { o.juggle = Math.max(o.juggle, 5); o.wall = Math.max(o.wall, 1); } else { o.juggle = 3; o.wall = 1; } // only Void Surge gives the combo new room
      const w = m.fighters.find(f => f.id === s.owner); if (w?.move === 'surge') w.t = Math.max(w.t, 25); } // he is free again while the other one is still up
    const bullet = s.kind === 'bullet', flying = o.state === 'fall' || o.state === 'wall' || o.y > 0;
    if (bullet && flying && o.shot >= BULLETS) continue; // it flies past
    const star = s.kind === 'star'; if (star && (o.state === 'fall' || o.state === 'wall')) continue;
    const crowd = [1, 0.75, 0.55, 0.4][Math.min(3, Object.keys(s.hits).filter(q => +q % 1 === 0 && +q !== o.id).length)] * s.power; // the more people in it, the less each takes
    s.hits[o.id] = m.tick + k.every; if (k.times) { const n = o.id + 0.5; s.hits[n] = (s.hits[n] ?? 0) + 1; if (s.hits[n] >= k.times) s.hits[o.id] = 1e9; }
    const drops = (bullet && s.by === 'shoot' && !flying && o.shot >= BULLETS - 1) || (star && o.shot >= STARS.most - 1); // the second one in a row knocks down
    const dir = !k.vx && !k.follow && !k.ahead && k.push > 5 ? (o.x === s.x ? s.face : o.x > s.x ? 1 : -1) : s.face, c = closing ? k.last! : k;
    strike(m, o, k.vx ? s.x - s.face * 30 : s.x, closing ? s.face : dir, { from: 0, to: 0, box: k.box, dmg: Math.round(c.dmg * crowd), stagger: closing || drops ? 90 : k.stagger, push: lifts ? 2.5 : drops ? 9 : c.push, lift: lifts ? k.lifts : drops ? 6 : c.lift || undefined, stop: closing ? 9 : k.every < 9 ? 2 : 5 }, null, s.kind, m.fighters.find(f => f.id === s.owner) ?? null);
    if (k.chain && o.state !== 'defend') { let next: Fighter | null = null, best = 260; for (const q of m.fighters) { const d = Math.abs(q.x - o.x) + Math.abs(q.z - o.z); if (q !== o && q.team !== s.team && q.hp > 0 && canBeHit(q) && d < best) { best = d; next = q; } }
      if (next) { m.shots.push({ id: m.nextId++, kind: k.chain, owner: s.owner, team: s.team, x: next.x, y: next.y, z: next.z, vx: 0, vy: 0, vz: 0, off: 0, by: s.by, face: next.x > o.x ? 1 : -1, t: 0, hits: {}, power: s.power, dead: false, done: false, aim: o.id }); emit(m, 'bolt', next, 0, 40, 0.5); } }
    if (o.state !== 'defend' && o.hp > 0) {
      if (k.burn) hurts(o, c.dmg * crowd * k.burn, s.kind.endsWith('2') || s.kind === 'karc' ? 2 : 0);
      if (k.chill) o.slow = Math.max(o.slow, k.chill);
      if (k.pays) { const w = m.fighters.find(f => f.id === s.owner); if (w) w.mp = Math.min(CHARACTERS[w.char].mp, w.mp + k.pays); }
      if (k.jolt && o.state === 'hurt' && o.y <= 0) { enter(o, 'dizzy'); o.iced = k.jolt; o.jolt = 1; o.vx = 0; emit(m, 'jolt', o, 0, 40); }
    }
    if (star && o.state === 'hurt') { o.shot++; o.shotUntil = m.tick + 40; o.t = 5; } // only a flinch: nothing follows for free
    if (k.cash && !k.vx && Object.keys(s.hits).length === 1) spill(m, o.x, 40, o.z, k.cash, s.owner);
    if (bullet && (o.state === 'hurt' || o.state === 'fall')) { o.shot++; o.shotUntil = m.tick + 45; }
    if (k.ice && o.state === 'hurt' && o.y <= 0) { enter(o, 'dizzy'); o.iced = k.ice; o.jolt = 0; o.vx = 0; emit(m, 'frozen', o, 0, 40); }
    if (k.hook && o.state !== 'defend' && o.hp > 0) {
      const by = m.fighters.find(f => f.id === s.owner);
      if (by && by.state === 'move') { startMove(m, by, 'reel'); by.hold = o.id; enter(o, 'held'); o.freeze = 0; }
    }
    if (k.drops) m.shots.push({ id: m.nextId++, kind: k.drops, owner: s.owner, team: s.team, x: o.x, y: 230, z: o.z, vx: 0, vy: 0, vz: 0, off: 0, by: '', face: s.face, t: 0, hits: {}, power: s.power, dead: false, done: false });
    if (k.rebound) { loosen(m, s); const r = SHOTS[k.rebound]; m.shots.push({ id: m.nextId++, kind: k.rebound, owner: s.owner, team: s.team, x: s.x, y: s.y + 60 * (k.g ? 0.3 : 1), z: s.z, vx: -s.face * r.vx, vy: r.vy ?? 0, vz: 0, off: 0, by: s.by, face: s.face === 1 ? -1 : 1, t: 0, hits: {}, power: Math.min(1, s.power), dead: false, done: false }); }
    if (!k.pierce) { s.dead = true; return; }
  }
}

function clash(m: Match) {
  for (let i = 0; i < m.shots.length; i++) for (let j = i + 1; j < m.shots.length; j++) {
    const a = m.shots[i], b = m.shots[j];
    if (a.team === b.team || a.dead || b.dead || !SHOTS[a.kind].clash || !SHOTS[b.kind].clash || a.vx * b.vx >= 0) continue;
    if (Math.abs(a.x - b.x) < 34 && Math.abs(a.z - b.z) < 30) {
      a.dead = b.dead = true;
      m.events.push({ kind: 'break', x: (a.x + b.x) / 2, y: 40, z: a.z, face: 1, power: 2, who: 0 });
    }
  }
}

/** Long combos are fine, but what they do wears off: past the damage that counts in full every blow does less, down to a quarter. A wall buys some room again. */
function wear(o: Fighter, dmg: number, by?: Fighter | null): number {
  if (!o.combo) o.room = (by && CHARACTERS[by.char].combo) ?? 120;
  const d = Math.round(dmg * Math.max(0.25, Math.min(1, 1 - (o.combo - o.room) / 130))); o.combo += d; return d;
}
function strike(m: Match, o: Fighter, fromX: number, dir: number, h: Hit, by: Fighter | null, how = by ? `${by.char}:${by.move}` : '', owner = by) {
  const v = moveOf(o);
  if (o.hold && h.dmg > 0) o.hold = 0;
  const stop = h.stop ?? 3;
  if (v?.parry && o.t >= v.parry[0] && o.t <= v.parry[1] && !h.unblockable) {
    if (by) { o.face = by.x >= o.x ? 1 : -1; by.freeze = 8; }
    startMove(m, o, 'counter');
    o.invuln = 20;
    emit(m, 'parry', o, 20, 46, 2);
    return;
  }
  const facing = (fromX - o.x) * o.face >= 0;
  if (o.state === 'defend' && facing && !h.unblockable) {
    o.guard += h.stagger * 0.4 + 6;
    o.hp = Math.max(1, o.hp - Math.round(h.dmg * 0.1));
    o.vx = dir * h.push * 0.7;
    o.freeze = stop;
    if (o.guard > 45) { o.guard = 0; enter(o, 'hurt'); emit(m, 'break', o, 14, 46, 2); }
    else { emit(m, 'block', o, 18, 46); m.events[m.events.length - 1].with = how; }
    return;
  }
  const airborne = o.state === 'fall' || o.state === 'wall';
  if (airborne) o.juggle++;
  const dmg = wear(o, h.dmg * CHARACTERS[o.char].armor * soft(m, o) * Math.max(0.4, 1 - o.juggle * 0.09), owner);
  if (owner && owner.giftT > 0 && owner.gift === 2 && dmg > 0) hurts(o, dmg * KAOS.shock, 2);
  o.hp = Math.max(m.practice && !o.summon ? 1 : 0, o.hp - dmg); score(m, o, dmg, 1);
  o.redHp = Math.max(o.hp, o.redHp - Math.round(dmg / 3));
  const grit = CHARACTERS[o.char].grit;
  if (grit && o.hp > 0) {
    o.gritT = GRIT;
    if (o.grit < grit && o.state === 'move') {
      o.grit += dmg;
      if (o.grit < grit) { o.freeze = Math.min(stop, 3); emit(m, 'absorb', o, 0, 48); m.events[m.events.length - 1].with = how; return; }
      emit(m, 'crumble', o, 0, 40, 0.5);
    }
  }
  o.stagger += h.stagger;
  o.freeze = stop;
  o.hurtSide = o.hurtSide ? 0 : 1;
  o.vx = dir * h.push;
  o.vz = 0;
  const down = (h.lift ?? 0) > 0 || o.stagger > 60 || o.y > 0 || o.hp <= 0;
  if (down) {
    o.face = dir > 0 ? -1 : 1;
    enter(o, 'fall');
    o.vy = ((h.lift ?? 0) > 0 ? h.lift! : 7) * Math.max(0.55, 1 - o.juggle * 0.05);
    if (h.spike) o.vy = -h.spike;
    if (o.juggle >= JUGGLE_MAX) o.invuln = plain(o) ? 20 : 60;
    o.y = Math.max(o.y, 0.1);
  } else { enter(o, 'hurt'); o.t = -(h.stun ?? 0); }
  m.events.push({ kind: down ? 'knock' : 'hit', x: o.x - dir * 8, y: o.y + 46, z: o.z, face: dir, power: dmg / 30, who: o.id, with: how });
  if (o.hp <= 0) emit(m, 'ko', o, 0, 40, 3);
}

// standing fighters don't stand inside each other
function separate(m: Match) {
  const solid = (f: Fighter) => f.y <= 0 && (f.state === 'idle' || f.state === 'walk' || f.state === 'defend' || f.state === 'hurt');
  for (let i = 0; i < m.fighters.length; i++) for (let j = i + 1; j < m.fighters.length; j++) {
    const a = m.fighters[i], b = m.fighters[j];
    if (!solid(a) || !solid(b) || Math.abs(a.z - b.z) > 9) continue;
    const gap = 26 - Math.abs(a.x - b.x);
    if (gap <= 0) continue;
    const s = a.x < b.x || (a.x === b.x && a.id < b.id) ? -1 : 1;
    a.x = clamp(a.x + s * Math.min(2, gap / 2), EDGE, wallAt(m, a, EDGE));
    b.x = clamp(b.x - s * Math.min(2, gap / 2), EDGE, wallAt(m, b, EDGE));
  }
}
