import { CHARACTERS } from './moves';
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
  milk: { id: number; x: number; z: number; t: number }[];
}
interface Wave { gate: number; one: string[]; each: string[]; milk?: boolean } // one: for one player, each: more for every other player
const F = 'evsfan', H = 'evshunt';
export const STAGES: { id: string; name: string; title: string; width: number; waves: Wave[] }[] = [
  { id: 'fort', name: '1-1', title: 'Fortress Gate', width: 2400, waves: [
    { gate: 960, one: [F, F, H], each: [F, F] },
    { gate: 960, one: [F, H, F, F], each: [F, H] },
    { gate: 960, one: [F, F, H, F, H], each: [F, F, H], milk: true },
    { gate: 1680, one: [F, H, F, F, H], each: [F, F, H] },
    { gate: 1680, one: [F, F, H, F, H, F], each: [F, H, F], milk: true },
    { gate: 2400, one: [F, H, F, H, F, F, H, F], each: [F, H, F, F] },
  ] },
];
export const MILK = 170;
const heroes = (m: Match) => m.fighters.filter(f => f.team === 0 && !f.summon);

function line(m: Match, s: Stage) {
  const w = STAGES[s.n].waves[s.wave], extra = heroes(m).length - 1; s.left = [...w.one]; for (let i = 0; i < extra; i++) s.left.push(...w.each);
  s.start = w.gate === s.gate ? 0 : s.gate + 30; s.go = s.start > 0; s.gate = w.gate; s.next = m.tick + 50;
}
export function enterStage(m: Match, n: number) {
  m.width = STAGES[n].width; m.stage = { n, wave: 0, left: [], gate: STAGES[n].waves[0].gate, start: 0, go: false, next: 0, beaten: 0, milk: [] };
  heroes(m).forEach((f, i, all) => { f.x = 170 - (i % 3) * 38; f.z = (m.depth * (i + 1)) / (all.length + 1); f.face = 1; }); line(m, m.stage); m.stage.next = 70;
}

/** How far a fighter may go: heroes and enemies who have arrived stay in front of the line. */
export const wallAt = (m: Match, f: Fighter, edge: number) => !m.stage ? m.width - edge : f.x > m.stage.gate - edge + 0.5 ? m.width + 260 : m.stage.gate - edge;

export function stageStep(m: Match, spawn: (char: string, x: number, z: number, face: 1 | -1) => Fighter, random: () => number, tell: (kind: GameEvent['kind'], x: number, z: number, who: number) => void) {
  const s = m.stage!, all = heroes(m), up = all.filter(f => f.hp > 0);
  const gone = m.fighters.filter(f => f.team === 1 && f.state === 'dead' && f.t >= 100).length; if (gone) { s.beaten += gone; m.fighters = m.fighters.filter(f => f.team === 0 || f.state !== 'dead' || f.t < 100); }
  if (m.winner !== -1) return;
  if (!up.length) { if (all.every(f => f.state === 'dead' || f.state === 'lie')) { m.winner = 1; m.overAt = m.tick; } return; }
  for (const b of s.milk) { b.t++; const f = up.find(o => o.y < 10 && o.hp < CHARACTERS[o.char].hp && !['fall', 'lie', 'held', 'wall'].includes(o.state) && Math.abs(o.x - b.x) < 24 && Math.abs(o.z - b.z) < 15); if (f && b.t > 20) { const full = CHARACTERS[f.char].hp; f.redHp = Math.min(full, f.redHp + MILK); f.hp = Math.min(full, f.hp + MILK); b.t = -1; tell('heal', f.x, f.z, f.id); } }
  if (s.milk.some(b => b.t < 0)) s.milk = s.milk.filter(b => b.t >= 0);
  const lead = Math.max(...up.map(f => f.x));
  if (s.start && lead >= s.start) { s.start = 0; s.go = false; s.next = m.tick + 6; }
  if (s.start) return;
  const foes = m.fighters.filter(f => f.team === 1 && !f.summon && f.hp > 0).length;
  if (s.left.length && foes < (s.wave > 2 ? 3 : 2) + up.length && m.tick >= s.next) {
    const char = s.left.shift()!, behind = lead > 560 && random() < 0.28;
    const x = behind ? Math.max(50, lead - 430) : Math.max(lead + 380, Math.min(s.gate + 130, lead + 520)); // outside the picture
    spawn(char, x, 12 + random() * (m.depth - 24), behind ? 1 : -1); s.next = m.tick + 16 + Math.floor(random() * 40);
  }
  if (!s.left.length && !foes) {
    const waves = STAGES[s.n].waves, w = waves[s.wave];
    if (s.wave === waves.length - 1) { m.winner = 0; m.overAt = m.tick; s.go = false; return; }
    if (w.milk) up.forEach((f, i) => s.milk.push({ id: m.nextId++, x: Math.min(s.gate - 70, f.x + 70 + i * 30), z: 40 + ((i * 47) % 110), t: 0 }));
    s.wave++; line(m, s);
    // fallen friends get up again for the next wave
    for (const f of all) if (f.hp <= 0 && f.state === 'dead') { f.hp = f.redHp = Math.round(CHARACTERS[f.char].hp * 0.4); f.state = 'getup'; f.t = 0; f.invuln = 60; f.x = Math.max(60, lead - 60); tell('heal', f.x, f.z, f.id); }
  }
}
