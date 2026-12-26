import type { Fighter, GameEvent } from '../sim/types';

/** name of the recording, volume, speed, delay in seconds */
export type Cue = [name: string, vol?: number, rate?: number, delay?: number];

const WOMEN = ['mathilde', 'iamkaos'];
const voice = (f: Fighter | undefined, what: 'effort' | 'hurt'): string => !f ? `${what}_m` : WOMEN.includes(f.char) ? `${what}_f` : `${what}_m`;
/** J4Jc3 is a deep little barrel; everybody has his own height of voice. */
const PITCH: Record<string, number> = { darthnox: 1, kries: 0.94, mathilde: 1, cod1eh: 1.1, j4jc3: 0.82, godschalk: 1.03, sjo: 0.98, jeth: 0.9, cragg: 0.78, craggex: 0.76, evsfan: 1.08, evshunt: 0.92, ironhide: 0.72, urrbot: 0.84, dss: 1.02, benniwr: 0.96, eisomarto: 0.9, keenban: 1, keenhunt: 1.06, keenthai: 1.12, keenbear: 0.74, keentitan: 0.7, briefkees: 0.74, iamkaos: 0.9 };
const FISTS = ['slash1', 'slash2', 'slash3', 'launch', 'air1', 'air2', 'air3', 'runSlash', 'airSlash', 'dashSlash'].map(m => `kries:${m}`);
const BLADES = ['cut', 'sphere', 'cross', 'rift', 'crescent', 'star', 'kunai', 'arrow', 'gilt', 'dagger', 'edge', 'knife', 'iceball', 'icicle', 'bigicicle', 'kblast1', 'kball1', 'kmini', 'kdisc0', 'kdisc1', 'kdisc2'];
const TICKING = ['flame', 'beam', 'sphere', 'cut', 'ray', 'kdisc0', 'kdisc1', 'kdisc2', 'ktotem0', 'kmini', 'spike'];

/** What a blow or shot is made of. */
export function material(how: string): 'blade' | 'wood' | 'heavy' | 'fist' {
  const [char, move] = how.split(':');
  if (!move) return BLADES.includes(char) ? 'blade' : char === 'pole' || char === 'staff' ? 'wood' : char === 'bullet' || char === 'slug' || char === 'carrot' || char === 'vine' ? 'fist' : 'heavy';
  if (char === 'darthnox' || char === 'ironhide' || (char === 'kries' && !FISTS.includes(how)) || move === 'behind' || how === 'eisomarto:blade') return 'blade';
  if (char === 'mathilde' || char === 'jeth' || char === 'iamkaos') return move === 'slash3' || move === 'scoop' ? 'heavy' : 'wood';
  return char === 'j4jc3' || char === 'cragg' || char === 'keenbear' || char === 'keentitan' || (char === 'briefkees' && move !== 'slash1') || how === 'craggex:slash4' || how === 'craggex:runSlash' || how === 'craggex:landslide' || how === 'sjo:mach' || how === 'sjo:turn' || how === 'sjo:runSlash' ? 'heavy' : 'fist';
}
const swish = (f?: Fighter): Cue => {
  const m = material(`${f?.char}:${f?.move}`);
  return m === 'blade' ? ['swish_blade', 0.55] : m === 'wood' ? ['swish_staff', 0.6] : ['swish_fist', 0.6, m === 'heavy' ? 0.8 : 1];
};
const BLOW = { blade: 'hit_blade', wood: 'hit_wood', heavy: 'hit_heavy', fist: 'hit_fist' };

