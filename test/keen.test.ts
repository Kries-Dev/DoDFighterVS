import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../src/sim/moves';
import { createMatch, createStage, step } from '../src/sim/sim';
import { actOf, ACTS, STAGES, startOf } from '../src/sim/stage';
import { LOOKS } from '../src/view/scenes';

const CLAN = ['keenban', 'keenhunt', 'keenthai', 'keenbear', 'keentitan'];
const meet = (char: string, move: string, gap: number, hold = 0) => { const m = createMatch([{ char, team: 1, cpu: false }, { char: 'kries', team: 0, cpu: false }], 3), [a, o] = m.fighters; for (let i = 0; i < 50; i++) step(m, {}); a.x = 600; o.x = 600 + gap; a.z = o.z = 90; a.face = 1; o.face = -1; a.mp = 999; for (let i = 0; i < 4; i++) step(m, { [o.id]: hold }); a.state = 'move'; a.move = move; a.t = 0; return { m, a, o }; };

describe('stage 2, the KeeN clan', () => {
  it('is a road of its own with only KeeN on it, also with friends', () => {
    expect(ACTS).toEqual([1, 2]); expect(startOf(1)).toBe(0); expect(STAGES[startOf(2)].name).toBe('2-1');
    STAGES.forEach((s, i) => { if (actOf(i) !== 2) return; expect(!!LOOKS[s.id]).toBe(true); for (const w of s.waves) for (const c of [...w.one, ...w.each]) expect(CLAN).toContain(c); });
    const m = createStage(['kries', 'cod1eh', 'sjo'].map(char => ({ char, team: 0, cpu: false })), 1, startOf(2)); expect(m.stage!.left.length).toBeGreaterThan(STAGES[startOf(2)].waves[0].one.length + 4); for (const c of m.stage!.left) expect(CLAN).toContain(c);
  });
  it('bandits and hunters are stronger and faster than those of EVS', () => { for (const [k, e] of [['keenban', 'evsfan'], ['keenhunt', 'evshunt']]) { const a = CHARACTERS[k], b = CHARACTERS[e]; expect(a.hp).toBeGreaterThan(b.hp * 1.2); expect(a.walk).toBeGreaterThan(b.walk); expect(a.run).toBeGreaterThan(b.run); expect(a.moves.slash1.hits[0].dmg).toBeGreaterThan(b.moves.slash1.hits[0].dmg); expect(Object.keys(a.specials).length).toBeGreaterThan(0); } });
  it('every move can be felt', () => { for (const c of CLAN) for (const move of ['slash1', 'slash2', 'slash3', 'runSlash', ...Object.values(CHARACTERS[c].specials)]) { if (!CHARACTERS[c].moves[move] || CHARACTERS[c].moves[move].ball) continue; let felt = false; for (const gap of [40, 60, 120, 200]) { const { m, o } = meet(c, move, gap), hp = o.hp; for (let i = 0; i < 90; i++) step(m, {}); if (o.hp < hp) felt = true; } expect(felt, `${c} ${move}`).toBe(true); } });
  it('the brawler throws you, guard or not, and his slide takes your feet away', () => {
    const { m, o } = meet('keenbear', 'seize', 44, 0), x = o.x; let up = 0; for (let i = 0; i < 60; i++) { step(m, {}); up = Math.max(up, o.y); } expect(up).toBeGreaterThan(60); expect(o.x - x).toBeGreaterThan(90);
    const s = meet('keenbear', 'slide', 150); let fell = false; for (let i = 0; i < 40; i++) { step(s.m, {}); if (s.o.state === 'fall' || s.o.state === 'lie') fell = true; } expect(fell).toBe(true);
  });
  it('the titan waits at the end of 2-1, hits faces with his ball and pummels whoever he gets hold of', () => {
    expect(STAGES[startOf(2)].waves[5].one[0]).toBe('keentitan'); const T = CHARACTERS.keentitan; expect(T.boss).toBe(true);
    for (const move of ['kick', 'curve', 'bicycle']) { let felt = false; for (const gap of [150, 200, 250, 300]) { const { m, o } = meet('keentitan', move, gap), hp = o.hp; let ball = false; for (let i = 0; i < 90; i++) { step(m, {}); if (m.shots.some(s => s.kind === 'loose')) ball = true; } if (o.hp < hp) { felt = true; expect(ball, `${move} springs off`).toBe(true); } } expect(felt, move).toBe(true); }
    const { m, a, o } = meet('keentitan', 'seize', 50); let blows = 0, down = false; for (let i = 0; i < 100; i++) { const hp = o.hp; step(m, {}); if (o.hp < hp) blows++; if (o.state === 'held') down = true; } expect(down).toBe(true); expect(blows).toBeGreaterThan(4); expect(a.hold).toBe(0);
    const h = meet('keentitan', 'slash3', 60); h.a.t = 0; h.o.state = 'move'; h.o.move = 'slash1'; h.o.t = 0; for (let i = 0; i < 12; i++) step(h.m, {}); expect(h.a.state).toBe('hurt'); // a blow stops him like anybody else
  });
  it('the computer uses what they have', () => { const seen = new Set<string>(); for (let seed = 1; seed < 9; seed++) { const m = createStage([{ char: 'kries', team: 0, cpu: true }], seed, startOf(2)); m.stage!.wave = 4; m.stage!.gate = 1680; m.stage!.left = seed % 2 ? [...CLAN, ...CLAN] : [...CLAN].reverse(); for (let i = 0; i < 1500; i++) { step(m, {}); m.fighters[0].hp = 500; for (const f of m.fighters) if (f.team === 1) { f.hp = Math.max(f.hp, 90); if (f.state === 'move') seen.add(`${f.char} ${f.move}`); } } } for (const k of ['keenban elbow', 'keenhunt volley', 'keenhunt shoot', 'keenthai jaguar', 'keenthai knee', 'keenbear seize', 'keenbear slide', 'keenbear hurl', 'keentitan kick', 'keentitan curve', 'keentitan bicycle', 'keentitan seize', 'keentitan pummel']) expect([...seen].sort(), [...seen].join("|")).toContain(k); }, 60000);
});
