import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../src/sim/moves';
import { createMatch, step } from '../src/sim/sim';
import { Btn } from '../src/sim/types';

const K: Record<string, number> = { D: Btn.defend, F: Btn.right, U: Btn.up, V: Btn.down, A: Btn.attack, J: Btn.jump };
/** Mashes attack through the four blows, then gives the keys when the second kick has got to `at`. */
function string(foe: string, keys: string, at: number, on = 90) {
  const m = createMatch([{ char: 'mathilde', team: 0, cpu: false }, { char: foe, team: 1, cpu: false }], 3), [a, b] = m.fighters; a.x = 900; b.x = 950; a.z = b.z = 90; a.mp = 500; let q = -1; const how: string[] = [];
  for (let i = 0; i < on; i++) { let k = 0; if (q < 0 && keys && a.move === 'slash4' && a.t >= at) q = 0; if (q >= 0) { k = q % 2 ? 0 : K[keys[q / 2]] ?? 0; q++; } else k = i % 3 ? 0 : Btn.attack; step(m, { 1: k }); for (const e of m.events) if (e.who === 2 && (e.kind === 'hit' || e.kind === 'knock')) how.push(e.with!.split(':').pop()!); }
  return { how, lost: CHARACTERS[foe].hp - b.hp };
}
describe('Mathilde: two kicks at the end of the string', () => {
  it('flip kick, whirl and long staff all go on after the second one', () => { for (const foe of ['darthnox', 'j4jc3', 'cragg']) for (const [keys, move] of [['DFJ', 'flipkick'], ['DVA', 'whirl'], ['DFA', 'pole']]) for (const at of [6, 12, 16]) expect(string(foe, keys, at).how, `${foe} ${keys} ${at}`).toEqual(expect.arrayContaining(['slash4', move])); });
  it('attack alone does not start all over', () => { for (const foe of ['darthnox', 'j4jc3', 'cragg']) expect(string(foe, '', 0, 85).how, foe).toEqual(['slash1', 'slash2', 'slash3', 'slash4']); });
  it('nor does attack while walking after him, anywhere', () => {
    for (const foe of ['darthnox', 'j4jc3', 'cragg']) for (const wall of [0, 60, 200]) for (const every of [2, 3, 5]) { const m = createMatch([{ char: 'mathilde', team: 0, cpu: false }, { char: foe, team: 1, cpu: false }], 3), [a, b] = m.fighters; a.x = wall ? m.width - wall - 50 : 700; b.x = a.x + 50; a.z = b.z = 90; let best = 0; for (let i = 0; i < 200; i++) { step(m, { 1: i % every ? (b.x > a.x + 55 ? Btn.right : 0) : Btn.attack }); best = Math.max(best, b.combo); if (best && !b.combo) break; } expect(best, `${foe} ${wall} ${every}`).toBeLessThan(125); }
  });
  it('the high kick sends up once per combo, the next one only away', () => { const m = createMatch([{ char: 'mathilde', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 3), [a, b] = m.fighters; a.x = 700; a.z = b.z = 90; const kick = () => { a.state = 'move'; a.move = 'slash4'; a.t = 3; a.hits = {}; a.landed = false; a.freeze = b.freeze = 0; b.x = a.x + 45; let up = 0; for (let i = 0; i < 12; i++) { step(m, {}); up = Math.max(up, b.vy); } return up; }; const first = kick(); b.state = 'fall'; b.y = 60; b.vy = 0; expect(kick()).toBeLessThan(first * 0.7); });
  it('the flip kick picks up from the floor, once per fall', () => { const m = createMatch([{ char: 'mathilde', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 3), [a, b] = m.fighters; a.x = 900; b.x = 935; a.z = b.z = 90; a.mp = 500; b.state = 'lie'; b.t = -60; let top = 0; for (const c of 'D.F.J' + '.'.repeat(24)) { step(m, { 1: K[c] ?? 0 }); top = Math.max(top, b.y); } expect(top).toBeGreaterThan(20); expect(b.picked).toBe(1); });
});
describe('SJO: turn punch', () => {
  const punch = (hold: number) => { const m = createMatch([{ char: 'sjo', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 3), [a, b] = m.fighters; a.x = 700; b.x = 770; a.z = b.z = 90; a.mp = 500; for (let i = 0; i < 100; i++) { step(m, { 1: i < 4 ? [Btn.defend, 0, Btn.down, 0][i] : i < 4 + hold ? Btn.jump : 0 }); if (b.state !== 'idle') return { dmg: CHARACTERS.darthnox.hp - b.hp, vx: b.vx }; } return { dmg: 0, vx: 0 }; };
  it('three times as hard when fully wound up, and it sends far away', () => { const a = punch(2), b = punch(30), c = punch(60); expect(c.dmg / a.dmg).toBeCloseTo(3, 1); expect(b.dmg).toBeGreaterThan(a.dmg * 1.4); expect(b.dmg).toBeLessThan(c.dmg); expect(c.vx).toBeGreaterThan(a.vx * 2.3); });
});
describe('BriefKees and IamKaos', () => {
  it('shots pass through the takeover', () => { const m = createMatch([{ char: 'briefkees', team: 0, cpu: false }, { char: 'iamkaos', team: 1, cpu: false }], 3), [a, b] = m.fighters; a.x = 600; b.x = 760; b.face = -1; a.z = b.z = 90; a.mp = 500; const hp = a.hp; for (let i = 0; i < 26; i++) step(m, { 1: [Btn.defend, 0, Btn.right, 0, Btn.jump][i] ?? 0, 2: i % 3 ? 0 : Btn.attack }); expect(a.hp).toBe(hp); });
  it('her shots cost energy, and without it nothing comes out', () => { const m = createMatch([{ char: 'iamkaos', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 3), a = m.fighters[0]; m.fighters[1].x = 1300; a.x = 300; const fire = (mp: number) => { a.state = 'idle'; a.mp = mp; m.shots.length = 0; let n = 0; for (let i = 0; i < 16; i++) { step(m, { 1: i ? 0 : Btn.attack }); n = Math.max(n, m.shots.length); } return n; }; expect(fire(100)).toBe(1); expect(a.mp).toBeLessThan(100); expect(fire(0)).toBe(0); });
});
