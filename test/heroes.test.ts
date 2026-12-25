import { describe, expect, it } from 'vitest';
import { HEROES, CHARACTERS } from '../src/sim/moves';
import { cloneMatch, createMatch, step } from '../src/sim/sim';
import { Btn, Match } from '../src/sim/types';

const duel = (char: string, gap = 60, x = 700, foe = 'darthnox') => { const m = createMatch([{ char, team: 0, cpu: false }, { char: foe, team: 1, cpu: false }], 7); const [a, b] = m.fighters; a.x = x; b.x = x + gap; a.z = b.z = 90; a.mp = 500; return m; };
const K: Record<string, number> = { D: Btn.defend, F: Btn.right, U: Btn.up, V: Btn.down, A: Btn.attack, J: Btn.jump, '.': 0 };
/** "DFA" presses with a gap between them; after that "then" gives keys by tick. */
function play(m: Match, keys: string, ticks: number, then: Record<number, string> = {}) {
  const seen: string[] = [];
  for (let i = 0; i < keys.length * 2 + ticks; i++) {
    const t = i - keys.length * 2; step(m, { 1: t < 0 ? (i % 2 ? 0 : K[keys[i / 2]]) : then[t] ? K[then[t]] : 0 });
    for (const e of m.events) seen.push(e.kind + ':' + e.who);
  }
  return seen;
}
const lost = (m: Match) => CHARACTERS[m.fighters[1].char].hp - m.fighters[1].hp;

