import { describe, expect, it } from 'vitest';
import { think } from '../src/sim/ai';
import { CHARACTERS } from '../src/sim/moves';
import { createMatch, random, step } from '../src/sim/sim';
import { Btn, type Match } from '../src/sim/types';

const duel = (a: string, b: string, gap: number, seed = 5, cpu = false): Match => { const m = createMatch([{ char: a, team: 0, cpu: false }, { char: b, team: 1, cpu }], seed * 7919 + 77); for (let i = 0; i < 12; i++) random(m); const [x, y] = m.fighters; x.x = 700; y.x = 700 + gap; x.z = y.z = 95; return m; };
const K: Record<string, number> = { D: Btn.defend, R: Btn.right, U: Btn.up, V: Btn.down, A: Btn.attack, J: Btn.jump, '.': 0 };

describe('Void Surge lifts who lies on the floor', () => {
  const laid = (keys: string) => { const m = duel('kries', 'darthnox', 50), o = m.fighters[1]; o.state = 'lie'; o.t = 0; o.invuln = 0; let top = 0; for (const k of keys) { step(m, { 1: K[k] }); top = Math.max(top, o.y); } return { m, o, top }; };
  it('with D ^ J and with D ^ A', () => { for (const last of ['J', 'A']) { const { o, top, m } = laid(`D.U.${last}` + '.'.repeat(24)); expect(m.fighters[0].x).toBeLessThan(760); expect(top, last).toBeGreaterThan(40); expect(o.hp).toBeLessThan(500); } });
  it('close enough to go on hitting', () => { const { m, o } = laid('D.U.J' + '.'.repeat(24)); expect(Math.abs(o.x - m.fighters[0].x)).toBeLessThan(130); });
  it('and there is time for a combo', () => { const m = duel('kries', 'darthnox', 50), o = m.fighters[1]; o.state = 'lie'; o.t = 0; for (const k of 'D.U.J') step(m, { 1: K[k] }); let hits = 0; for (let i = 0; i < 50; i++) { step(m, { 1: i % 3 === 0 ? Btn.attack : i % 3 === 1 ? 0 : Btn.right }); hits += m.events.filter(e => (e.kind === 'hit' || e.kind === 'knock') && e.who === o.id).length; } expect(hits).toBeGreaterThanOrEqual(3); expect(o.hp).toBeLessThan(450); expect(o.hp).toBeGreaterThan(300); });
  it('once per fall, not for ever', () => { const { m, o } = laid('D.U.J' + '.'.repeat(24)); for (let i = 0; i < 90 && o.state !== 'lie'; i++) step(m, {}); expect(o.state).toBe('lie'); expect(o.picked).toBe(1); const hp = o.hp, k = m.fighters[0]; k.state = 'idle'; k.mp = 500; k.x = o.x - 30; for (const c of 'D.U.J' + '.'.repeat(12)) step(m, { 1: K[c] }); expect(o.hp).toBeGreaterThanOrEqual(hp); });
  it('other blows still pass over him', () => { const m = duel('kries', 'darthnox', 45), o = m.fighters[1]; o.state = 'lie'; o.t = 0; for (const c of 'A.......') step(m, { 1: K[c] }); expect(o.hp).toBe(500); });
});

describe('the computer plays by the rules', () => {
  it('nobody goes on swinging when he is hit', () => { for (const c of Object.keys(CHARACTERS)) { const m = duel('kries', c, 45), o = m.fighters[1]; o.state = 'move'; o.move = 'slash1'; o.t = 0; o.shield = 0; o.grit = 999; const hp = o.hp; for (const k of 'A....') step(m, { 1: K[k] }); if (o.hp < hp) expect(o.state, c).not.toBe('move'); } });
  it('he needs a moment before he sees a blow', () => {
    for (const c of ['darthnox', 'eisomarto', 'evsfan']) for (let seed = 1; seed < 30; seed++) {
      const m = duel('kries', c, 50, seed); m.tick = 60; const [k, o] = m.fighters; k.state = 'move'; k.move = 'slash1'; k.t = 1; for (let i = 0; i < 5; i++) { think(m, o); expect(m.tick >= o.ai.at && o.ai.plan, `${c} ${seed}`).toBeFalsy(); m.tick++; }
    }
  });
  it('heroes and chiefs get a guard up now and then, but nobody blocks everything', () => {
    const share = (c: string) => { let blocked = 0, felt = 0; for (const x of ['kries', 'darthnox', 'sjo']) for (let s = 0; s < 8; s++) { const m = createMatch([{ char: x, team: 0, cpu: true }, { char: c, team: 1, cpu: true }], s * 98711 + 555); while (m.winner === -1 && m.tick < 4000) { const was = m.fighters[1]!.state; step(m, {}); for (const e of m.events) if (e.who === 2) { if (e.kind === 'block') blocked++; else if ((e.kind === 'hit' || e.kind === 'knock') && ['idle', 'walk', 'run', 'move', 'defend'].includes(was)) felt++; } } } return blocked / (blocked + felt); };
    const hero = share('darthnox'), chief = share('eisomarto'); expect(hero).toBeGreaterThan(0.03); expect(chief).toBeGreaterThan(0.03); expect(hero).toBeLessThan(0.6);
  }, 60000);
  it('walking up and hammering attack does not beat him', () => {
    let won = 0, all = 0; for (const c of ['darthnox', 'kries', 'cragg', 'jeth', 'dss', 'benniwr']) for (const x of ['kries', 'sjo', 'cod1eh']) {
      const m = createMatch([{ char: x, team: 0, cpu: false }, { char: c, team: 1, cpu: true }], all * 77 + 5); while (m.winner === -1 && m.tick < 4000) { const [f, o] = m.fighters, dx = o.x - f.x, dz = o.z - f.z, to = dx > 0 ? Btn.right : Btn.left; step(m, { 1: Math.abs(dx) < 72 && Math.abs(dz) < 15 ? (m.tick % 4 < 2 ? Btn.attack | (f.state === 'idle' ? to : 0) : 0) : to | (Math.abs(dz) > 6 ? (dz > 0 ? Btn.down : Btn.up) : 0) }); }
      all++; if (m.winner === 1) won++; }
    expect(won / all).toBeGreaterThan(0.7);
  }, 60000);
  it('he knows combos and carries them through', () => {
    let best = 0; for (let s = 1; s < 7; s++) { const m = createMatch([{ char: 'cragg', team: 0, cpu: true }, { char: 'jeth', team: 1, cpu: true }], s * 13); while (m.winner === -1 && m.tick < 3000) { step(m, {}); best = Math.max(best, ...m.fighters.map(f => f.combo)); } } expect(best).toBeGreaterThan(130);
  }, 60000);
});
