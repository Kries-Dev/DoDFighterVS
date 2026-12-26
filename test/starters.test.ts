import { expect, test } from 'vitest';
import { Coach, STARTERS } from '../src/combos';
import { CHARACTERS, HEROES } from '../src/sim/moves';
import { createMatch, practice, step } from '../src/sim/sim';
import { Btn } from '../src/sim/types';
/** Presses a combo the way a person does: the next step when the last one has landed. Returns what the coach has seen. */
function perform(char: string, line: string, gap = 72) {
  const m = createMatch([{ char: char === 'craggex' ? 'cragg' : char, team: 0, cpu: false }, { char: 'darthnox', team: 1, cpu: false }], 5); practice(m, 'stand', true); const [a, o] = m.fighters, coach = new Coach(), p = m.practice!, best: number[] = [0, 0, 0]; let freed = false, hit = false;
  if (char === 'craggex') a.char = 'craggex'; o.x = a.x + gap; for (let i = 0; i < 5; i++) step(m, {});
  const go = (b: number) => { step(m, { 1: b }); coach.tick(m, 1); coach.at.forEach((n, i) => { best[i] = Math.max(best[i], n); }); if (!p.over) hit = true; else if (hit) freed = true; };
  const steps = line.split(' ');
  for (const [k, s] of steps.entries()) {
    const was = p.over ? 0 : p.hits, toward = () => (o.x > a.x ? Btn.right : Btn.left); let mv = a.move, t = a.state === 'move' ? a.t : 0; const began = () => { const y = a.state === 'move' && (a.move !== mv || a.t < t); mv = a.move; t = a.t; return y; };
    let on = false; const seq = (list: number[], times: number) => { for (let r = 0; r < times && !on; r++) for (const b of list) { go(b); if (began()) { on = true; break; } } };
    if (s === 'A' || s === 'UA') seq([Btn.attack | (s === 'UA' ? Btn.up : 0), s === 'UA' ? Btn.up : 0, 0], 20);
    else if (s === 'rA') { for (let i = 0; i < 60 && a.state !== 'run'; i++) go(i % 2 ? 0 : toward()); for (let i = 0; i < 30 && !on; i++) { go(Math.abs(o.x - a.x) < 105 ? Btn.attack : 0); on = began(); } }
    else if (s === 'jA') { for (let i = 0; i < 40 && a.state !== 'air' && a.move !== 'follow'; i++) go((i % 3 ? 0 : Btn.jump) | toward()); for (let i = 0; i < 30 && !on; i++) { go(a.vy < 9 && i % 2 === 0 ? Btn.attack : 0); on = began(); } }
    else { const dir = { F: toward(), U: Btn.up, D: Btn.down, J: Btn.jump }[s[1]]!, name = CHARACTERS[char].specials[s]; for (let r = 0; r < 5 && !(on && a.move === name); r++) { on = false; seq([Btn.defend, 0, dir, 0, s[2] === 'A' ? Btn.attack : Btn.jump, 0, 0], 1); } }
    expect.soft(on, `${char}: ${line}, step ${k + 1}`).toBe(true); for (let i = 0; i < 46 && a.state === 'move' && !((p.over ? 0 : p.hits) > was); i++) go(0);
  }
  for (let i = 0; i < 40; i++) go(0); return { coach, best, freed, hit };
}
test('every starter works in practice and the coach sees it', () => {
  for (const id of [...HEROES, 'craggex', 'ironhide', 'urrbot', 'dss', 'benniwr', 'eisomarto', 'keentitan']) { expect(STARTERS[id]?.length, id).toBe(3); STARTERS[id].forEach((line, i) => { for (const gap of [48, 56, 72]) { const { coach, best } = perform(id, line, gap); expect.soft(coach.done[i], `${id}: ${line} got ${best[i]} of ${line.split(' ').length} at ${gap}`).toBe(true); } }); }
});
test('something else does not count', () => { const { coach } = perform('darthnox', 'A A DFA'); expect(coach.done).toEqual([false, false, false]); });
