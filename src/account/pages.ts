import { CHARACTERS } from '../sim/moves';
import { STAGES } from '../sim/stage';
import { FACES } from '../faces';
import type { Account } from './account';
import { FEATS } from './record';

const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const time = (s: number) => (s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.floor(s / 60) % 60} min`), clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const rate = (w: number, g: number) => (g ? `${Math.round((w / g) * 100)}%` : '-');

export function accountPage(a: Account, typed: { mail: string }): string {
  const off = a.busy ? 'disabled' : '', say = `<p class="say" role="status">${a.trouble || a.said || (a.busy ? 'One moment...' : '')}</p>`;
  if (a.state === 'mail') return `<h2>Confirm your email</h2><p class="hint">We sent a mail to ${esc(a.email)}. Open the link in it, then come back here.</p><div class="row"><button data-do="acc" data-v="confirmed" ${off}>I opened the link</button><button data-do="acc" data-v="again" ${off}>Send it again</button><button data-do="acc" data-v="leave" ${off}>Log out</button></div>${say}`;
  if (a.state === 'name') return `<h2>Choose your name</h2><div class="join"><label>This is what other players see <input id="nick" maxlength="14" autocomplete="nickname" spellcheck="false"></label><div class="row"><button data-do="acc" data-v="call" ${off}>Take this name</button><button data-do="acc" data-v="leave" ${off}>Log out</button></div></div>${say}`;
  return `<h2>Log in</h2><div class="join"><label>Email <input id="mail" type="email" autocomplete="email" value="${esc(typed.mail)}"></label><label>Password <input id="word" type="password" autocomplete="current-password"></label>
    <div class="row"><button data-do="acc" data-v="login" ${off}>Log in</button><button data-do="acc" data-v="join" ${off}>Make an account</button></div><div class="row"><button data-do="acc" data-v="google" ${off}>Continue with Google</button><button data-do="acc" data-v="forgot" ${off}>Forgot password</button></div></div>${say}`;
}

export interface Place { place: number; r: number; g: number; w: number; peak: number; run: number; best: number; last: { won: number; by: number; at: number; vs: string[] }[] }
export interface Ladder { duel: { name: string; r: number; g: number; w: number }[]; team: { name: string; r: number; g: number; w: number }[]; waiting: { duel: number; team: number }; me: { duel: Place | null; team: Place | null } | null }
interface Ranked { kind: 'duel' | 'team'; char: string; name: string; account: Account; table: Ladder | null; finding: boolean; wait: { n: number; secs: number; party: string[] } | null; party: string; trouble: string }
const KINDS = { duel: '1 vs 1', team: 'Team games' };
export function rankedPage(o: Ranked): string {
  const inn = o.account.state === 'in', t = o.table, me = t?.me?.[o.kind], list = t?.[o.kind] ?? [], w = o.wait, others = (t?.waiting[o.kind] ?? 0);
  const look = !inn ? `<p class="hint">Ranked is for players with an account.</p><div class="row"><button data-do="page" data-v="account">Log in or make an account</button></div>`
    : o.finding ? `<p class="search">${w ? `Looking for opponents, ${clock(w.secs)}` : 'One moment...'}</p><p class="hint">${!w ? '' : o.kind === 'team' && o.party && w.party.length < 2 ? `Waiting for your friends. They choose Team games and fill in ${esc(o.party)}.` : `${o.kind === 'team' && w.party.length > 1 ? `Your team: ${w.party.map(esc).join(', ')}. ` : ''}${w.n === 1 ? 'You are the only one looking right now.' : `${w.n} players are looking.`}`}</p><div class="row"><button data-do="ranked" data-v="stop">Stop looking</button></div>`
    : `<div class="mine"><img src="${FACES[o.char]}" alt=""><div><strong>${o.name}</strong><div class="row"><button data-do="ranked" data-v="char">Other fighter</button></div></div></div>
      ${o.kind === 'team' ? `<label class="with">Playing with friends? All fill in the same word <input id="party" maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(o.party)}"></label>` : ''}<div class="row go"><button data-do="ranked" data-v="find">Find a match</button></div>${others ? `<p class="hint">${others === 1 ? '1 player is' : `${others} players are`} looking now.</p>` : ''}`;
  return `<h2>Ranked</h2><div class="row">${(['duel', 'team'] as const).map(k => `<button data-do="ranked" data-v="${k}" aria-pressed="${k === o.kind}" ${o.finding ? 'disabled' : ''}>${KINDS[k]}</button>`).join('')}</div><div class="rank"><section>${inn ? `<p class="points"><b>${me?.r ?? 1000}</b>${me ? `points, place ${me.place}` : 'points to start with'}</p>` : ''}${look}<p class="say" role="status">${o.trouble}</p>${me ? `<h3>Last matches</h3><ul class="last">${me.last.map(l => `<li class="${l.won === 1 ? 'won' : ''}"><b>${l.by >= 0 ? '+' : ''}${l.by}</b>${l.won === 1 ? 'Won' : l.won ? 'Draw' : 'Lost'} against ${l.vs.map(esc).join(', ')}</li>`).join('')}</ul>` : ''}</section>
    <section class="board">${!t ? '<p class="hint">The ladder cannot be reached right now.</p>' : list.length ? `<table><thead><tr><th></th><th>Player</th><th>Points</th><th>Won</th></tr></thead><tbody>${list.map((p, i) => `<tr${inn && p.name === o.account.name ? ' class="me"' : ''}><td>${i + 1}</td><td>${esc(p.name)}</td><td>${p.r}</td><td>${rate(p.w, p.g)} of ${p.g}</td></tr>`).join('')}</tbody></table>` : '<p class="hint">Nobody has played a ranked match yet. The first place is free.</p>'}</section></div>`;
}

export function profilePage(a: Account, sure: boolean, own: Ladder['me'] = null): string {
  const s = a.stats, off = a.busy ? 'disabled' : '', box = (n: string | number, t: string) => `<li><b>${n}</b>${t}</li>`, got = FEATS.filter(f => f[3](s) >= f[4]).length;
  const list = Object.entries(s.f).sort((x, y) => y[1].t - x[1].t), guest = a.state !== 'in';
  return `<h2>${guest ? 'Your record' : esc(a.name)}</h2>${guest ? `<p class="hint">Kept in this browser only. With an account it follows you everywhere.</p><div class="row"><button data-do="page" data-v="account">Log in or make an account</button></div>` : a.since ? `<p class="hint">Since ${new Date(a.since).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}
    <ul class="sums">${own?.duel && !guest ? box(own.duel.r, `Ranked 1 vs 1, place ${own.duel.place}`) + box(own.duel.peak, 'Highest, 1 vs 1') : ''}${own?.team && !guest ? box(own.team.r, `Ranked team games, place ${own.team.place}`) + box(own.team.peak, 'Highest, team games') : ''}${box(s.games, 'Fights')}${box(rate(s.wins - s.teamWins, s.games - s.teamGames), '1 vs 1 won')}${box(rate(s.teamWins, s.teamGames), 'Team games won')}${box(s.best, 'Best streak')}${box(rate(s.onWins, s.onGames), s.onGames ? `Won online, of ${s.onGames}` : 'Won online')}${box(s.hits, 'Longest combo')}${box(s.dmg, 'Most combo damage')}${box(s.kos, 'Knockouts')}${box(s.walls, 'Wall bounces')}${box(s.perfect, 'Perfect wins')}${box(s.far ? STAGES[Math.min(s.far, STAGES.length) - 1].name : '-', 'Furthest stage cleared')}${box(s.fast ? clock(s.fast) : '-', 'Fastest stage 1')}${box(time(s.secs), 'Played')}</ul>
    ${list.length ? `<h3>Fighters</h3><ul class="used">${list.map(([c, v]) => `<li><img src="${FACES[c]}" alt=""><span><strong>${CHARACTERS[c].name}</strong>${v.g ? `${v.g} ${v.g === 1 ? 'fight' : 'fights'}, ${rate(v.w, v.g)} won` : 'Stage mode'}</span><em>${time(v.t)}</em></li>`).join('')}</ul>` : ''}
    <h3>Achievements <small>${got} of ${FEATS.length}</small></h3><ul class="feats">${FEATS.map(([, name, how, at, need]) => { const n = Math.min(at(s), need); return `<li class="${n >= need ? 'got' : ''}"><strong>${name}</strong>${how}${n < need && need > 1 ? `<u><i style="--n:${(n / need) * 100}"></i></u><small>${n} of ${need}</small>` : ''}</li>`; }).join('')}</ul>
    ${guest ? '' : `<div class="row"><button data-do="acc" data-v="leave" ${off}>Log out</button><button data-do="acc" data-v="${sure ? 'erase' : 'sure'}" ${off}>${sure ? 'Yes, delete everything' : 'Delete my account'}</button></div>`}<p class="say" role="status">${a.trouble || a.said}</p>`;
}