/** Which recordings belong to something that happened. An empty list means silence on purpose. */
export function cues(e: GameEvent, f?: Fighter): Cue[] {
  const pitch = f ? PITCH[f.char] ?? 1 : 1, how = e.with ?? '', m = material(how);
  const big = Math.min(1.25, 0.8 + e.power * 0.12);
  switch (e.kind) {
    case 'swing': { if (f?.move === 'crescent') return [['wave', 0.9]]; const third = (f?.move === 'slash3' && f.char !== 'sjo' && f.char !== 'craggex') || f?.move === 'slash4' && (f.char === 'sjo' || f.char === 'craggex') || f?.move === 'slash5' || f?.move === 'launch' || f?.move === 'air3' || f?.move === 'runSlash' || f?.move === 'dashSlash'; return third ? [swish(f), [voice(f, 'effort'), 0.4, pitch]] : [swish(f)]; }
    case 'hit': return TICKING.includes(how) ? [[BLOW[m], 0.35, 1.2]] : [[BLOW[m], 0.8]];
    case 'knock': return [[BLOW[m], big], ['hit_heavy', 0.7, 0.9], [voice(f, 'hurt'), 0.5, pitch, 0.05]];
    case 'block': return m === 'blade' ? [['guard_blade', 0.55]] : [['guard', 0.6]];
    case 'break': return [['guard_break', 0.9]];
    case 'parry': return [['guard_blade', 1, 1.05], ['guard_break', 0.4, 1.3]];
    case 'draw': return [['draw', 0.5]];
    case 'click': return f?.char === 'godschalk' ? [['reload', 0.7]] : [['sheathe', 0.4]];
    case 'cast': return [[voice(f, 'effort'), 0.55, pitch]];
    case 'wall': return [['slam', 0.8, 1.15], ['fall', 0.8]];
    case 'thud': return [['fall', Math.min(1, 0.45 + e.power * 0.25)]];
    case 'burst': return [['dark', 0.7 + e.power * 0.12, 1.12 - e.power * 0.1]];
    case 'tear': return [['tear', 0.85]];
    case 'swap': return [['blink', 0.55]];
    case 'gun': return [['gun', 0.75]];
    case 'dry': return [['empty', 0.6]];
    case 'kick': return [['hit_fist', 1, 0.62], ['throw', 0.8, 0.8]];
    case 'throw': return f?.char === 'mathilde' ? [['swish_staff', 0.8, 0.85]] : [['throw', 0.7]];
    case 'whirl': return [['wind', 0.8]];
    case 'bolt': return e.power < 1 ? [['thunder', 0.45, 1.5, 0.18]] : [['thunder', 1]];
    case 'fire': return f?.char === 'godschalk' ? [['skull', 0.8]] : [['fire', 0.9]];
    case 'beam': return [['laser', 0.8]];
    case 'slam': return f?.char === 'godschalk' && e.power >= 1 ? [['safe', 1]] : [['slam', 0.55 + Math.min(2, e.power) * 0.22]];
    case 'heal': return f?.move === 'milk' ? [['drink', 0.9], ['heal', 0.5, 1, 0.35]] : [['heal', 0.6]];
    case 'rope': return [['whip', 0.7]];
    case 'smoke': return [['smoke', 0.8]];
    case 'coin': return [['coin', 0.7]];
    case 'whistle': return [['whistle', 0.7]];
    case 'mach': return [['wind', 0.7, 1.35], ['throw', 0.8, 0.8]];
    case 'grab': return [['grab', 0.8]];
    case 'ko': return [[f && WOMEN.includes(f.char) ? 'ko_f' : 'ko', 0.9, pitch], ['hit_heavy', 1.1, 0.75]];
    case 'jump': return [['swish_fist', 0.2, 1.2]];
    case 'land': return [['step', 0.4, 0.85]];
    case 'step': return [['step', 0.22]];
    case 'dig': return [['fall', 0.6, 1.25], ['swish_staff', 0.5, 0.8]];
    case 'pull': return [['grab', 0.7, 1.2], ['step', 0.7, 0.8]];
    case 'vine': return [['whip', 0.9, 0.85], ['fall', 0.7, 1.1]];
    case 'boom': return [['thunder', 0.7, 1.25], ['slam', 1, 0.9], ['fire', 0.7]];
    case 'rise': return [['slam', 0.7 * e.power, 0.8], ['fall', 0.8, 0.7]];
    case 'rock': return [['hit_wood', 0.6, 0.6], ['fall', 0.4, 1.3]];
    case 'crumble': return [['fall', 0.5 + e.power * 0.5, 0.75], ['guard_break', 0.35 * e.power, 0.6], ...(e.power >= 1 ? [['slam', 0.9, 1.1] as Cue] : [])];
    case 'absorb': return [['guard', 0.7, 0.7], ['hit_wood', 0.4, 0.7]];
    case 'rage': return [['ko', 1, 0.5], ['fire', 0.6, 0.55], ['slam', 0.5, 0.8]];
    case 'roar': return [['ko', 0.8, 0.62], ['fire', 0.35, 0.7]];
    case 'shed': return [['guard_break', 1, 0.75], ['slam', 1, 0.85], ['guard_blade', 0.6, 0.6, 0.12]];
    case 'frost': return [['guard_blade', 0.45, 1.5], ['smoke', 0.4, 1.4]];
    case 'frozen': return [['guard_break', 0.6, 1.5], ['guard_blade', 0.5, 1.7]];
    case 'thaw': return [['guard_break', 0.8, 1.35]];
    case 'cash': return [['coin', 0.55, 1.15]];
    case 'spill': return [['coin', 0.4, 0.8], ['swish_staff', 0.35, 1.4]];
    case 'jolt': return [['thunder', 0.35, 1.9]];
    case 'burn': return [];
    case 'element': return [['blink', 0.5, 1.35], [e.power === 1 ? 'fire' : e.power === 2 ? 'guard_blade' : 'thunder', e.power === 1 ? 0.4 : e.power === 2 ? 0.4 : 0.28, e.power === 2 ? 1.6 : 1.5]];
    case 'gift': return [['heal', 0.55, 1.15]];
    case 'bubble': return e.power < 1 ? [['blink', 0.35, 0.7]] : [['dark', 0.7, 1.5], ['heal', 0.35, 0.6]];
    case 'warp': return [['blink', 0.7, 1.1]];
    case 'spit': return e.power === 1 ? [['smoke', 0.45, 1.7], ['swish_staff', 0.4, 1.25]] : e.power === 2 ? [['draw', 0.4, 1.7], ['swish_blade', 0.35, 1.5]] : [['blink', 0.5, 1.8], ['swish_staff', 0.35, 1.5]];
    case 'topple': return [['fall', 0.8, 0.85], ['hit_wood', 0.7, 0.7]];
    case 'nomp': return [['empty', 0.3, 0.7]];
  }
}
