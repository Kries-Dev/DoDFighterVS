import { CHARACTERS } from './moves';
import { RAGE } from './rage';
import type { Fighter, GameEvent, Match } from './types';

/** Stage mode: waves of enemies along a long street. Everything it remembers sits in Match.stage, so it can be
 *  copied, sent and rolled back like the rest. Waves follow the mod's stage 1-1: waves that share a line start at once,
 *  a new line opens the way. */
export interface Stage {
  n: number;             // which stage
  wave: number;
  left: string[];        // still to come in this wave
  gate: number;          // nobody passes this until the wave is beaten
  start: number;         // the wave starts when a hero gets here
  go: boolean;           // the way is open
  next: number;          // tick for the next arrival
  beaten: number;
  open: number;          // tick at which the ways out opened, 0 while they are shut
  way: number;           // the one that was taken, -1 before that
  food: { id: number; kind: Food; x: number; z: number; t: number }[]; // only heroes can pick it up
}
/** A way out of a level, once the last wave is beaten. up: through a door in the wall, down: a hole in the floor, on: past the right end. */
export interface Exit { to: string; how: 'up' | 'down' | 'on'; x: number; z: number }
export type Food = 'meat' | 'orange'; // health, energy
interface Wave { gate: number; one: string[]; each: string[]; food?: Food[]; health?: number; together?: boolean } // one: for one player, each: more for every other player, health: what every boss has here instead of his own, together: they all walk in at once
const F = 'evsfan', H = 'evshunt', I = 'ironhide', U = 'urrbot', D = 'dss', B = 'benniwr', E = 'eisomarto';
const KB = 'keenban', KH = 'keenhunt', KT = 'keenthai', KW = 'keenbear', TI = 'keentitan';
const mix = (n: number, first = F) => Array.from({ length: n }, (_, i) => ((i * 2 + (first === H ? 1 : 0)) % 5 < 2 ? H : F));
/** Six waves as in the mod: three before the first line, two before the second, then the boss. */
const usual = (boss: string, more: number): Wave[] => [
  { gate: 960, one: mix(3 + more), each: [F, H], food: ['orange'] },
  { gate: 960, one: mix(4 + more, H), each: [F, H], food: ['meat'] },
  { gate: 960, one: mix(5 + more), each: [F, F, H], food: ['orange'] },
  { gate: 1680, one: mix(5 + more, H), each: [H, F, F], food: ['meat'] },
  { gate: 1680, one: mix(6 + more), each: [F, H, F], food: ['meat', 'orange'] },
  { gate: 2400, one: [boss, ...mix(4 + more, H)], each: [F, H, F] },
];
/** tough: how much more health the ordinary enemies have than on 1-1. */
export const STAGES: { id: string; name: string; title: string; width: number; tough: number; exits?: Exit[]; waves: Wave[] }[] = [
  { id: 'fort', name: '1-1', title: 'Fortress Gate', width: 2400, tough: 1, waves: [
    { gate: 960, one: [F, F, H], each: [F, F], food: ['orange'] },
    { gate: 960, one: [F, H, F, F], each: [F, H], food: ['meat'] },
    { gate: 960, one: [F, F, H, F, H], each: [F, F, H], food: ['orange'] },
    { gate: 1680, one: [F, H, F, F, H], each: [F, F, H], food: ['meat'] },
    { gate: 1680, one: [F, F, H, F, H, F], each: [F, H, F], food: ['meat', 'orange'] },
    { gate: 2400, one: [I, F, H, F, F], each: [F, H, F] },
  ] },
  { id: 'yard', name: '1-2', title: 'Barracks Yard', width: 2400, tough: 1.05, waves: usual(U, 0) },
  { id: 'cells', name: '1-3', title: 'Cell Block', width: 2400, tough: 1.08, waves: usual(D, 0) },
  { id: 'barr', name: '1-4', title: 'Barracks', width: 2400, tough: 1.17, waves: usual(B, 1) },
  { id: 'hall', name: '1-5', title: 'Throne Hall', width: 2400, tough: 1.25, waves: [
    { gate: 960, one: mix(5), each: [F, H], food: ['orange'] },
    { gate: 960, one: [E, F, H], each: [F, H], food: ['meat', 'orange'], health: 350 }, // he comes early, and comes back at the end
    { gate: 1680, one: mix(5, H), each: [F, H], food: ['meat'] },
    { gate: 1680, one: mix(6), each: [H, F], food: ['meat', 'meat', 'orange'] },
    { gate: 2400, one: [E, I, U, D, B], each: [F, H], health: 500, together: true },
  ] },
  // stage 2: the KeeN clan in the forest. From here on a level can have several ways out; to: '' is a level that is not built yet
  { id: 'village', name: '2-1', title: 'Lost Village', width: 2400, tough: 1, exits: [{ to: '', how: 'on', x: 2400, z: 95 }, { to: '', how: 'up', x: 1946, z: 0 }, { to: '', how: 'down', x: 2150, z: 132 }], waves: [
    { gate: 960, one: [KB, KH, KB], each: [KB, KH], food: ['orange', 'meat'] },
    { gate: 960, one: [KB, KT, KH], each: [KB, KT], food: ['meat'] }, // the first kickboxer
    { gate: 960, one: [KW, KB, KH], each: [KB, KB, KH], food: ['meat', 'orange'] }, // the first brawler
    { gate: 1680, one: [KT, KB, KH, KT], each: [KT, KB], food: ['meat', 'meat'] },
    { gate: 1680, one: [KW, KH, KB, KT, KB], each: [KB, KT], food: ['meat', 'meat', 'orange'] },
    { gate: 2400, one: [TI, KB, KH, KB], each: [KB, KT] },
  ] },
];
/** Stage 1 is one road, stage 2 the next: which one a part belongs to, and where that road starts. */
export const actOf = (n: number) => Number(STAGES[n].name[0]);
export const startOf = (act: number) => STAGES.findIndex((_, i) => actOf(i) === act);
/** Where a cleared part leads: through the way that was taken, or simply on. -1: the stage is over. */
export const onward = (n: number, way = -1) => { const e = STAGES[n].exits; return e ? STAGES.findIndex(s => s.id === e[Math.max(0, way)].to) : STAGES[n + 1] && actOf(n + 1) === actOf(n) ? n + 1 : -1; };
/** Which way somebody stands in. */
export const exitAt = (n: number, f: { x: number; y: number; z: number }) => (STAGES[n].exits ?? []).findIndex(e => e.how === 'on' ? f.x > STAGES[n].width - 60 : e.how === 'up' ? Math.abs(f.x - e.x) < 34 && f.z < 6 : f.y <= 4 && Math.abs(f.x - e.x) < 36 && Math.abs(f.z - e.z) < 15);
export const ACTS = [...new Set(STAGES.map((_, i) => actOf(i)))];
export const MEAT = 220, ORANGE = 220;
const heroes = (m: Match) => m.fighters.filter(f => f.team === 0 && !f.summon);

