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

export function profilePage(a: Account, sure: boolean): string {
  const s = a.stats, off = a.busy ? 'disabled' : '', box = (n: string | number, t: string) => `<li><b>${n}</b>${t}</li>`, got = FEATS.filter(f => f[3](s) >= f[4]).length;
  const list = Object.entries(s.f).sort((x, y) => y[1].t - x[1].t), guest = a.state !== 'in';
  return `<h2>${guest ? 'Your record' : esc(a.name)}</h2>${guest ? `<p class="hint">Kept in this browser only. With an account it follows you everywhere.</p><div class="row"><button data-do="page" data-v="account">Log in or make an account</button></div>` : a.since ? `<p class="hint">Since ${new Date(a.since).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}
    <ul class="sums">${box(s.games, 'Fights')}${box(rate(s.wins - s.teamWins, s.games - s.teamGames), '1 vs 1 won')}${box(rate(s.teamWins, s.teamGames), 'Team games won')}${box(s.best, 'Best streak')}${box(rate(s.onWins, s.onGames), s.onGames ? `Won online, of ${s.onGames}` : 'Won online')}${box(s.hits, 'Longest combo')}${box(s.dmg, 'Most combo damage')}${box(s.kos, 'Knockouts')}${box(s.walls, 'Wall bounces')}${box(s.perfect, 'Perfect wins')}${box(s.far ? STAGES[Math.min(s.far, STAGES.length) - 1].name : '-', 'Furthest stage cleared')}${box(s.fast ? clock(s.fast) : '-', 'Fastest stage 1')}${box(time(s.secs), 'Played')}</ul>
    ${list.length ? `<h3>Fighters</h3><ul class="used">${list.map(([c, v]) => `<li><img src="${FACES[c]}" alt=""><span><strong>${CHARACTERS[c].name}</strong>${v.g ? `${v.g} ${v.g === 1 ? 'fight' : 'fights'}, ${rate(v.w, v.g)} won` : 'Stage mode'}</span><em>${time(v.t)}</em></li>`).join('')}</ul>` : ''}
    <h3>Achievements <small>${got} of ${FEATS.length}</small></h3><ul class="feats">${FEATS.map(([, name, how, at, need]) => { const n = Math.min(at(s), need); return `<li class="${n >= need ? 'got' : ''}"><strong>${name}</strong>${how}${n < need && need > 1 ? `<u><i style="--n:${(n / need) * 100}"></i></u><small>${n} of ${need}</small>` : ''}</li>`; }).join('')}</ul>
    ${guest ? '' : `<div class="row"><button data-do="acc" data-v="leave" ${off}>Log out</button><button data-do="acc" data-v="${sure ? 'erase' : 'sure'}" ${off}>${sure ? 'Yes, delete everything' : 'Delete my account'}</button></div>`}<p class="say" role="status">${a.trouble || a.said}</p>`;
}
