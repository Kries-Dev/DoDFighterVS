import { CHARACTERS } from './sim/moves';
import { STAGES } from './sim/stage';
import { FACES } from './faces';
import { ARENAS, placeName } from './view/scenes';

// The testing room: any character on any side in any place, and any wave of any stage. Only on this device, and nothing of it counts.
/** Who may come in: account ids (Firebase uid). The first one is the account called Kries. */
export const ADMINS = ['aQYHEA25LtOCDfpNJN5o9hgg16D2'];
export interface Test { place: string; wave: number; safe: boolean }
export type What = 'fight' | 'practice' | 'stage';
export const setup = { what: 'fight' as What, stage: 0, wave: 0, place: 'street', safe: false, teams: [['kries'], ['eisomarto']] as [string[], string[]], side: 0, slot: 0 };
export const FULL = 4;

const all = Object.keys(CHARACTERS), by = (a: string, b: string) => CHARACTERS[a].name.localeCompare(CHARACTERS[b].name, 'en');
const GROUPS: [string, string[]][] = [['Fighters', all.filter(c => !CHARACTERS[c].grunt).sort(by)], ['Enemies', all.filter(c => CHARACTERS[c].grunt && !CHARACTERS[c].boss)], ['Bosses', all.filter(c => CHARACTERS[c].boss)]];
export const PLACES = [...ARENAS, ...STAGES.map(s => s.id)];

/** Returns true when the fight should begin. */
export function adminAct(v: string): boolean {
  const [k, a = '', b = ''] = v.split('.'), s = setup, team = s.teams[s.side];
  if (k === 'what') s.what = a as What; if (k === 'stage') { s.what = 'stage'; s.stage = +a; s.wave = Math.min(s.wave, STAGES[s.stage].waves.length - 1); } if (k === 'wave') s.wave = +a; if (k === 'place') s.place = a; if (k === 'safe') s.safe = !s.safe;
  if (k === 'slot') { s.side = +a; s.slot = +b; }
  if (k === 'char' && Object.hasOwn(CHARACTERS, a)) { if (s.slot >= team.length) { team.push(a); s.slot = team.length < FULL ? team.length : team.length - 1; } else team[s.slot] = a; }
  if (k === 'off' && team.length > 1) { team.splice(Math.min(s.slot, team.length - 1), 1); s.slot = Math.min(s.slot, team.length - 1); }
  if (s.what === 'stage' && s.side) { s.side = 0; s.slot = 0; }
  return k === 'go';
}

export function adminPage(): string {
  const s = setup, stage = s.what === 'stage', btn = (v: string, t: string, on: boolean) => `<button data-do="admin" data-v="${v}" aria-pressed="${on}">${t}</button>`, row = (t: string, l: string) => `<div class="row fill"><p>${t}</p>${l}</div>`;
  const side = (n: number) => `<ul class="side${n}"><li class="t">${n ? 'Against' : 'You'}</li><li class="slots">${s.teams[n].map((c, i) => `<button data-do="admin" data-v="slot.${n}.${i}" aria-pressed="${s.side === n && s.slot === i}"><img src="${FACES[c]}" alt=""><span>${CHARACTERS[c].name}</span></button>`).join('')}${s.teams[n].length < FULL ? `<button data-do="admin" data-v="slot.${n}.${s.teams[n].length}" aria-pressed="${s.side === n && s.slot === s.teams[n].length}" aria-label="One more"><i>+</i></button>` : ''}</li></ul>`;
  return `<h2>Admin</h2>
    ${row('Play', btn('what.fight', 'Fight', s.what === 'fight') + btn('what.practice', 'Practice', s.what === 'practice') + STAGES.map((g, i) => btn(`stage.${i}`, g.name, stage && s.stage === i)).join(''))}
    ${stage ? row('Wave', STAGES[s.stage].waves.map((w, i) => btn(`wave.${i}`, `${i + 1}${w.one.some(c => CHARACTERS[c].boss) ? ', boss' : ''}`, s.wave === i)).join('')) : row('Place', PLACES.map(p => btn(`place.${p}`, placeName(p), s.place === p)).join(''))}
    ${row('Health', btn('safe', 'You cannot lose', s.safe))}
    <div class="teams${stage ? ' together' : ''}">${side(0)}${stage ? '' : `<i>vs</i>${side(1)}`}</div>
    <div class="row"><button class="go" data-do="admin" data-v="go">Start</button><button data-do="admin" data-v="off" ${s.teams[s.side].length < 2 ? 'disabled' : ''}>Take this one out</button></div>
    ${GROUPS.map(([t, l]) => `<h3>${t}</h3><div class="cards">${l.map(c => `<button data-do="admin" data-v="char.${c}"${s.teams[s.side][s.slot] === c ? ' class="on"' : ''}><img src="${FACES[c]}" alt=""><span>${CHARACTERS[c].name}</span></button>`).join('')}</div>`).join('')}`;
}
