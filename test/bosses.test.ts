import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../src/sim/moves';
import { actOf, bossHp, STAGES } from '../src/sim/stage';
import { createMatch, createStage, step } from '../src/sim/sim';
import { Btn, type Fighter } from '../src/sim/types';
import { drawing } from '../src/view/clips';
import { ARENAS, LOOKS, placeName } from '../src/view/scenes';

import urrbot from '../src/assets/hd/urrbot.json';
import dss from '../src/assets/hd/dss.json';
import benniwr from '../src/assets/hd/benniwr.json';
import eisomarto from '../src/assets/hd/eisomarto.json';
import ironhide from '../src/assets/hd/ironhide.json';
import evsfan from '../src/assets/hd/evsfan.json';
import evshunt from '../src/assets/hd/evshunt.json';
import keenban from '../src/assets/hd/keenban.json';
import keenhunt from '../src/assets/hd/keenhunt.json';
import keenthai from '../src/assets/hd/keenthai.json';
import keenbear from '../src/assets/hd/keenbear.json';
import keentitan from '../src/assets/hd/keentitan.json';

const ART: Record<string, { clips: unknown }> = { urrbot, dss, benniwr, eisomarto, ironhide, evsfan, evshunt, keenban, keenhunt, keenthai, keenbear, keentitan };
const FOES = Object.keys(CHARACTERS).filter(c => CHARACTERS[c].grunt), CHIEFS = FOES.filter(c => CHARACTERS[c].boss && !c.startsWith('keen'));
const act = (char: string, move: string, gap: number, foe = 'kries') => { const m = createMatch([{ char, team: 1, cpu: false }, { char: foe, team: 0, cpu: false }], 3), [a, o] = m.fighters; for (let i = 0; i < 50; i++) step(m, {}); a.x = 600; o.x = 600 + gap; a.z = o.z = 90; a.face = 1; o.face = -1; a.mp = 999; a.state = 'move'; a.move = move; a.t = 0; return { m, a, o }; };