describe('Mathilde', () => {
  it('the flip kick carries her forward and throws up', () => { const m = duel('mathilde', 60), x = m.fighters[0].x; expect(play(m, 'DFJ', 40)).toContain('knock:2'); expect(m.fighters[0].x).toBeGreaterThan(x + 40); expect(lost(m)).toBeGreaterThan(20); });
  it('extend reaches far, and jump turns it into a vault with a launcher', () => {
    const m = duel('mathilde', 170); const n = m;
    const seen = play(n, 'DFA', 60); expect(seen).toContain('hit:2'); expect(lost(n)).toBeGreaterThan(20);
    const v = duel('mathilde', 170); const s = play(v, 'DFA', 60, { 11: 'J', 19: 'A' }); expect(s).toContain('knock:2'); expect(lost(v)).toBeGreaterThan(lost(n));
  });
  it('whirl hits many times and launches', () => { const m = duel('mathilde', 60); const s = play(m, 'DVA', 60); expect(s.filter(e => e === 'hit:2').length).toBeGreaterThanOrEqual(4); expect(s).toContain('knock:2'); });
  it('the thrown staff finds a foe in another lane', () => { const m = duel('mathilde', 300); m.fighters[1].z = 40; expect(play(m, 'DUA', 80)).toContain('knock:2'); });
  it('twister throws up high', () => { const m = duel('mathilde', 130); let top = 0; play(m, 'DUJ', 16); for (let i = 0; i < 50; i++) { step(m, {}); top = Math.max(top, m.fighters[1].y); } expect(top).toBeGreaterThan(80); });
  it('the double fights along, is not needed to win, and leaves', () => {
    const m = duel('mathilde', 300); play(m, 'DVJ', 40); expect(m.fighters.length).toBe(3); expect(m.fighters[2].team).toBe(0);
    play(m, '', 460); expect(m.fighters.length).toBe(2); expect(lost(m)).toBeGreaterThan(0);
    const n = duel('mathilde', 300); play(n, 'DVJ', 40); n.fighters[0].hp = 0; n.fighters[0].state = 'dead'; play(n, '', 5); expect(n.winner).toBe(1);
  });
  it('dive comes down on a foe', () => { const m = duel('mathilde', 150); expect(play(m, 'DJA', 50)).toContain('knock:2'); expect(m.fighters[0].state).toBe('idle'); });
});
describe('Cod1eh', () => {
  it('throws stars from afar and cuts up close', () => {
    const far = duel('cod1eh', 200); play(far, 'A', 25); expect(lost(far)).toBeGreaterThan(0);
    const near = duel('cod1eh', 50); play(near, 'A', 1); expect(near.fighters[0].move).toBe('slash1');
  });
  it('fan throws three kunai, one per lane', () => { const m = duel('cod1eh', 150); play(m, 'DFA', 9); expect(m.shots.filter(s => s.kind === 'kunai').length).toBe(3); });
  it('smoke slows and he is gone', () => { const m = duel('cod1eh', 50); const x = m.fighters[0].x; play(m, 'DUJ', 12); expect(m.fighters[1].slow).toBeGreaterThan(0); expect(m.fighters[0].x).toBeLessThan(x - 30); });
  it('rope pulls the foe close and leaves him dizzy', () => { const m = duel('cod1eh', 190); play(m, 'DVA', 40); expect(m.fighters[1].x - m.fighters[0].x).toBeLessThan(60); expect(['dizzy', 'idle']).toContain(m.fighters[1].state); expect(lost(m)).toBeGreaterThan(10); });
  it('behind appears at the back', () => { const m = duel('cod1eh', 300); m.fighters[1].face = -1; play(m, 'DVJ', 14); expect(m.fighters[0].x).toBeGreaterThan(m.fighters[1].x); expect(play(m, '', 20)).toContain('knock:2'); });
  it('izuna carries up and drives into the ground', () => { const m = duel('cod1eh', 45); let top = 0; play(m, 'DJA', 6); for (let i = 0; i < 90; i++) { step(m, {}); top = Math.max(top, m.fighters[1].y); } expect(top).toBeGreaterThan(90); expect(lost(m)).toBeGreaterThan(50); expect(m.fighters[0].hold).toBe(0); expect(m.fighters.some(f => f.state === 'held')).toBe(false); });
});
describe('J4Jc3', () => {
  it('headbutt, thunder and fire connect', () => {
    for (const [k, gap] of [['DFA', 130], ['DVA', 120], ['DFJ', 100]] as [string, number][]) { const m = duel('j4jc3', gap); expect(play(m, k, 60), k).toContain('knock:2'); expect(lost(m), k).toBeGreaterThan(36); }
  });
  it('swings a foe around and throws him away', () => { const m = duel('j4jc3', 50, 500); play(m, 'DUA', 8); expect(m.fighters[1].state).toBe('held'); play(m, '', 60); expect(m.fighters[1].x).toBeGreaterThan(700); expect(lost(m)).toBeGreaterThan(40); });
  it('swings the hammer up to three times', () => { const m = duel('j4jc3', 90); play(m, 'DVJ', 50, { 29: 'A' }); expect(m.fighters[0].move).toBe('hammer2'); expect(lost(m)).toBeGreaterThan(50); });
  it('the shock of the hammer stays close', () => { const m = duel('j4jc3', 175); play(m, 'DVJ', 45); expect(lost(m)).toBe(0); const n = duel('j4jc3', 90); play(n, 'DVJ', 45); expect(lost(n)).toBeGreaterThan(50); });
  it('the guard runs through from outside', () => { const m = duel('j4jc3', 200); expect(play(m, 'DJA', 175)).toContain('knock:2'); expect(m.shots.length).toBe(0); });
  it('is a small target: a high star flies over nobody, a low hit still lands', () => { const m = duel('kries', 45, 700, 'j4jc3'); expect(play(m, 'A', 10)).toContain('hit:2'); });
});
describe('Godschalk', () => {
  it('does not shoot past somebody right in front of him, and clubs him instead of going on shooting', () => {
    for (const gap of [35, 50, 80, 120, 300]) { const m = duel('godschalk', gap); m.fighters[0].move = 'shoot'; m.fighters[0].state = 'move'; m.fighters[0].t = 0; play(m, '', 14); expect(lost(m), String(gap)).toBeGreaterThan(8); }
    const m = duel('godschalk', 300); play(m, 'A', 3); m.fighters[1].x = m.fighters[0].x + 45; let clubbed = false; for (let i = 0; i < 20; i++) { step(m, { 1: i % 4 === 0 ? Btn.attack : 0 }); clubbed ||= m.fighters[0].move === 'slash1'; } expect(clubbed).toBe(true);
  });
  it('the second bullet knocks down, and no more than two land before the victim is up', () => {
    for (const gap of [90, 200, 330]) {
      const m = duel('godschalk', gap); const foe = m.fighters[1]; let hits = 0, down = 0;
      for (let i = 0; i < 60; i++) { step(m, { 1: i % 3 === 0 ? Btn.attack : 0 }); for (const e of m.events) if (e.who === foe.id && (e.kind === 'hit' || e.kind === 'knock')) { hits++; if (e.kind === 'knock' && !down) down = hits; } if (foe.state === 'lie') break; }
      expect(down, String(gap)).toBe(2); expect(hits, String(gap)).toBe(2);
    }
  });
  it('only two bullets can hit somebody who is already in the air', () => {
    const m = duel('godschalk', 150); const foe = m.fighters[1]; foe.state = 'fall'; foe.y = 30; foe.vy = 16; m.fighters[0].ammo = 5; let hits = 0;
    for (let i = 0; i < 80 && (foe.state as string) !== 'lie'; i++) { foe.y = Math.max(foe.y, 12); if (i > 60) foe.y = 0.1; if (m.tick % 7 === 0) { m.fighters[0].ammo = 5; } step(m, { 1: i % 3 === 0 ? Btn.attack : 0 }); hits += m.events.filter(e => e.who === foe.id && e.kind === 'knock').length; }
    expect(hits).toBeLessThanOrEqual(2); expect(hits).toBeGreaterThan(0);
  });
  it('the beam takes its time and ends at medium range', () => {
    const near = duel('godschalk', 250); play(near, 'DFA', 20); expect(lost(near)).toBe(0); play(near, '', 40); expect(lost(near)).toBeGreaterThan(20);
    const far = duel('godschalk', 340); play(far, 'DFA', 80); expect(lost(far)).toBe(0);
  });
  it('skulls leave at once, and there are more of them against more enemies, each for another one', () => {
    for (const [foes, want] of [[1, 2], [2, 3], [3, 4], [5, 6]]) { const m = createMatch([{ char: 'godschalk', team: 0, cpu: false }, ...Array.from({ length: foes }, () => ({ char: 'darthnox', team: 1, cpu: false }))], 5); m.fighters.forEach((f, i) => { f.x = i ? 900 + i * 30 : 400; f.z = 40 + i * 20; }); m.fighters[0].mp = 500; const seen = new Map<number, number>(); play(m, 'DUA', 2); for (let i = 0; i < 24; i++) { step(m, {}); for (const s of m.shots) if (s.kind === 'skull') seen.set(s.id, s.aim ?? 0); if (i === 5) expect(seen.size).toBeGreaterThan(0); } expect(seen.size, `${foes}`).toBe(want); expect(new Set(seen.values()).size).toBe(Math.min(foes, want)); }
  });
  it('the hip throw goes through a block and slams', () => { const m = duel('godschalk', 48); m.fighters[1].face = -1; const seen: string[] = []; for (let i = 0; i < 50; i++) { step(m, { 1: i < 6 ? (i % 2 ? 0 : [Btn.defend, Btn.right, Btn.jump][i / 2]) : 0, 2: Btn.defend }); seen.push(...m.events.map(e => e.kind)); } expect(seen).toContain('grab'); expect(lost(m)).toBeGreaterThan(40); expect(m.fighters[1].x).toBeGreaterThan(m.fighters[0].x); });
  it('has five free shots, then pays, and reloads', () => {
    const m = duel('godschalk', 500); const g = m.fighters[0]; for (let i = 0; i < 45; i++) step(m, { 1: i % 4 === 0 ? Btn.attack : 0 }); expect(g.ammo).toBeLessThan(2);
    for (let i = 0; i < 225; i++) step(m, {}); expect(g.ammo).toBeLessThan(5); step(m, { 1: Btn.jump }); for (let i = 0; i < 230; i++) step(m, {}); expect(g.ammo).toBeLessThan(5); for (let i = 0; i < 60; i++) step(m, {}); expect(g.ammo).toBe(5);
  });
  it('laser, chasers, spin and coin all hurt', () => {
    for (const [k, gap] of [['DFA', 250], ['DUA', 300], ['DJA', 90], ['DVJ', 150]] as [string, number][]) { const m = duel('godschalk', gap); play(m, k, 100); expect(lost(m), k).toBeGreaterThan(20); }
  });
  it('milk heals, angels heal the ally who needs it most', () => {
    const m = duel('godschalk', 500); m.fighters[0].hp = m.fighters[0].redHp = 200; play(m, 'DVA', 40); expect(m.fighters[0].hp).toBeGreaterThanOrEqual(290);
    const t = createMatch([{ char: 'godschalk', team: 0, cpu: false }, { char: 'kries', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 3); t.fighters[0].mp = 500; t.fighters[1].hp = t.fighters[1].redHp = 100; play(t, 'DUJ', 130); expect(t.fighters[1].hp).toBeGreaterThan(180);
  });
});
it('all six, computer against computer: always finishes, never drifts, copies stay equal', () => {
  const ids = HEROES;
  for (let s = 0; s < 6; s++) {
    const m = createMatch(ids.map((char, i) => ({ char, team: (i + s) % 2, cpu: true })), 100 + s); let copy: Match | null = null;
    for (let i = 0; i < 9000 && m.winner === -1; i++) { step(m, {}); if (i === 300) copy = cloneMatch(m); else if (copy && i < 700) step(copy, {}); if (i === 699 && copy) expect(JSON.stringify(copy)).toBe(JSON.stringify(m)); for (const f of m.fighters) if (!Number.isFinite(f.x + f.y + f.z)) throw new Error(f.char + f.move); }
    expect(m.winner).not.toBe(-1);
  }
}, 60000);

describe('SJO', () => {
  it('attack four times lands four blows and ends with him in the air', () => { const m = duel('sjo', 40); const s: string[] = []; for (let i = 0; i < 70; i++) { step(m, { 1: i % 5 === 0 ? Btn.attack : 0 }); for (const e of m.events) s.push(e.kind + ':' + e.who); } expect(s.filter(e => e === 'hit:2').length).toBe(3); expect(s).toContain('knock:2'); });
  it('Mach Punch breaks whatever flies at him, and lands', () => {
    for (const kind of ['crescent', 'bullet', 'cut', 'skull', 'arrow', 'tornado']) {
      const m = duel('sjo', 600); play(m, 'DFA', 3); const f = m.fighters[0], hp = f.hp;
      m.shots.push({ id: 999, kind, owner: 2, team: 1, x: f.x + 160, y: 0, z: f.z, vx: -12, vy: 0, vz: 0, off: 0, by: '', face: -1, t: 5, hits: {}, power: 1, dead: false, done: false });
      play(m, '', 25); expect(f.hp, kind).toBe(hp); expect(m.shots.some(s => s.id === 999), kind).toBe(false);
    }
    const m = duel('sjo', 170); play(m, 'DFA', 30); expect(lost(m)).toBeGreaterThan(40); expect(m.fighters[0].mp).toBeLessThan(430);
  });
  it('Tiger Knee can be repeated once before he is back on the ground', () => {
    const m = duel('sjo', 40); let mp = 500, knees = 0; const seen: string[] = []; m.fighters[1].hp = 500;
    for (const k of 'D.V.A.') { step(m, { 1: K[k] }); }
    mp = m.fighters[0].mp; knees = 1; let top = 0;
    for (let i = 0; i < 90; i++) { step(m, { 1: i % 4 === 0 ? Btn.attack : 0 }); if (m.fighters[0].mp < mp - 40) knees++; mp = m.fighters[0].mp; top = Math.max(top, m.fighters[0].y); for (const e of m.events) if (e.who === 2) seen.push(e.kind); }
    expect(seen.filter(k => k === 'knock').length).toBeGreaterThanOrEqual(2); expect(top).toBeLessThan(200);
  });
  it('never more than two knees in one flight', () => { const m = duel('sjo', 40); m.fighters[1].hp = 500; for (const k of 'D.V.A.') step(m, { 1: K[k] }); let n = 1, was = 'tiger', t = 0; for (let i = 0; i < 120; i++) { step(m, { 1: i % 3 === 0 ? Btn.attack : 0 }); const f = m.fighters[0]; if (f.move.startsWith('tiger') && (f.move !== was || f.t < t)) n++; was = f.move; t = f.t; if (f.y <= 0 && f.state !== 'move') break; } expect(n).toBe(2); });
  it('the throw goes through a block, sends him high and can be followed up', () => {
    const m = duel('sjo', 45); m.fighters[1].state = 'defend'; let top = 0; for (const k of 'D.U.A.') step(m, { 1: K[k], 2: Btn.defend });
    for (let i = 0; i < 24; i++) { step(m, { 2: Btn.defend }); top = Math.max(top, m.fighters[1].y); } expect(top).toBeGreaterThan(90); const before = lost(m);
    play(m, 'DVA', 40); expect(lost(m)).toBeGreaterThan(before);
  });
  it('takedown: four fists on the ground, then up', () => { const m = duel('sjo', 110); const s = play(m, 'DFJ', 70); expect(s).toContain('grab:2'); expect(s.filter(e => e === 'hit:2').length).toBe(4); expect(s).toContain('knock:2'); expect(lost(m)).toBeGreaterThan(55); });
  it('Turn Punch gets stronger while jump is held, and then goes through a block', () => {
    const hurt = (hold: number, block = false) => { const m = duel('sjo', 80); for (const k of 'D.V.') step(m, { 1: K[k] }); for (let i = 0; i < 95; i++) step(m, { 1: i <= hold ? Btn.jump : 0, 2: block ? Btn.defend : 0 }); return lost(m); };
    expect(hurt(70)).toBeGreaterThan(hurt(1) + 20); expect(hurt(1, true)).toBeLessThan(10); expect(hurt(70, true)).toBeGreaterThan(50);
  });
  it('slips a blow and answers', () => { const m = duel('sjo', 60); play(m, 'DJA', 1); step(m, { 2: Btn.attack }); play(m, '', 45); expect(m.fighters[0].hp).toBe(CHARACTERS.sjo.hp); expect(lost(m)).toBeGreaterThan(40); });
});

describe('Jeth', () => {
  it('a plain string lands three blows and knocks down', () => { const m = duel('jeth', 55); const s: string[] = []; for (let i = 0; i < 80; i++) { step(m, { 1: i % 5 === 0 ? Btn.attack : 0 }); for (const e of m.events) s.push(e.kind + ':' + e.who); } expect(s.filter(e => e === 'hit:2').length).toBe(2); expect(s).toContain('knock:2'); });
  it('every third carrot is a giant with double damage', () => {
    const m = duel('jeth', 200), kinds: string[] = [], hurt: number[] = [];
    for (let n = 0; n < 6; n++) { m.fighters[0].mp = 500; const b = m.fighters[1]; b.hp = b.redHp = 500; b.x = m.fighters[0].x + 200; b.y = 0; b.state = 'idle'; b.invuln = 0; b.stagger = 0; const hp = b.hp; play(m, 'DFA', 15); kinds.push(m.shots[0]?.kind); play(m, '', 25); hurt.push(hp - b.hp); play(m, '', 90); }
    expect(kinds).toEqual(['carrot', 'carrot', 'bigcarrot', 'carrot', 'carrot', 'bigcarrot']); expect(hurt[2] / hurt[0]).toBeGreaterThan(1.8); expect(hurt[2] / hurt[0]).toBeLessThan(2.2);
  });
  it('the vine comes up at the end of the line, or under the first one it meets', () => {
    const far = duel('jeth', 500), at = far.fighters[0].x; let x = 0; for (const k of 'D.F.J.') step(far, { 1: K[k] }); for (let i = 0; i < 40; i++) { step(far, {}); const v = far.shots.find(s => s.kind === 'vine'); if (v) x = v.x; } expect(x - at).toBeGreaterThan(220); expect(lost(far)).toBe(0);
    const near = duel('jeth', 150); let top = 0; for (const k of 'D.F.J.') step(near, { 1: K[k] }); for (let i = 0; i < 50; i++) { step(near, {}); top = Math.max(top, near.fighters[1].y); } expect(lost(near)).toBeGreaterThan(30); expect(top).toBeGreaterThan(50);
  });
  it('shots pass through the lariat', () => {
    for (const kind of ['crescent', 'bullet', 'arrow', 'skull']) { const m = duel('jeth', 600); play(m, 'DVA', 4); const f = m.fighters[0]; m.shots.push({ id: 999, kind, owner: 2, team: 1, x: f.x + 160, y: 0, z: f.z, vx: -14, vy: 0, vz: 0, off: 0, by: '', face: -1, t: 5, hits: {}, power: 1, dead: false, done: false }); play(m, '', 24); expect(f.hp, kind).toBe(500); }
    const m = duel('jeth', 60); play(m, 'DVA', 60); expect(lost(m)).toBeGreaterThan(40);
  });
  it('the caterpillar follows slowly and goes off after three to four seconds', () => {
    const m = duel('jeth', 200); const b = m.fighters[1]; let boom = 0, start = 0; for (const k of 'D.V.J.') step(m, { 1: K[k] });
    for (let i = 0; i < 160; i++) { step(m, {}); if (!start && m.shots.some(s => s.kind === 'bug')) start = m.tick; if (m.events.some(e => e.kind === 'boom')) boom = m.tick; } // 27 ticks a second
    expect((boom - start) / 27).toBeGreaterThan(3); expect((boom - start) / 27).toBeLessThan(4); expect(500 - b.hp).toBeGreaterThan(40); expect(m.fighters[0].hp).toBe(500);
  });
});

describe('CraggHack', () => {
  const run = (m: Match, n: number, each?: () => void) => { const seen: string[] = []; for (let i = 0; i < n; i++) { step(m, {}); for (const e of m.events) seen.push(e.kind + (e.with ? '/' + e.with : '') + ':' + e.who); each?.(); } return seen; };
  it('takes more than anybody else, and only he is on the menu', () => { for (const h of HEROES) if (h !== 'cragg') expect(CHARACTERS.cragg.hp / CHARACTERS.cragg.armor).toBeGreaterThan(CHARACTERS[h].hp / CHARACTERS[h].armor); expect(HEROES).toContain('cragg'); expect(HEROES).not.toContain('craggex'); });
  it('the shockwave knocks down whoever stands close, not who jumps over it or stands off', () => {
    const near = duel('cragg', 80); expect(play(near, 'DVA', 30)).toContain('knock:2');
    const far = duel('cragg', 140); play(far, 'DVA', 40); expect(lost(far)).toBe(0);
    const air = duel('cragg', 60); for (const k of 'D.V.A.') step(air, { 1: K[k] }); const b = air.fighters[1]; for (let i = 0; i < 40; i++) { if (i < 24) { b.y = 40; b.vy = 0; b.state = 'air'; } step(air, {}); } expect(lost(air)).toBe(0);
  });
  it('the horn throws up, and the ram sends into the wall', () => {
    const m = duel('cragg', 60); let top = 0; for (const k of 'D.U.A.') step(m, { 1: K[k] }); run(m, 40, () => { top = Math.max(top, m.fighters[1].y); }); expect(top).toBeGreaterThan(60);
    const w = duel('cragg', 70, 1300); expect(play(w, 'DFA', 60)).toContain('wall:2');
    const off = duel('cragg', 230); play(off, 'DFA', 50); expect(lost(off)).toBe(0);
  });
  it('sky slam catches through a block and lands on him', () => { const m = duel('cragg', 50); m.fighters[1].face = -1; const seen = []; for (const k of 'D.U.J.') step(m, { 1: K[k], 2: Btn.defend }); for (let i = 0; i < 80; i++) { step(m, { 2: Btn.defend }); for (const e of m.events) seen.push(e.kind); } expect(seen).toContain('grab'); expect(seen).toContain('slam'); expect(lost(m)).toBeGreaterThan(60); });
  it('a pillar stops walkers and shots, and hurts its enemies when it breaks', () => {
    const m = duel('cragg', 400); const [a, b] = m.fighters; play(m, 'DVJ', 30); expect(m.pillars.length).toBe(1); const p = m.pillars[0];
    b.x = p.x + 100; for (let i = 0; i < 40; i++) step(m, { 2: Btn.left }); expect(b.x).toBeGreaterThan(p.x + 30);
    for (let i = 0; i < 40; i++) step(m, { 1: Btn.right }); expect(a.x).toBeLessThan(p.x - 30);
    a.x -= 150; b.x = p.x + 50; b.face = -1; const seen: string[] = []; for (let i = 0; i < 30; i++) { step(m, { 2: i === 1 ? Btn.attack : 0 }); for (const e of m.events) seen.push(e.kind + ':' + e.who); }
    expect(m.pillars.length).toBe(0); expect(seen).toContain('crumble:1'); expect(seen).toContain('knock:2'); expect(a.hp).toBe(650);
  });
  it('somebody who flies into a pillar bounces off it, and it bursts', () => {
    const m = duel('cragg', 60); const [a, b] = m.fighters; m.pillars.push({ id: 99, owner: 1, team: 0, x: a.x + 190, z: 90, face: 1, hp: 20, t: 10 }); expect(play(m, 'DFA', 60).filter(e => e === 'wall:2').length).toBe(1); expect(m.pillars.length).toBe(0); expect(b.x).toBeLessThan(a.x + 190);
  });
  it('old pillars crumble by themselves, never more than two stand', () => { const m = duel('cragg', 700, 300); const a = m.fighters[0]; for (let i = 0; i < 3; i++) { a.mp = 500; a.x = 300 + i * 120; play(m, 'DVJ', 34); } expect(m.pillars.length).toBe(2); run(m, 330); expect(m.pillars.length).toBe(0); expect(lost(m)).toBe(0); });
  it('the shield swallows four shots from the front and lets fists through', () => {
    const m = duel('cragg', 260, 700, 'cod1eh'); const [a, b] = m.fighters; play(m, 'DFJ', 30); expect(a.shield).toBeGreaterThan(0); b.face = -1;
    let eaten = 0; for (let i = 0; i < 90; i++) { a.shield = Math.max(a.shield, a.shieldLeft > 0.1 ? 50 : 0); step(m, { 2: i % 12 === 0 ? Btn.attack : 0 }); eaten += m.events.filter(e => e.kind === 'absorb' && !e.with).length; } expect(eaten).toBe(4); expect(a.hp).toBeLessThan(650);
    const close = duel('cragg', 50); play(close, 'DFJ', 26); close.fighters[1].x = close.fighters[0].x + 50; close.fighters[1].state = 'idle'; close.fighters[1].y = 0; close.fighters[1].face = -1; for (let i = 0; i < 14; i++) step(close, { 2: i === 0 ? Btn.attack : 0 }); expect(close.fighters[0].hp).toBeLessThan(650);
  });
  it('a light blow does not stop his move, a second one does, and it comes back', () => {
    const m = duel('cragg', 60); const [a] = m.fighters; const blow = () => { const hp = a.hp; for (let i = 0; i < 40 && a.hp === hp; i++) step(m, { 2: i % 3 === 0 ? Btn.attack : 0 }); expect(a.hp).toBeLessThan(hp); };
    const b = m.fighters[1], busy = () => { a.state = 'move'; a.move = 'stomp'; a.t = 14; a.freeze = 0; b.state = 'idle'; b.freeze = 0; b.x = a.x + 55; b.y = 0; b.face = -1; }; busy(); blow(); expect(a.state).toBe('move'); expect(a.grit).toBeGreaterThan(0); busy(); blow(); expect(a.state).not.toBe('move');
    const c = duel('cragg', 300), o = c.fighters[0]; o.grit = 39; o.gritT = 5; run(c, 6); expect(o.grit).toBe(0);
    const s = duel('cragg', 60); s.fighters[1].face = -1; for (let i = 0; i < 8; i++) step(s, { 2: i === 0 ? Btn.attack : 0 }); expect(s.fighters[0].state).toBe('hurt');
  });
  it('three blows in a row are a true combo, and the horn catches him after it', () => {
    const m = duel('cragg', 52), o = m.fighters[1]; const how: string[] = []; for (let i = 0; i < 110; i++) { const a = m.fighters[0]; step(m, { 1: a.move === 'slash3' || how.includes('cragg:slash3') ? [64, 0, 4, 0, 16, 0][i % 6] : i % 3 === 0 ? Btn.attack : 0, 2: o.hp < 500 ? Btn.defend : 0 }); for (const e of m.events) if (e.who === 2 && (e.kind === 'hit' || e.kind === 'knock')) how.push(e.with!); } expect(how.slice(0, 4)).toEqual(['cragg:slash1', 'cragg:slash2', 'cragg:slash3', 'cragg:hornup']);
  });
  it('Cragg EX: the crack carries him along, the boulder hits twice, the suplex lands behind him, the leg slam follows the uppercut', () => {
    const ex = (gap: number, keys: string, n: number, more: (i: number) => number = () => 0) => { const m = duel('cragg', gap); m.fighters[0].char = 'craggex'; const how: string[] = []; for (let i = 0; i < n; i++) { step(m, { 1: i < keys.length * 2 ? (i % 2 ? 0 : ({ D: 64, F: 2, U: 4, V: 8, A: 16, J: 32 } as Record<string, number>)[keys[i / 2]]) : more(i) }); for (const e of m.events) if (e.who === 2 && (e.kind === 'hit' || e.kind === 'knock')) how.push(e.with!); } return { m, how }; };
    expect(ex(60, 'DVA', 60).how.length).toBeGreaterThanOrEqual(6); expect(ex(230, 'DVJ', 70).how).toEqual(['boulder', 'boulder']);
    const s = ex(46, 'DUJ', 32); expect(s.how).toEqual(['throw']); expect(s.m.fighters[1].x).toBeLessThan(s.m.fighters[0].x); const l = ex(46, 'DUA', 60, i => (i % 3 ? 0 : Btn.attack)); expect(l.how).toContain('throw');
    const d = duel('cragg', 150), o = d.fighters[1]; d.fighters[0].char = 'craggex'; o.state = 'lie'; o.t = -40; let top = 0; for (let i = 0; i < 60; i++) { step(d, { 1: i < 6 ? (i % 2 ? 0 : [64, 2, 32][i / 2]) : 0 }); top = Math.max(top, o.y); } expect(top).toBeGreaterThan(30);
  });
  it('sheds his armor at half health and not before', () => {
    const m = duel('cragg', 90); const a = m.fighters[0]; const no = play(m, 'DJA', 50); expect(no).toContain('nomp:1'); expect(a.char).toBe('cragg');
    const n = duel('cragg', 90); n.fighters[0].hp = n.fighters[0].redHp = 300; const s = play(n, 'DJA', 90); expect(s).toContain('shed:1'); expect(s).toContain('knock:2'); expect(n.fighters[0].char).toBe('craggex'); expect(n.fighters[0].hp).toBe(300);
  });
  it('Cragg EX has six moves of his own that all land', () => {
    for (const [keys, gap, after] of [['DFA', 130, 60], ['DVA', 150, 50], ['DUA', 50, 60], ['DFJ', 150, 60], ['DVJ', 230, 70], ['DUJ', 60, 60]] as [string, number, number][]) { const m = duel('craggex', gap); play(m, keys, after); expect(lost(m), keys).toBeGreaterThan(25); }
  });
  it('a copy of a match with pillars and shields plays on the same', () => { const m = duel('cragg', 120); m.fighters.forEach(f => { f.cpu = true; }); play(m, 'DVJ', 60); const c = cloneMatch(m); for (let i = 0; i < 500; i++) { step(m, {}); step(c, {}); } expect(c).toEqual(m); });
});

describe('J4Jc3, slower string (his wish, 2026-12-25)', () => {
  it('the third blow sends them straight up, and jump follows with a kick', () => { const m = duel('j4jc3', 60); const x = m.fighters[1].x; play(m, 'A', 90, Object.fromEntries(Array.from({ length: 16 }, (_, i) => [3 + i * 3, 'A']))); expect(Math.abs(m.fighters[1].x - x)).toBeLessThan(90); expect(CHARACTERS.j4jc3.moves.slash3.chase?.move).toBe('follow'); });
  it('fire breath sets them ablaze and does not blow them away', () => { const m = duel('j4jc3', 100), x = m.fighters[1].x; play(m, 'DFJ', 45); expect(m.fighters[1].ache).toBeGreaterThan(15); expect(m.fighters[1].acheIs).toBe(0); expect(Math.abs(m.fighters[1].x - x)).toBeLessThan(70); });
  it('lightning picks up whoever lies on the floor, once per fall, and reaches less far', () => {
    const m = duel('j4jc3', 125, 500), o = m.fighters[1]; o.state = 'lie'; o.t = 0; let top = 0, hits = 0; const keys: number[] = [Btn.defend, 0, Btn.down, 0, Btn.attack];
    for (let i = 0; i < 60; i++) { step(m, { 1: keys[i] ?? 0 }); top = Math.max(top, o.y); hits += m.events.filter(e => e.kind === 'knock' && e.who === 2).length; } expect(hits).toBe(1); expect(top).toBeGreaterThan(35); expect(o.picked).toBe(1);
    // after his own string the enemy lies within reach
    const s = duel('j4jc3', 60, 500), v = s.fighters[1]; for (let i = 0; i < 200 && v.state !== 'lie'; i++) step(s, { 1: i < 45 && i % 3 === 0 ? Btn.attack : 0 }); const before = v.hp; for (let i = 0; i < 40; i++) step(s, { 1: keys[i] ?? 0 }); expect(before - v.hp).toBeGreaterThan(10); expect(v.picked).toBe(1);
    const far = duel('j4jc3', 180, 500); play(far, 'DVA', 45); expect(lost(far)).toBe(0); const near = duel('j4jc3', 155, 500); play(near, 'DVA', 45); expect(lost(near)).toBeGreaterThan(30);
  });
});
