import { describe, expect, it } from 'vitest';
import { CHARACTERS, HEROES } from '../src/sim/moves';
import { cloneMatch, createMatch, KAOS, step } from '../src/sim/sim';
import { stats } from '../src/stats';
import { Btn, type Match } from '../src/sim/types';

const K: Record<string, number> = { D: Btn.defend, F: Btn.right, U: Btn.up, V: Btn.down, A: Btn.attack, J: Btn.jump, '.': 0 };
const duel = (gap = 160, style = 0, foe = 'darthnox') => { const m = createMatch([{ char: 'iamkaos', team: 0, cpu: false }, { char: foe, team: 1, cpu: false }], 7919); const [a, b] = m.fighters; a.x = 700; b.x = 700 + gap; a.z = b.z = 90; a.mp = 500; a.style = style; return m; };
const play = (m: Match, keys: string, ticks: number, held = 0, foe = 0) => { const seen: string[] = []; for (let i = 0; i < keys.length * 2 + ticks; i++) { step(m, { 1: i < keys.length * 2 ? (i % 2 ? 0 : K[keys[i / 2]]) : held, 2: foe }); for (const e of m.events) seen.push(`${e.kind}:${e.who}`); } return seen; };
const lost = (m: Match, i = 1) => CHARACTERS[m.fighters[i].char].hp - m.fighters[i].hp;
const enemyShot = (m: Match, x: number, kind = 'crescent') => m.shots.push({ id: 900, kind, owner: 2, team: 1, x, y: 0, z: 90, vx: -14, vy: 0, vz: 0, off: 0, by: 'crescent', face: -1, t: 0, hits: {}, power: 1, dead: false, done: false });