describe('the chiefs of stage 1', () => {
  it('there is one at the end of every stage, and all five wait in the hall', () => {
    expect(CHIEFS.sort()).toEqual(['benniwr', 'dss', 'eisomarto', 'ironhide', 'urrbot']); const last = STAGES.filter((_, i) => actOf(i) === 1).map(s => s.waves[s.waves.length - 1].one.filter(c => CHARACTERS[c].boss));
    expect(last.slice(0, 4)).toEqual([['ironhide'], ['urrbot'], ['dss'], ['benniwr']]); expect([...last[4]].sort()).toEqual(CHIEFS); expect(STAGES[4].waves[1].one[0]).toBe('eisomarto');
    for (const s of STAGES) expect(s.id === 'fort' || !!LOOKS[s.id], s.id).toBe(true); for (const p of ARENAS) expect(placeName(p).length).toBeGreaterThan(3);
  });
  it('every special can be felt', () => {
    for (const c of CHIEFS) for (const move of new Set([...Object.values(CHARACTERS[c].specials), 'slash1', 'slash2', 'slash3'])) {
      if (!CHARACTERS[c].moves[move]) continue;
      let felt = false; for (const gap of [40, 60, 120, 200]) { const { m, o } = act(c, move, gap), hp = o.hp; for (let i = 0; i < 90; i++) step(m, {}); if (o.hp < hp) felt = true; } expect(felt, `${c} ${move}`).toBe(true);
    }
  });
  it('the ice ball freezes everybody for a moment, chiefs too', () => {
    const { m, o } = act('urrbot', 'ball', 160); let iced = 0; for (let i = 0; i < 100; i++) { step(m, {}); if (o.state === 'dizzy' && o.iced) iced++; } expect(iced).toBeGreaterThan(30); expect(iced).toBeLessThan(50); expect(o.state).toBe('idle');
    const b = act('urrbot', 'ball', 160, 'dss'); b.o.team = 0; let cold = 0; for (let i = 0; i < 100; i++) { step(b.m, {}); if (b.o.state === 'dizzy') cold++; } expect(cold).toBeGreaterThan(30);
  });
  it('they have as much health as a hero when they come together, and more against more heroes', () => {
    const m = createStage([{ char: 'kries', team: 0, cpu: false }], 1, 4), full = bossHp(m, 'urrbot'); expect(full).toBeGreaterThan(700); m.stage!.wave = 4; for (const c of CHIEFS) expect(bossHp(m, c)).toBe(CHARACTERS.kries.hp);
    const two = createStage([{ char: 'kries', team: 0, cpu: false }, { char: 'jeth', team: 0, cpu: false }], 1, 1); expect(bossHp(two, 'urrbot')).toBeGreaterThan(CHARACTERS.urrbot.hp * 1.4);
  });
  const hall = () => { const m = createStage([{ char: 'kries', team: 0, cpu: false }], 1, 4), s = m.stage!; s.wave = 4; s.left = [...STAGES[4].waves[4].one]; s.gate = 2400; s.start = 0; s.go = false; m.fighters[0].x = 1800; return m; };
  it('in the hall all five stand there at once', () => {
    const m = hall(); let most = 0; for (let i = 0; i < 260; i++) { step(m, {}); m.fighters[0].hp = 500; most = Math.max(most, m.fighters.filter(f => CHARACTERS[f.char].boss && f.hp > 0).length); } expect(most).toBe(5); expect(new Set(m.fighters.filter(f => CHARACTERS[f.char].boss).map(f => f.char)).size).toBe(5);
  });
  it('below half his health a chief breaks out once, and can still be stopped by a blow', () => {
    const m = createStage([{ char: 'kries', team: 0, cpu: false }], 1, 1), s = m.stage!; s.wave = 5; s.left = ['urrbot']; s.gate = 2400; s.start = 0; s.go = false; m.fighters[0].x = 1800; let roars = 0; for (let i = 0; i < 400; i++) { step(m, {}); m.fighters[0].hp = 500; const b = m.fighters.find(f => f.char === 'urrbot'); if (i === 200) { expect(b!.rage).toBe(0); b!.hp = 300; } roars += m.events.filter(e => e.kind === 'rage').length; }
    const b = m.fighters.find(f => f.char === 'urrbot')!, k = m.fighters[0], struck = () => b.state === 'hurt'; expect(b.rage).toBe(2); expect(roars).toBe(1);
    b.cpu = false; b.state = 'idle'; b.y = 0; b.vx = b.vy = b.vz = 0; b.invuln = b.freeze = 0; k.state = 'move'; k.move = 'slash1'; k.t = 0; k.hits = {}; k.freeze = 0; k.y = 0; k.x = b.x - 40; k.z = b.z; k.face = 1; let hurt = false; for (let i = 0; i < 12; i++) { step(m, {}); if (struck()) hurt = true; } expect(hurt).toBe(true);
  });
  it('enemies never do what they have no drawings for', () => {
    for (const c of FOES) {
      const clips = ART[c].clips as Record<string, unknown[]>; const m = createMatch([{ char: c, team: 0, cpu: true }, { char: 'kries', team: 1, cpu: true }], 5), f = m.fighters[0];
      const look = (g: Fighter) => { for (const part of [0, 0.5]) { const [clip] = drawing(g, g.t + part, 3.3); expect(clips[clip], `${c} ${g.state} ${g.move} ${clip}`).toBeTruthy(); } };
      expect(clips.idle.length, c).toBe(12); expect(clips.walk.length, c).toBe(14); expect(clips.run.length, c).toBe(12);
      for (let i = 0; i < 2500; i++) { step(m, {}); f.hp = 400; m.fighters[1].hp = 400; look(f); }
      f.cpu = false; f.state = 'run'; f.t = 5; f.y = 0; for (let i = 0; i < 12; i++) { step(m, { 1: i % 3 ? Btn.right : Btn.right | Btn.defend }); expect(f.state).not.toBe('roll'); look(f); }
    }
  });
  it('stages 1-2 to 1-5 can be played to an end', () => {
    for (let n = 1; n < STAGES.length; n++) { let won = 0; for (let s = 1; s <= 3; s++) { const m = createStage(['kries', 'sjo', 'cragg'].map(char => ({ char, team: 0, cpu: true })), s, n); for (let i = 0; i < 20000 && m.winner === -1; i++) { const go = m.stage!.go; for (const f of m.fighters) if (!f.team) f.cpu = !go; step(m, go ? { 1: Btn.right, 2: Btn.right, 3: Btn.right } : {}); } expect(m.winner).not.toBe(-1); if (m.winner === 0) won++; } if (n < 4) expect(won, STAGES[n].name).toBeGreaterThan(0); } // the hall: all five at full strength, his wish, the computer does not survive it
  }, 240000);
});