/** The boss grows with the number of heroes. */
export const bossHp = (m: Match, char: string) => Math.round(((m.stage && STAGES[m.stage.n].waves[m.stage.wave].health) || CHARACTERS[char].hp) * (1 + (m.stage && STAGES[m.stage.n].waves[m.stage.wave].together ? 0.2 : 0.75) * (heroes(m).length - 1)));

function line(m: Match, s: Stage) {
  const w = STAGES[s.n].waves[s.wave], extra = heroes(m).length - 1, [G, A] = actOf(s.n) === 2 ? [KB, KH] : [F, H]; s.left = [...w.one]; for (let i = 0; i < extra; i++) s.left.push(...w.each, i % 2 ? A : G, ...(s.wave > 1 ? [i % 2 ? G : A] : [])); // every friend brings a good deal more of them
  s.start = w.gate === s.gate ? 0 : s.gate + 30; s.go = s.start > 0; s.gate = w.gate; s.next = m.tick + 50;
}
export function enterStage(m: Match, n: number) {
  m.width = STAGES[n].width; m.stage = { n, wave: 0, left: [], gate: STAGES[n].waves[0].gate, start: 0, go: false, next: 0, beaten: 0, open: 0, way: -1, food: [] };
  heroes(m).forEach((f, i, all) => { f.x = 170 - (i % 3) * 38; f.z = (m.depth * (i + 1)) / (all.length + 1); f.face = 1; }); line(m, m.stage); m.stage.next = 70;
}

/** Straight to one wave, for testing: everybody already stands where it happens. */
export function toWave(m: Match, wave: number) {
  const s = m.stage!, all = STAGES[s.n].waves; if (wave <= 0 || !all[wave]) return; s.wave = wave; s.gate = all[wave].gate; for (const f of heroes(m)) f.x += s.gate - 700; line(m, s);
}

/** How far a fighter may go: heroes and enemies who have arrived stay in front of the line. */
export const wallAt = (m: Match, f: Fighter, edge: number) => !m.stage ? m.width - edge : f.x > m.stage.gate - edge + 0.5 ? m.width + 260 : m.stage.gate - edge;

/** The level is won: the ways out open. Everybody who is still standing has to be in the same one, or nobody goes anywhere. */
function ways(m: Match, s: Stage, up: Fighter[], tell: (kind: GameEvent['kind'], x: number, z: number, who: number) => void) {
  const exits = STAGES[s.n].exits!; s.go = false;
  if (!s.open) { s.open = m.tick; for (const e of exits) if (e.how === 'down') { tell('slam', e.x, e.z, -1); for (const f of up) if (Math.abs(f.x - e.x) < 44 && Math.abs(f.z - e.z) < 22) f.x = e.x + (f.x < e.x ? -46 : 46); } return; }
  if (m.tick - s.open < 20) return;
  const at = up.map(f => ['fall', 'lie', 'held', 'wall'].includes(f.state) ? -1 : exitAt(s.n, f)); if (at[0] < 0 || at.some(i => i !== at[0])) return;
  s.way = at[0]; m.winner = 0; m.overAt = m.tick; for (const f of up) f.vx = f.vz = 0; tell('jump', exits[s.way].x, exits[s.way].z, up[0].id);
}

