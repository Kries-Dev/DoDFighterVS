import { expect, test } from 'vitest';
import { cues, material } from '../src/view/cues';
import { CHARACTERS } from '../src/sim/moves';
import wanted from '../tools/sfx.json';
import type { Fighter, GameEvent } from '../src/sim/types';

const KINDS = ['swing', 'hit', 'block', 'break', 'knock', 'thud', 'jump', 'land', 'cast', 'parry', 'ko', 'step', 'nomp', 'wall', 'draw', 'burst', 'click', 'swap', 'tear', 'gun', 'dry', 'bolt', 'fire', 'beam', 'slam', 'heal', 'throw', 'whirl', 'rope', 'smoke', 'coin', 'whistle', 'grab'] as GameEvent['kind'][];
test('every sound a move asks for is on the list', () => {
  const known = new Set([...Object.keys(wanted), 'grab', 'step']); // these two are made in code
  for (const [char, c] of Object.entries(CHARACTERS)) for (const move of Object.keys(c.moves)) for (const kind of KINDS)
    for (const [name, vol = 1] of cues({ kind, x: 0, y: 0, z: 0, face: 1, power: 1, who: 1, with: `${char}:${move}` }, { char, move } as Fighter)) { expect(known, `${char} ${move} ${kind}`).toContain(name); expect(vol).toBeLessThanOrEqual(1.3); }
});
test('swords cut, staffs knock, hammers thump', () => {
  expect(material('darthnox:slash1')).toBe('blade'); expect(material('kries:slash1')).toBe('fist'); expect(material('kries:slash3')).toBe('blade');
  expect(material('mathilde:slash1')).toBe('wood'); expect(material('j4jc3:hammer')).toBe('heavy'); expect(material('star')).toBe('blade');
});