describe('IamKaos', () => {
  it('the plain attack reaches about 200 units', () => { const near = duel(180), far = duel(330); play(near, 'A', 40); play(far, 'A', 40); expect(lost(near)).toBeGreaterThan(20); expect(lost(far)).toBe(0); });
  it('D J A goes round the three elements', () => { const m = duel(500), k = m.fighters[0], got: number[] = []; for (let i = 0; i < 4; i++) { play(m, 'DJA', 24); got.push(k.style); } expect(got).toEqual([1, 2, 0, 1]); });
  it('the ball burns, freezes or stuns', () => {
    const fire = duel(200, 0), ice = duel(200, 1), volt = duel(200, 2); expect(play(fire, 'DFA', 40)).toContain('knock:2'); const now = lost(fire); play(fire, '', 100); expect(lost(fire)).toBeGreaterThan(now);
    expect(play(ice, 'DFA', 40)).toContain('frozen:2'); expect(play(volt, 'DFA', 40)).toContain('jolt:2'); expect(volt.fighters[1].hp).toBeLessThan(CHARACTERS.darthnox.hp);
  });
  it('ice holds somebody at most twice in one combo, and again once he was free', () => {
    const m = duel(130, 1), [k, o] = m.fighters; let frozen = 0, broke = 0; for (let n = 0; n < 4; n++) { k.mp = 500; const seen = play(m, 'DFA', 27); frozen += seen.filter(e => e === 'frozen:2').length; broke += seen.filter(e => e === 'break:1').length; if (n === 1) expect(o.rep.kball1).toBe(2); } expect(frozen).toBeLessThanOrEqual(3); expect(broke).toBeGreaterThan(0);
    const q = duel(130, 1); for (let n = 0; n < 2; n++) { q.fighters[0].mp = 500; play(q, 'DFA', 120); } expect(q.fighters[1].rep.kball1 ?? 0).toBeLessThan(2);
  });
  it('CraggHack catches the same victim at most twice in one combo', () => {
    const m = createMatch([{ char: 'cragg', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 5), [a, o] = m.fighters; a.x = 700; o.x = 740; a.z = o.z = 90; a.mp = 500; o.state = 'fall'; o.y = 30; o.vy = 4; o.combo = 60; o.rep = { skygrab: 2 }; expect(play(m, 'DUJ', 8)).not.toContain('grab:2');
    const f = createMatch([{ char: 'cragg', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 5), [b, p] = f.fighters; b.x = 700; p.x = 740; b.z = p.z = 90; b.mp = 500; p.rep = { skygrab: 2 }; expect(play(f, 'DUJ', 12)).toContain('grab:2');
  });
  it('burning never beats anybody by itself', () => { const m = duel(500), o = m.fighters[1]; o.hp = o.redHp = 3; o.ache = 40; o.acheBy = 6; play(m, '', 200); expect(o.hp).toBeGreaterThan(0); });
  it('every totem reaches somebody, there is only one of each element, and two blows break it', () => {
    for (const s of [0, 1, 2]) { const m = duel(130, s); play(m, 'DVA', 120); expect(lost(m), `totem ${s}`).toBeGreaterThan(10); }
    const m = duel(700, 0), k = m.fighters[0]; play(m, 'DVA', 40); k.mp = 500; play(m, 'DVA', 40); expect(m.shots.filter(s => s.kind.startsWith('ktotem')).length).toBe(1); for (const s of [1, 2]) { k.mp = 500; k.style = s; play(m, 'DVA', 34); } expect(m.shots.filter(s => s.kind.startsWith('ktotem')).map(s => s.kind).sort()).toEqual(['ktotem0', 'ktotem1', 'ktotem2']);
    const t = m.shots.find(s => s.kind === 'ktotem0')!, o = m.fighters[1]; t.t = 20; o.x = t.x - 40; o.face = 1; o.z = t.z; k.x = 200; for (let i = 0; i < 40; i++) step(m, { 2: i % 4 ? 0 : Btn.attack }); expect(m.shots.some(s => s.kind === 'ktotem0')).toBe(false);
  });
  it('a totem throws up whoever stands where it comes out', () => { for (const s of [0, 1, 2]) { const m = duel(56, s); expect(play(m, 'DVA', 18), `${s}`).toContain('knock:2'); } });
  it('lightning leaps over to one more enemy, fire and ice do not', () => { for (const s of [0, 1, 2]) { const m = createMatch([{ char: 'iamkaos', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }, { char: 'kries', team: 1, cpu: false }], 3), [a, b, c] = m.fighters; a.x = 600; b.x = 760; c.x = 920; a.z = b.z = 90; c.z = 50; a.mp = 500; a.style = s; play(m, 'DFA', 30); expect(b.hp).toBeLessThan(CHARACTERS.darthnox.hp); if (s === 2) expect(c.hp).toBeLessThan(CHARACTERS.kries.hp); else expect(c.hp).toBe(CHARACTERS.kries.hp); } });
  it('fire cuts about three times as often as before, ice throws small discs, lightning is wider', () => { const m = duel(200, 0); let n = 0; for (const c of 'D.U.A' + '.'.repeat(110)) { step(m, { 1: K[c] }); n += m.events.filter(e => e.with === 'kdisc0' && e.who === 2).length; } expect(n).toBeGreaterThan(10); const i = duel(600, 1); let small = 0; for (const c of 'D.U.A' + '.'.repeat(90)) { step(i, { 1: K[c] }); small = Math.max(small, i.shots.filter(s => s.kind === 'kmini').length); } expect(small).toBeGreaterThan(1); });
  it('the disc stays where it stopped and cuts more than once', () => { for (const s of [0, 1, 2]) { const m = duel(270, s); play(m, 'DUA', 50); const d = m.shots.find(q => q.kind.startsWith('kdisc'))!; expect(d.vx).toBe(0); const now = lost(m); m.fighters[1].x = d.x; play(m, '', 45); expect(lost(m)).toBeGreaterThan(now + 8); } });
  it('in the time bubble shots crawl, enemies are slow and she takes 25% less', () => {
    const m = duel(600), k = m.fighters[0]; play(m, 'DVJ', 30); expect(k.bubble).toBeGreaterThan(150); enemyShot(m, 800); const x = m.shots[0].x; step(m, {}); expect(x - m.shots[0].x).toBeCloseTo(14 * KAOS.shots);
    const a = duel(120), b = duel(120); b.fighters[0].bubble = 190; for (const q of [a, b]) for (let i = 0; i < 12; i++) step(q, { 2: Btn.left }); expect(820 - b.fighters[1].x).toBeLessThan((820 - a.fighters[1].x) * 0.75);
    const c = duel(60), d = duel(60); d.fighters[0].bubble = 190; for (const q of [c, d]) { enemyShot(q, 720); for (let i = 0; i < 12; i++) step(q, {}); } expect(lost(d, 0)).toBeLessThan(lost(c, 0) * 0.8); expect(lost(d, 0)).toBeGreaterThan(0);
  });
  it('the bubble lasts seven seconds', () => { const m = duel(600); play(m, 'DVJ', 20); expect(m.fighters[0].bubble).toBeGreaterThan(0); play(m, '', 200); expect(m.fighters[0].bubble).toBe(0); });
  it('she jumps to a friend and both get the gift of the element', () => {
    const m = createMatch([{ char: 'iamkaos', team: 0, cpu: false }, { char: 'kries', team: 1, cpu: false }, { char: 'sjo', team: 0, cpu: false }], 5), [k, , pal] = m.fighters; k.mp = 500; k.style = 1; k.x = 500; pal.x = 900; pal.z = 60; play(m, 'DUJ', 20);
    expect(Math.abs(k.x - pal.x)).toBeLessThan(60); expect([k.gift, pal.gift]).toEqual([1, 1]); expect(pal.giftT).toBeGreaterThan(200);
  });
  it('without a friend she gets away from the enemy, also with a wall behind her', () => { const m = duel(50); play(m, 'DUJ', 20); expect(Math.abs(m.fighters[0].x - m.fighters[1].x)).toBeGreaterThan(200); expect(m.fighters[0].giftT).toBeGreaterThan(0); const w = duel(50); w.fighters[0].x = 60; w.fighters[1].x = 110; play(w, 'DUJ', 20); expect(w.fighters[0].x - w.fighters[1].x).toBeGreaterThan(150); });
  it('the gifts: 10% harder, 10% less hurt, shock', () => {
    const hit = (set: (m: Match) => void, after = 40) => { const m = createMatch([{ char: 'kries', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 3), [a, b] = m.fighters; a.x = 700; b.x = 745; a.z = b.z = 90; set(m); play(m, 'A', after); return lost(m); };
    const plain = hit(() => {}, 10), hard = hit(m => { m.fighters[0].gift = 0; m.fighters[0].giftT = 270; }, 10), soft = hit(m => { m.fighters[1].gift = 1; m.fighters[1].giftT = 270; }, 10), shock = hit(m => { m.fighters[0].gift = 2; m.fighters[0].giftT = 270; }, 10); expect(hard).toBeGreaterThan(plain); expect(soft).toBeLessThan(plain); expect(shock).toBe(plain);
    const m = createMatch([{ char: 'kries', team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 3), [a, b] = m.fighters; a.x = 700; b.x = 745; a.z = b.z = 90; a.gift = 2; a.giftT = 270; play(m, 'A', 6); expect(b.ache).toBeGreaterThan(0);
  });
  it('her roll is shorter than anybody else\'s', () => { for (const h of HEROES) if (h !== 'iamkaos') expect(CHARACTERS.iamkaos.step!).toBeLessThan(CHARACTERS[h].step ?? 9); });
  it('plays on the same from a copy', () => { const m = duel(200); m.fighters.forEach(f => { f.cpu = true; }); play(m, '', 700); const c = cloneMatch(m); for (let i = 0; i < 500; i++) { step(m, {}); step(c, {}); } expect(JSON.stringify(c)).toBe(JSON.stringify(m)); });
});

describe('the four numbers in the choice of fighters', () => {
  it('stay between 1 and 100 and fit the fighters', () => {
    const s = Object.fromEntries(HEROES.map(h => [h, stats(h)])); for (const h of HEROES) for (const n of Object.values(s[h])) { expect(n).toBeGreaterThan(20); expect(n).toBeLessThanOrEqual(100); }
    const top = (k: 'power' | 'vitality' | 'speed' | 'range') => HEROES.reduce((a, b) => (s[b][k] > s[a][k] ? b : a)); expect(top('vitality')).toBe('cragg'); expect(top('speed')).toBe('mathilde'); expect(top('range')).toBe('godschalk');
  });
});