export function stageStep(m: Match, spawn: (char: string, x: number, z: number, face: 1 | -1) => Fighter, random: () => number, tell: (kind: GameEvent['kind'], x: number, z: number, who: number) => void) {
  const s = m.stage!, all = heroes(m), up = all.filter(f => f.hp > 0);
  for (const f of m.fighters) if (f.team === 1 && f.state === 'dead' && f.t === 40 && CHARACTERS[f.char].boss && s.left.length + m.fighters.filter(o => o.team === 1 && o.hp > 0 && !o.summon).length) s.food.push({ id: m.nextId++, kind: 'meat', x: Math.max(60, Math.min(s.gate - 60, f.x)), z: f.z, t: 0 }); // a beaten boss leaves something for the next one
  const gone = m.fighters.filter(f => f.team === 1 && f.state === 'dead' && f.t >= 100).length; if (gone) { s.beaten += gone; m.fighters = m.fighters.filter(f => f.team === 0 || f.state !== 'dead' || f.t < 100); }
  if (m.winner !== -1) return;
  if (!up.length) { if (all.every(f => f.state === 'dead' || f.state === 'lie')) { m.winner = 1; m.overAt = m.tick; } return; }
  for (const b of s.food) {
    b.t++; if (b.t <= 18) continue;
    const f = up.find(o => o.y < 10 && !['fall', 'lie', 'held', 'wall'].includes(o.state) && Math.abs(o.x - b.x) < 26 && Math.abs(o.z - b.z) < 16 && (b.kind === 'meat' ? o.hp < CHARACTERS[o.char].hp : o.mp < CHARACTERS[o.char].mp)); if (!f) continue;
    const c = CHARACTERS[f.char]; if (b.kind === 'meat') { f.redHp = Math.min(c.hp, f.redHp + MEAT); f.hp = Math.min(c.hp, f.hp + MEAT); } else f.mp = Math.min(c.mp, f.mp + ORANGE);
    b.t = -1; tell('heal', f.x, f.z, f.id);
  }
  if (s.food.some(b => b.t < 0)) s.food = s.food.filter(b => b.t >= 0);
  const lead = Math.max(...up.map(f => f.x));
  if (s.start && lead >= s.start) { s.start = 0; s.go = false; s.next = m.tick + 6; }
  if (s.start) return;
  const foes = m.fighters.filter(f => f.team === 1 && !f.summon && f.hp > 0).length;
  for (const f of m.fighters) if (!f.rage && f.team === 1 && f.hp > 0 && CHARACTERS[f.char].boss && f.hp <= bossHp(m, f.char) * RAGE.at) f.rage = 1;
  const now = STAGES[s.n].waves[s.wave], room = (now.together && !!CHARACTERS[s.left[0]]?.boss) || foes < (s.wave > 2 ? 4 : 3) + (up.length > 1 ? 2 * up.length - 1 : 0);
  if (s.left.length && room && m.tick >= s.next) {
    const char = s.left.shift()!, behind = lead > 560 && random() < 0.28;
    const x = behind ? Math.max(50, lead - 430) : Math.max(lead + 380, Math.min(s.gate + 130, lead + 520)); // outside the picture
    const boss = !!CHARACTERS[char].boss, o = spawn(char, now.together && boss ? Math.max(lead + 380, s.gate + 30) : boss ? Math.max(lead + 380, s.gate - 60) : x, now.together && boss ? 20 + ((s.left.length * 2) % 5) * ((m.depth - 40) / 4) : boss ? m.depth / 2 : 12 + random() * (m.depth - 24), behind && !boss ? 1 : -1);
    if (boss) o.hp = o.redHp = bossHp(m, char); else o.hp = o.redHp = Math.round(o.hp * STAGES[s.n].tough * (1 + 0.2 * (all.length - 1))); s.next = m.tick + (now.together && boss ? 14 : 16 + Math.floor(random() * 40));
    return; // he is not in the count above yet
  }
  if (!s.left.length && !foes) {
    const waves = STAGES[s.n].waves, w = waves[s.wave];
    if (s.wave === waves.length - 1 && STAGES[s.n].exits) { ways(m, s, up, tell); return; }
    if (s.wave === waves.length - 1) { m.winner = 0; m.overAt = m.tick; s.go = false; return; }
    up.forEach((f, i) => (w.food ?? []).forEach((kind, k) => s.food.push({ id: m.nextId++, kind, x: Math.min(s.gate - 70 - k * 46, f.x + 70 + i * 30 + k * 46), z: 40 + ((i * 47 + k * 60) % 110), t: 0 })));
    s.wave++; line(m, s);
    // who has fallen stays down until the next part of the stage
  }
}
