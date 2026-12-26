import { CHARACTERS } from './sim/moves';
import type { Entry } from './sim/sim';
import { stats } from './stats';
import type { Practice } from './sim/types';
import { Action, ACTIONS, Input } from './view/input';
import { adminAct, adminPage, setup, type Test } from './admin';
import { isCode, LADDER, MAX, type Fill, type Room } from './net/room';
import { ACTS, actOf, startOf, STAGES } from './sim/stage';
import { FACES } from './faces';
import { STARTERS } from './combos';
import { ARENAS, placeName } from './view/scenes';
import type { Account } from './account/account';
import { accountPage, profilePage, rankedPage, type Ladder } from './account/pages';
import fortPic from './assets/ui/fort.webp?inline';
import streetPic from './assets/ui/street.webp?inline';
import arcticPic from './assets/ui/arctic.webp?inline';
import minePic from './assets/ui/mine.webp?inline';
import cafePic from './assets/ui/cafe.webp?inline';
import yardPic from './assets/ui/yard.webp?inline';
import villagePic from './assets/ui/village.webp?inline';
import cellsPic from './assets/ui/cells.webp?inline';
import barrPic from './assets/ui/barr.webp?inline';
import hallPic from './assets/ui/hall.webp?inline';

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const ROSTER: Record<string, { line: string; moves: Record<string, string>; hint: string }> = {
  darthnox: { line: 'Musketeer. Long reach, steady pressure.', hint: '', moves: { crescent: 'Crescent wave', lunge: 'Lunge', rising: 'Rising slash', cyclone: 'Cyclone', parry: 'Parry and counter' } },
  kries: { line: 'Fists, boots and a katana. Faster, and he leaves a shadow.', hint: 'Keep pressing attack for five hits. Void surge lifts whoever lies on the floor, once per fall, so you can go on. Hold up and press attack during them to launch, then keep pressing attack to follow. After any hit you can trade places with the shadow and go on from there. Defend while running, or Shadow rush, leaves a shadow for a moment. It repeats Void surge, Severed space and the end of Phantom flurry.', moves: { drawcut: 'Draw cut', rush: 'Shadow rush', surge: 'Void surge, hold to charge', severed: 'Severed space', flurry: 'Phantom flurry', swap: 'Trade places with the shadow' } },
  mathilde: { line: 'Jester with a staff. The fastest, but she breaks easily.', hint: 'Keep pressing attack for four hits; the second kick sends them up in front of you, so go on with a special. It does that once per combo. The flip kick also picks up whoever lies on the floor, once per fall. Press jump during Long staff to vault, attack in the air to launch, then jump again to follow.', moves: { extend: 'Long staff', toss: 'Staff that seeks', whirl: 'Whirling staff', twister: 'Card twister', double: 'Double that fights along', flipkick: 'Flip kick', dive: 'Dive' } },
  cod1eh: { line: 'Ninja. Stars from afar, a hidden blade up close.', hint: 'Attack throws a star when nobody is near; the third in a row knocks down. The rope leaves its victim dizzy when it is the first hit, so follow up.', moves: { fan: 'Three kunai', vanish: 'Smoke and gone', ropethrow: 'Rope pull', behind: 'Appear behind', izuna: 'Head-first drop' } },
  j4jc3: { line: 'Short, round and hard to stop. Slow, but every hit hurts.', hint: 'The third hit sends them straight up: press jump to go after them, then attack for the kick. The bodyguard takes his time, so call him first and keep them busy until he runs through. Fire breath sets them ablaze. Lightning picks up whoever lies on the floor, once per fall. Keep pressing attack during Hammer for up to three blows. Grabs go through a block.', moves: { headbutt: 'Headbutt', thunder: 'Lightning', grab: 'Giant swing', fire: 'Fire breath', hammer: 'Hammer', guard: 'Call the bodyguard' } },
  godschalk: { line: 'Pistol, gold and good manners. Keeps his distance and his friends alive.', hint: 'Five shots are free, after that each costs energy. He reloads after eight seconds without attacking. The second bullet knocks down. Up close, attack uses the gun as a club. The more enemies there are, the more skulls he sends. The hip throw goes through a block.', moves: { laser: 'Golden beam', chasers: 'Hunting skulls', hipgrab: 'Hip throw, grabs', milk: 'Milk, heals him', angels: 'Money angels, heal the team', coin: 'Coin that brings a safe', spin: 'Bullets all around' } },
  sjo: { line: 'Gentleman boxer who wrestles. No shots, but he punches straight through yours.', hint: 'Keep pressing attack for four hits; the uppercut sends them up. Press attack again during Tiger knee for a second one. The throw and the takedown go through a block. The throw leaves the enemy in the air for you, the takedown ends on the floor. The longer you wind up the turn punch, the harder it hits, up to three times, and a full one goes through a block.', moves: { mach: 'Mach punch, breaks shots', tiger: 'Tiger knee, again with attack', heave: 'Throw into the air', takedown: 'Takedown and fists', turn: 'Turn punch, hold jump to wind up', sway: 'Slip and flurry' } },
  jeth: { line: 'Wandering gardener with a long shovel. Slow swings, far reach, and the garden fights along.', hint: 'Every third carrot is a giant one with double damage. The line of soil stops under the first enemy it meets. Walk while you spin: nothing thrown can hit you. The caterpillar goes off after three and a half seconds, so keep them near it.', moves: { carrot: 'Carrot, the third is giant', furrow: 'Line of soil, then the vine', scoop: 'Shovel uppercut, launches', lariat: 'Shovel lariat, dodges shots', friend: 'Caterpillar with TNT' } },
  briefkees: { line: 'Businessman with a briefcase, far too big for his legs. His money makes him grow.', hint: 'The overhead smash sends them up behind you: press jump to go after them, then attack twice. It works once per combo. Money falls out of the briefcase when you throw it or land a heavy hit with it. Every bundle you pick up makes you 1% bigger and faster and your hits 1.5% harder, up to 20 bundles, and it lasts nine seconds after the last one. Payday turns all of it into health. The contract goes through a block. Shots pass through him during the takeover.', moves: { throwcase: 'Briefcase throw', overhead: 'Overhead smash, up and behind you', sign: 'Signed and stamped, grabs', takeover: 'Hostile takeover, steer up and down', deadline: 'Deadline, hold jump to charge', bonus: 'Payday, money into health', fired: "You're fired!" } },
  iamkaos: { line: 'Sorceress with staff and orb. She fights from afar in three elements, and every spell costs a lot.', hint: 'Fire burns, ice freezes and slows, lightning stuns for a moment, and her ball leaps over to a second enemy. The disc flies out, stays there and cuts everybody who stands in it: fire cuts three times as often, ice throws small discs, lightning is half as big again. A totem hits whoever stands where it comes up, and one of each element can stand at a time. The dragon totem breathes fire, the wolf sends a whirlwind, the bird calls lightning on the nearest enemy; two blows break it. In the time bubble enemies and their shots are slow, and you and your friends take 25% less damage. The jump to a friend gives you both a gift for ten seconds: fire 10% more damage, ice 10% less damage taken, lightning makes your hits hurt 30% more over time. Without a friend she jumps away and keeps the gift for herself.', moves: { ball: 'Elemental ball', totem: 'Totem: fire, whirlwind or thunder', disc: 'Disc that stays and cuts', bubble: 'Time bubble', warp: 'Jump to a friend, gift for both', turnover: 'Next element' } },
  cragg: { line: 'Quarryman in a mining suit, with a drill for a horn. The slowest and by far the toughest.', hint: 'His suit takes a few hits before anything stops him, and it is whole again when he is left alone for a moment. The pillar blocks the way and stops shots. Send them flying into it and they bounce off while it bursts, or smash it yourself: when it breaks it hurts enemies next to it. The shield swallows four shots from the front and pays you energy for each. With half your health gone you can shed the armor. It bursts off him, hurts everybody close, and Cragg EX has six moves of his own.', moves: { ram: 'Horn ram, into the wall', stomp: 'Shockwave', hornup: 'Horn upper, launches', skygrab: 'Sky slam, grabs', pillar: 'Earth pillar', shield: 'Earth shield, eats shots', shed: 'Shed the armor, at half health' } },
  craggex: { line: 'Cragg without the suit.', hint: 'Keep pressing attack for four hits. After the landslide, attack in the air grabs him by the leg and slams him down. The meteor also lifts enemies off the floor. He is much faster now, but nothing softens a blow anymore.', moves: { rush: 'Boulder rush', fault: 'Fault line', landslide: 'Landslide uppercut', meteor: 'Meteor dive', boulder: 'Rip out a boulder and throw it', suplex: 'Suplex, grabs' } },
};
const ids = Object.keys(ROSTER).filter(id => !CHARACTERS[id].form).sort((a, b) => CHARACTERS[a].name.localeCompare(CHARACTERS[b].name, 'en'));
const TITLES: Record<Action, string> = { up: 'Up', down: 'Down', left: 'Left', right: 'Right', attack: 'Attack', jump: 'Jump', defend: 'Defend' };
export type Mode = 'duel' | 'team2' | 'team' | 'local' | 'practice' | 'online' | 'ranked' | 'stage' | 'stage2';
const PICS: Record<string, string> = { fort: fortPic, yard: yardPic, cells: cellsPic, barr: barrPic, hall: hallPic, village: villagePic, street: streetPic, arctic: arcticPic, mine: minePic, cafe: cafePic };
const anyPlace = () => ARENAS[Math.floor(Math.random() * ARENAS.length)];
const WHY: Record<string, string> = { noladder: 'The ladder cannot be reached right now. Try again later.', login: 'Log in first, then look for a match.', twice: 'You are already in a ranked match somewhere else.', party: 'That team is full.', update: 'The game is being updated. Reload the page in a minute.', ranklost: 'The connection was lost. A ranked match you leave counts as a loss.', server: 'Something went wrong on the server. Try again.', nocode: 'There is no room with that code. Ask your friend to check it.', noserver: 'No connection. Online play does not work inside Claude: open the game on its own web page.', noway: 'Your friend was found, but the two of you could not be connected. One of you could try another network, such as a phone hotspot.', version: 'One of you has an older version. Both reload the page.', busy: 'They are in the middle of a fight. Try again when it is over.', full: 'That room is full.' };
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const remember = (k: string, v?: string) => { try { if (v === undefined) return localStorage.getItem(k) ?? ''; localStorage.setItem(k, v); } catch { /* not remembered */ } return v ?? ''; };
/** How good the computer is, his choice (2026-12-26): kept between visits. */
export const SKILLS = ['Beginner', 'Normal', 'Hard', 'Insane'];
export const skill = (): number => { const n = Number(remember('dod-skill-1') || 2); return n >= 0 && n < SKILLS.length ? n : 2; };
const skills = (now: number) => `<div class="row fill"><p>Computer</p>${SKILLS.map((t, n) => `<button data-do="skill" data-v="k${n}" aria-pressed="${now === n}">${t}</button>`).join('')}</div>`;
const FAR = 'dod-far-1';
/** How far somebody has come in stage mode, also with two players on one machine, which the profile does not count. */
export const reached = (n: number) => { if (n > (Number(remember(FAR)) || 0)) remember(FAR, String(n)); };
/** What the dummy does and whether energy runs out; kept from one practice to the next. */
export const drill: { does: Practice['does']; energy: boolean } = { does: 'stand', energy: true };

/** Main menu, fighter choice and controls. */
export class Menu {
  private armed = ''; private listed = 0;
  private together = false; private allies = Math.min(3, Number(remember('dod-allies-1')) || 0); private road = 1; private taps = 0; private page = 'main'; private mode: Mode = 'duel'; private picks: string[] = []; private shown = ids[0]; paused = false;
  constructor(private input: Input, private hooks: { account: Account; ranked: { find(mode: 'duel' | 'team', char: string, party: string): Promise<void>; stop(): void }; fight(entries: Entry[], practice: boolean, stage: number, where?: string, test?: Test): void; practising(): boolean; drill(): void; middle(): void; resume(): void; quit(): void; mine(): string[]; sound: { muted: boolean; music: boolean; unlock(): void; ui(what: 'move' | 'confirm' | 'back', click?: boolean): void }; pads(): void; online: { room: Room | null; host(name: string, char: string): Promise<void>; join(code: string, name: string, char: string): Promise<void>; begin(): void; leave(): void } }) {
    input.onLabels = () => this.draw();
    $('#menu').onclick = e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-do]'); if (!b) return; const d = b.dataset.do!, v = b.dataset.v ?? '';
      const look = b.hasAttribute('aria-pressed') || (d === 'pick' && v !== 'random' && this.armed !== v && matchMedia('(pointer:coarse)').matches);
      if (d !== 'back') hooks.sound.ui(look ? 'move' : d === 'quit' || v === 'stop' || v === 'leave' ? 'back' : 'confirm', true); this.act(d, v); };
    let over = ''; $('#menu').addEventListener('pointerover', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-do]'), id = b ? `${b.dataset.do}.${b.dataset.v ?? ''}` : ''; if (id && id !== over && e.pointerType === 'mouse') hooks.sound.ui('move'); over = id; });
    const look = (e: Event) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-do=pick]'); if (b && b.dataset.v !== this.shown && !(e.type === 'pointerover' && (e as PointerEvent).pointerType === 'touch')) { this.shown = b.dataset.v!; this.info(); } };
    $('#menu').onpointerover = look; $('#menu').addEventListener('focusin', look);
    $('#menu').addEventListener('input', e => { const i = e.target as HTMLInputElement; if (i.id === 'party') this.party = i.value = i.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); if (i.id === 'name') remember('dod-name-1', i.value); if (i.id === 'code') { i.value = i.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); this.code = i.value; } });
    $('#menu').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target as HTMLElement).id === 'code') this.act('join', ''); if (e.key === 'Enter' && (e.target as HTMLElement).id === 'word') this.login('login'); if (e.key === 'Enter' && (e.target as HTMLElement).id === 'nick') this.login('call'); });
    this.draw();
  }
  private code = /^#room-([a-z0-9]{4})$/i.exec(location.hash)?.[1].toUpperCase() ?? ''; private trouble = ''; private trying = ''; private char = Object.hasOwn(ROSTER, remember('dod-char-1')) ? remember('dod-char-1') : ids[0];
  /** Browsers stay silent until somebody clicks or presses a key. So the game asks for one, and the music comes with the menu. */
  title(then: () => void) {
    this.go('title'); const on = (e: Event) => {
      const k = e as KeyboardEvent; if (e.type === 'keydown' && (['Escape', 'Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(k.key) || k.ctrlKey || k.altKey || k.metaKey || /^F\d/.test(k.key))) { e.stopImmediatePropagation(); return; } // these do not count for the browser
      e.preventDefault(); e.stopImmediatePropagation(); removeEventListener('keydown', on, true); removeEventListener('click', on, true); this.hooks.sound.unlock(); this.hooks.sound.ui('confirm'); then();
    };
    addEventListener('keydown', on, true); addEventListener('click', on, true);
  }
  /** Somebody opened a friend's link. */
  get invited() { return !!this.code; }
  online(trouble = '') { this.trouble = trouble; this.trying = ''; this.mode = 'online'; this.go(this.hooks.online.room ? 'room' : 'online'); $('#menu').hidden = false; }
  /** Somebody logged in or out, or something was saved. */
  account() {
    const a = this.hooks.account; if (a.state === 'in' && a.name) remember('dod-name-1', a.name);
    if (this.open && (this.page === 'account' || this.page === 'profile')) { if (this.page === 'account' && a.state === 'in' && !(this.rename && (a.busy || a.trouble || a.name === this.rename))) { this.rename = ''; this.go('profile'); void this.fetchLadder(); } else if (this.page === 'profile' && (a.state === 'mail' || a.state === 'name')) this.go('account'); else this.draw(); }
    else if (this.open && !this.paused && this.page === 'main' && a.admin) this.draw();
  }
  // ---------------------------------------------------------------- the ladder
  private kind: 'duel' | 'team' = remember('dod-rank-1') === 'team' ? 'team' : 'duel'; private party = ''; private table: Ladder | null = null; private finding = false; private asked = 0; private own: Ladder['me'] = null;
  rankedPage(why = '') { this.trouble = why ? WHY[why] ?? why : ''; this.finding = false; this.mode = 'ranked'; this.go('ranked'); $('#menu').hidden = false; void this.fetchLadder(); }
  /** Something about the search has changed. */
  ranking() { if (this.page === 'ranked' && this.open) this.draw((document.activeElement as HTMLElement)?.dataset?.v ?? ''); }
  private async fetchLadder() {
    const n = ++this.asked, name = this.hooks.account.name, get = (p: string) => fetch(`${LADDER}/${p}`, { signal: AbortSignal.timeout(8000) }).then(r => { if (!r.ok) throw new Error(); return r.json(); });
    try { const [t, me] = await Promise.all([get('top'), name ? get(`player?name=${encodeURIComponent(name)}`) : null]); if (n === this.asked) { this.table = { ...t, me }; this.own = me; } } catch { if (n === this.asked) this.table = null; }
    if (n === this.asked && (this.page === 'ranked' || this.page === 'profile') && this.open) this.draw((document.activeElement as HTMLElement)?.dataset?.v ?? '');
  }
  private async find() {
    if (this.finding) return; const val = document.querySelector<HTMLInputElement>('#party')?.value ?? ''; this.party = val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); this.trouble = ''; this.finding = true; this.draw('stop');
    try { await this.hooks.ranked.find(this.kind, this.char, this.kind === 'team' ? this.party : ''); } catch (e) { if (this.finding) { this.finding = false; this.trouble = WHY[(e as Error).message] ?? WHY.noladder; } } if (this.page === 'ranked') this.draw('stop');
  }
  private mail = ''; private sure = false; private rename = ''; // the name somebody wants to get rid of
  private login(v: string) {
    const a = this.hooks.account, val = (q: string) => document.querySelector<HTMLInputElement>(q)?.value ?? ''; if (v === 'sure') { this.sure = true; this.draw(); return; }
    if (v === 'rename') { a.trouble = a.said = ''; this.rename = a.name; this.go('account'); return; }
    this.sure = false; const mail = this.mail = val('#mail') || this.mail, word = val('#word');
    void ({ login: () => a.login(mail, word), join: () => a.join(mail, word), google: () => a.google(), forgot: () => a.forgot(mail), again: () => a.again(), confirmed: () => a.confirmed(), call: () => { if (this.rename && val('#nick').trim() === this.rename) { this.rename = ''; this.go('profile'); return Promise.resolve(); } return a.call(val('#nick')); }, leave: () => a.leave(), erase: () => a.erase() } as Record<string, () => Promise<unknown>>)[v]?.();
  }
  /** The lobby changed: draw it again without taking the focus away. */
  lobby() { if (this.page === 'room' && this.open) { const f = (document.activeElement as HTMLElement)?.dataset?.v; this.draw(f || 'start'); } }
  private async connect(how: 'host' | 'join') {
    if (this.trying) return; const name = remember('dod-name-1') || 'Player'; if (how === 'join' && !isCode(this.code)) { this.trouble = 'A code has four letters or digits.'; this.draw(); return; }
    this.trouble = ''; this.trying = how === 'host' ? 'Opening a room' : 'Looking for your friend'; this.draw();
    try { await (how === 'host' ? this.hooks.online.host(name, this.char) : this.hooks.online.join(this.code, name, this.char)); if (how === 'host' && this.together) this.hooks.online.room?.setStage(startOf(this.road)); this.online(); } catch (e) { if (this.page === 'online') this.online(WHY[(e as Error).message] ?? WHY.noway); else this.trying = ''; }
  }
  get open() { return !$('#menu').hidden; }
  show(paused: boolean, admin = false) { this.paused = paused; this.go(admin && this.boss ? 'admin' : 'main'); $('#menu').hidden = false; }
  hide() { this.input.cancel(); $('#menu').hidden = true; }
  /** Admins only: with their own account, or in the private copy, which nobody else can open. */
  private get boss() { return this.hooks.account.admin || !/thedodclan|github\.io/.test(location.hostname); }
  /** A stage is there once the one before it is beaten. */
  private acts() { const far = Math.max(this.hooks.account.stats.far, Number(remember(FAR)) || 0); return ACTS.filter(a => far >= startOf(a)); }
  back() { if (this.page !== 'main' || this.paused) this.hooks.sound.ui('back'); if (this.page === 'place') { this.picks.pop(); this.go('pick'); return; } if (this.page === 'room') { this.hooks.online.leave(); this.online(); return; } if (this.page === 'pick' && this.mode === 'online') { this.go('room'); return; } if (this.page === 'pick' && this.mode === 'ranked') { this.go('ranked'); return; } if (this.page === 'account' && this.rename) { this.rename = ''; this.go('profile'); return; } if (this.page === 'ranked') { if (this.finding) { this.finding = false; this.hooks.ranked.stop(); } this.trouble = ''; } if (this.page === 'pick' && !this.picks.length && this.mode.startsWith('stage')) { this.go('stage'); return; } if (this.page === 'pick' && !this.picks.length && this.mode.startsWith('team')) { this.go('teams'); return; } if (this.page === 'main') { if (this.paused) this.hooks.resume(); } else if (this.page === 'pick' && this.picks.length) { this.picks.pop(); this.draw(); } else this.go('main'); }
  private go(p: string) { this.input.cancel(); this.armed = ''; this.page = p; this.draw(); $('#menu').scrollTop = 0; }
  private act(what: string, v: string) {
    const room = this.hooks.online.room;
    if (what === 'who') { this.listed = +v; this.draw(v); return; }
    // on a touch screen there is no hovering: the first tap shows somebody, the second one or the button chooses
    if (what === 'pick' && matchMedia('(pointer:coarse)').matches && v !== 'random' && this.armed !== v) { this.armed = this.shown = v; document.querySelectorAll('.cards button').forEach(b => b.classList.toggle('on', (b as HTMLElement).dataset.v === v)); this.info(); return; }
    if (what === 'online') { this.together = v === 'together'; this.mode = 'online'; this.trouble = ''; this.go('online'); }
    if (what === 'host' || what === 'join') { void this.connect(what); return; }
    if (what === 'begin') { this.hooks.online.begin(); return; }
    if (what === 'char') { this.go('pick'); return; }
    if (what === 'team' && room) { room.choose(room.me.char, 1 - room.me.team); this.draw('team'); }
    if (what === 'play' && room) { room.setStage(v === 'g0' ? -1 : startOf(Number(v.slice(1)))); this.draw(v); }
    if (what === 'tap' && !/thedodclan|github\.io/.test(location.hostname) && ++this.taps >= 5) { this.taps = 0; reached(startOf(ACTS[ACTS.length - 1])); this.draw(); } // only in the private copy: five taps on the title open everything
    if (what === 'allies') { this.allies = Number(v.slice(1)); remember('dod-allies-1', String(this.allies)); this.draw(v); }
    if (what === 'skill') { remember('dod-skill-1', v.slice(1)); if (this.page === 'room' && room) room.setLevel(Number(v.slice(1))); this.draw(v); }
    if (what === 'road') { this.road = Number(v.slice(1)); this.draw(v); }
    if (what === 'where' && room) { room.setPlace(v === 'random' ? anyPlace() : v); this.draw(v); }
    if (what === 'place') { remember('dod-place-1', v); this.fight(v === 'random' ? anyPlace() : v); return; }
    if (what === 'fill' && room) { room.setFill(v as Fill); this.draw(v); }
    if (what === 'share') { const url = `${location.href.split(/[?#]/)[0]}#room-${room?.code}`, b = $('[data-do=share]'); if (matchMedia('(pointer:coarse)').matches && navigator.share) navigator.share({ title: 'DoD Fighter', text: `Fight me in DoD Fighter. Room ${room?.code}`, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => { b.textContent = 'Copied'; }).catch(() => { b.textContent = url; }); return; }
    if (what === 'pick' && this.mode === 'online') { this.char = v === 'random' ? ids[Math.floor(Math.random() * ids.length)] : v; remember('dod-char-1', this.char); if (room) room.choose(this.char, room.me.team); this.go(room ? 'room' : 'online'); return; }
    if (what === 'pick' && this.mode === 'ranked') { this.char = v === 'random' ? ids[Math.floor(Math.random() * ids.length)] : v; remember('dod-char-1', this.char); this.go('ranked'); return; }
    if (what === 'mode') { this.mode = v as Mode; this.picks = []; this.go('pick'); }
    if (what === 'ranked') {
      if (v === 'open') this.rankedPage(); else if (v === 'find') void this.find(); else if (v === 'stop') { this.finding = false; this.hooks.ranked.stop(); this.draw('find'); } else if (v === 'char') { this.mode = 'ranked'; this.go('pick'); } else { this.kind = v as 'duel' | 'team'; remember('dod-rank-1', v); this.draw(v); } return;
    }
    if (what === 'admin') { if (!this.boss) return; const at = $('#menu').scrollTop; if (adminAct(v)) { const [us, them] = setup.teams, stage = setup.what === 'stage'; this.mode = setup.what === 'practice' ? 'practice' : 'duel'; this.hooks.fight([...us.map((char, i) => ({ char, team: 0, cpu: i > 0 })), ...(stage ? [] : (setup.what === 'practice' ? them.slice(0, 1) : them).map(char => ({ char, team: 1, cpu: true })))].filter(e => setup.what !== 'practice' || e.team || !e.cpu), setup.what === 'practice', stage ? setup.stage : -1, undefined, { place: setup.place, wave: stage ? setup.wave : 0, safe: setup.safe }); return; } this.draw(v.startsWith('slot') || v === 'off' ? `slot.${setup.side}.${setup.slot}` : v); $('#menu').scrollTop = at; return; }
    if (what === 'acc') { this.login(v); return; }
    if (what === 'page') { const a = this.hooks.account; this.sure = false; if (v === 'profile' || v === 'account') { a.trouble = a.said = ''; if (a.state === 'mail' || a.state === 'name') v = 'account'; } this.go(v); if (v === 'profile' && a.state === 'in') void this.fetchLadder(); }
    if (what === 'back') this.back();
    if (what === 'resume') this.hooks.resume();
    if (what === 'does') { drill.does = v as Practice['does']; this.hooks.drill(); this.draw(v); }
    if (what === 'energy') { drill.energy = v === 'endless'; this.hooks.drill(); this.draw(v); }
    if (what === 'middle') this.hooks.middle();
    if (what === 'quit') this.hooks.quit();
    if (what === 'pick') { this.picks.push(v === 'random' ? ids[Math.floor(Math.random() * ids.length)] : v); if (this.picks.length === (this.mode.startsWith('stage') ? this.players + this.allies : this.mode.startsWith('team') ? 1 : 2)) { if (this.mode.startsWith('stage')) this.fight(); else { this.go('place'); const last = remember('dod-place-1'); if (last) this.draw(last); } } else this.go('pick'); }
    if (what === 'key') { const [p, a] = v.split('.'), el = $(`[data-v="${v}"]`); document.querySelectorAll('.wait').forEach(o => o.classList.remove('wait')); this.input.rebind(+p, a as Action).then(() => { if (this.page === 'keys') this.draw(v); }); el.classList.add('wait'); el.textContent = 'Press a key'; }
    if (what === 'reset') { this.input.reset(); this.draw(); }
    if (what === 'sound') { this.hooks.sound.muted = !this.hooks.sound.muted; this.draw('sound'); }
    if (what === 'music') { this.hooks.sound.music = !this.hooks.sound.music; this.draw('music'); }
    if (what === 'pads') { pads.set(v); this.hooks.pads(); this.draw(v); }
  }
  /** Players on this device in stage mode; whoever is chosen after them is played by the computer. */
  private get players() { return this.mode === 'stage2' ? 2 : 1; }
  private fight(where = 'street') {
    const [me, foe] = this.picks;
    if (this.mode.startsWith('stage')) { this.hooks.fight(this.picks.map((char, i) => ({ char, team: 0, cpu: i >= this.players })), false, startOf(this.road)); return; }
    const side = this.mode === 'team2' ? 2 : 3;
    this.hooks.fight(this.mode.startsWith('team') ? Array.from({ length: side * 2 }, (_, i) => ({ char: ids[(ids.indexOf(me) + (i < side ? i * 2 : (i - side) * 2 + 1)) % ids.length], team: i < side ? 0 : 1, cpu: i !== 0 }))
      : [{ char: me, team: 0, cpu: false }, { char: foe, team: 1, cpu: this.mode !== 'local' }], this.mode === 'practice', -1, where);
  }
  /** What a key is called; on a touch screen the buttons are Defend, Jump and Attack. */
  private key1(p: number, a: Action) { return !p && matchMedia('(pointer:coarse)').matches ? ({ attack: 'A', jump: 'J', defend: 'D' } as Partial<Record<Action, string>>)[a] ?? this.input.label(p, a) : this.input.label(p, a); }
  private combo(p: number, code: string, face = 'right') {
    const a: Record<string, Action> = { D: 'defend', F: face as Action, U: 'up', A: 'attack', J: 'jump' };
    return [...code].map((c, i) => `<b>${this.key1(p, i === 1 && c === 'D' ? 'down' : a[c])}</b>`).join('');
  }
  private moves(id: string, p: number) { const c = CHARACTERS[id]; return '<ul class="moves">' + Object.entries(c.specials).filter(([, m], i, all) => all.findIndex(([, n]) => n === m) === i).map(([k, m]) => `<li><span>${this.combo(p, k)}</span>${ROSTER[id]?.moves[m] ?? m[0].toUpperCase() + m.slice(1).replace(/([A-Z0-9]+)/g, ' $1').toLowerCase()}</li>`).join('') + '</ul>'; }
  /** What the chosen fighter is good at, and how he looks in the fight. */
  private info() {
    const el = document.querySelector('#info'); if (!el) return; const id = this.shown;
    if (id === 'random' || !ROSTER[id]) { el.innerHTML = id === 'random' ? '<div class="model q">?</div><div class="stats"><h3>Random</h3></div>' : ''; return; }
    const s = stats(id), bar = (t: string, n: number) => `<li><span>${t}</span><u><i style="--n:${n}"></i></u><b>${n}</b></li>`;
    el.innerHTML = `<div class="stats"><h3>${CHARACTERS[id].name}</h3><ul>${bar('Power', s.power)}${bar('Vitality', s.vitality)}${bar('Speed', s.speed)}${bar('Range', s.range)}</ul>${this.armed === id ? `<button class="take" data-do="pick" data-v="${id}">Choose</button>` : ''}</div><div class="model" style="background-image:url(art/idle_${id}.webp)" role="img" aria-label="${CHARACTERS[id].name}"></div>`;
  }
  /** Easy combos to begin with; in practice every step lights up when it lands. */
  private starters(id: string, p: number) {
    const k = (a: Action) => `<b>${this.key1(p, a)}</b>`, step = (s: string) => (s === 'A' ? k('attack') : s === 'UA' ? k('up') + k('attack') : s === 'rA' ? k('right') + k('right') + k('attack') : s === 'jA' ? k('jump') + k('attack') : this.combo(p, s));
    return !STARTERS[id] ? '' : `<h4>Combos</h4><ol class="starters">${(STARTERS[id] ?? []).map(l => `<li>${l.split(' ').map(s => `<span>${step(s)}</span>`).join('')}</li>`).join('')}</ol>`;
  }
  /** The move list that stays on screen in practice. */
  sheet(id: string) { return this.moves(id, 0) + this.starters(id, 0); }
  private drillRows() {
    const row = (title: string, what: string, now: string, all: [string, string][]) => `<div class="row"><p>${title}</p>${all.map(([v, t]) => `<button data-do="${what}" data-v="${v}" aria-pressed="${v === now}">${t}</button>`).join('')}</div>`;
    return `<div class="drill">${row('Dummy', 'does', drill.does, [['stand', 'Stands still'], ['block', 'Blocks'], ['jump', 'Jumps'], ['fight', 'Fights back']])}${row('Energy', 'energy', drill.energy ? 'endless' : 'normal', [['endless', 'Never runs out'], ['normal', 'As in a fight']])}</div>`;
  }
  draw(focus = '') {
    const m = $('#menu'); m.className = 'on-' + this.page; const L = (a: Action) => `<b>${this.input.label(0, a)}</b>`, back = '<button class="back" data-do="back">Back</button>';
    if (this.page === 'main') m.innerHTML = `${this.paused ? '' : '<div class="moon"></div><img class="reaper" src="art/reaper.webp" alt=""><div class="embers">' + '<i></i>'.repeat(16) + '</div>'}<h1>${this.paused ? 'Paused' : 'Deities of Death <span>FIGHTER</span>'}</h1><nav>${this.paused ? '<button data-do="resume">Continue</button>' + (this.hooks.practising() ? '<button data-do="middle">Back to the middle</button><button data-do="mode" data-v="practice">Other fighters</button>' : '') + `<button data-do="page" data-v="moves">Move list</button><button data-do="page" data-v="keys">Controls</button><button data-do="quit">${this.hooks.online.room ? (this.hooks.online.room.ranked ? 'Give up, this counts as a loss' : this.hooks.online.room.host ? 'Back to the room, everybody' : 'Leave the room') : this.hooks.practising() ? 'Stop practice' : 'Stop this fight'}</button>`
      : '<button data-do="page" data-v="stage">Stage mode</button><button data-do="mode" data-v="duel">1 vs 1</button><button data-do="page" data-v="teams">Team games</button><button class="nokeys" data-do="mode" data-v="local">2 players</button><button data-do="online">Online</button><button data-do="ranked" data-v="open">Ranked</button><button data-do="mode" data-v="practice">Practice</button><button data-do="page" data-v="profile">Profile</button><button data-do="page" data-v="keys">Controls</button>' + (this.boss ? '<button data-do="page" data-v="admin">Admin</button>' : '')}</nav>${this.paused && this.hooks.practising() ? this.drillRows() : ''}
      <p class="hint keys">${L('left')}${L('right')}${L('up')}${L('down')} move, tap a side twice to run. ${L('attack')} attack ${L('jump')} jump ${L('defend')} defend. Esc pauses.</p>`;
    if (this.page === 'admin') { if (this.boss) m.innerHTML = back + adminPage(); else { this.go('main'); return; } }
    if (this.page === 'account') m.innerHTML = back + accountPage(this.hooks.account, { mail: this.mail, rename: !!this.rename });
    if (this.page === 'profile') m.innerHTML = back + profilePage(this.hooks.account, this.sure, this.own);
    if (this.page === 'ranked') m.innerHTML = back + rankedPage({ kind: this.kind, char: this.char, name: CHARACTERS[this.char].name, account: this.hooks.account, table: this.table, finding: this.finding, wait: this.finding ? this.hooks.online.room?.wait ?? null : null, party: this.party, trouble: this.trouble });
    if (this.page === 'title') m.innerHTML = `<div class="moon"></div><img class="reaper" src="art/reaper.webp" alt=""><div class="embers">${'<i></i>'.repeat(16)}</div><h1>Deities of Death <span>FIGHTER</span></h1><p class="press">${matchMedia('(pointer:coarse)').matches ? 'Tap to start' : 'Press any key'}</p>`;
    if (this.page === 'teams') m.innerHTML = `${back}<h2>Team games</h2><nav><button data-do="mode" data-v="team2">2 vs 2</button><button data-do="mode" data-v="team">3 vs 3</button></nav>`;
    if (this.page === 'stage') m.innerHTML = `${back}<h2 data-do="tap">${this.acts().length > 1 ? 'Stage mode' : 'Stage 1'}</h2><div class="row"${this.acts().length > 1 ? '' : ' hidden'}>${this.acts().map(a => `<button data-do="road" data-v="s${a}" aria-pressed="${this.road === a}">Stage ${a}</button>`).join('')}</div><ol class="road">${STAGES.filter((_, i) => actOf(i) === this.road).map(s => `<li><img src="${PICS[s.id]}" alt=""><span><small>${s.name}</small>${s.title}</span></li>`).join('')}</ol>
      <div class="row fill"><p>Computer allies</p>${[0, 1, 2, 3].map(n => `<button data-do="allies" data-v="a${n}" aria-pressed="${this.allies === n}">${n || 'None'}</button>`).join('')}</div>
      ${skills(skill())}
      <nav><button data-do="mode" data-v="stage">1 player</button><button class="nokeys" data-do="mode" data-v="stage2">2 players</button><button data-do="online" data-v="together">With friends online</button></nav>`;
    if (this.page === 'place') m.innerHTML = `${back}<h2>Choose the place</h2>${this.mode === 'local' ? '' : skills(skill())}<div class="places">${ARENAS.map(id => `<button data-do="place" data-v="${id}"><img src="${PICS[id]}" alt=""><span>${placeName(id)}</span></button>`).join('')}<button data-do="place" data-v="random"><i>?</i><span>Random</span></button></div>`;
    if (this.page === 'online') m.innerHTML = `${back}<h2>Online</h2><div class="join"><label>Your name <input id="name" maxlength="14" autocomplete="nickname" value="${esc(remember('dod-name-1'))}" placeholder="Player"></label>
      <div class="row"><button data-do="host" ${this.trying ? 'disabled' : ''}>Open a room</button></div>
      <label>Or enter a friend's code <input id="code" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${this.code}" placeholder="ABCD"></label>
      <div class="row"><button data-do="join" ${this.trying ? 'disabled' : ''}>Join</button></div></div>
      <p class="say" role="status">${this.trouble || (this.trying ? this.trying + '...' : '')}</p>`;
    const room = this.hooks.online.room;
    if (this.page === 'room' && room) {
      const side = (t: number) => `<ul class="side${t}"><li class="t">${room.stage >= 0 ? 'Together' : t ? 'Right' : 'Left'}</li>${room.players.filter(p => room.stage >= 0 || p.team === t).map(p => `<li${p.seat === room.seat ? ' class="me"' : ''}><img src="${FACES[p.char]}" alt=""><span><strong>${esc(p.name)}</strong>${CHARACTERS[p.char].name}${p.seat === 0 ? ', host' : p.ping ? `, ${p.ping} ms` : ''}</span></li>`).join('')}</ul>`;
      m.innerHTML = `${back.replace('Back', 'Leave the room')}<div class="code"><h2>Room ${room.code}</h2><div class="row"><button data-do="share" data-v="share">Send the link</button></div></div><div class="teams${room.stage >= 0 ? ' together' : ''}">${side(0)}${room.stage >= 0 ? '' : `<i>vs</i>${side(1)}`}</div>
        <div class="row"><button data-do="char" data-v="char">Other fighter</button>${room.stage >= 0 ? '' : '<button data-do="team" data-v="team">Other side</button>'}</div>
        ${room.host ? `<div class="row fill"><p>Play</p>${[0, ...this.acts()].map(a => `<button data-do="play" data-v="g${a}" aria-pressed="${(room.stage < 0 ? 0 : actOf(room.stage)) === a}">${a ? `Stage ${a}` : 'Fight'}</button>`).join('')}</div>${room.stage >= 0 ? '' : `<div class="row fill"><p>Place</p>${[...ARENAS, 'random'].map(id => `<button data-do="where" data-v="${id}" aria-pressed="${room.place === id}">${id === 'random' ? 'Random' : placeName(id)}</button>`).join('')}</div><div class="row fill"><p>Sides</p>${[['even', 'Equal'], ['two', '2 vs 2'], ['full', '3 vs 3']].map(([v, t]) => `<button data-do="fill" data-v="${v}" aria-pressed="${room.fill === v}">${t}</button>`).join('')}</div>`}${skills(room.level)}<nav><button data-do="begin" data-v="start">${room.stage >= 0 ? `Start stage ${actOf(room.stage)}` : 'Fight'}</button></nav>` : `<p class="say">${esc(room.players.find(p => p.seat === 0)?.name ?? 'The host')} starts ${room.stage >= 0 ? `stage ${actOf(room.stage)}` : `the fight on the ${placeName(room.place)}`}.</p>`}
        <p class="hint">${room.players.length < 2 ? 'Send the link or the code to your friends.' : `${room.players.length} of ${MAX} players.`}</p>`;
    }
    if (this.page === 'pick') {
      const n = this.mode === 'online' || this.mode === 'ranked' ? 0 : this.picks.length, title = this.mode.startsWith('stage') && n >= this.players ? (this.allies > 1 ? `Choose ally ${n - this.players + 1} of ${this.allies}` : 'Choose your ally') : this.mode === 'local' || this.mode === 'stage2' ? `Player ${n + 1}, choose your fighter` : n ? (this.mode === 'practice' ? 'Choose the dummy' : 'Choose your opponent') : 'Choose your fighter';
      m.innerHTML = `${back}<h2>${title}</h2><div class="cards">${ids.map(id => `<button data-do="pick" data-v="${id}"><img src="${FACES[id]}" alt=""><span>${CHARACTERS[id].name}</span></button>`).join('')}<button data-do="pick" data-v="random"><i>?</i><span>Random</span></button></div><div id="info"></div>`; this.info();
    }
    if (this.page === 'moves') {
      const all = this.hooks.mine(), n = Math.min(this.listed, all.length - 1), id = all[n] ?? ids[0], r = ROSTER[id];
      m.innerHTML = `${back}<h2>Move list</h2>${all.length > 1 ? `<div class="row">${all.map((c, i) => `<button data-do="who" data-v="${i}" aria-pressed="${i === n}">Player ${i + 1}: ${CHARACTERS[c].name}</button>`).join('')}</div>` : ''}<div class="list"><img src="${FACES[id]}" alt=""><div><h3>${CHARACTERS[id].name}</h3><p>${r?.line ?? ''}</p>${this.moves(id, n)}${this.starters(id, n)}${r?.hint ? `<p class="hint">${r.hint}</p>` : ''}</div></div>`;
    }
    if (this.page === 'keys') m.innerHTML = `${back}<h2>Controls</h2><div class="keys"><p>Click a key, then press the one you want. A key that is already taken trades places.</p>
      <table><thead><tr><th></th><th>Player 1</th><th>Player 2</th></tr></thead><tbody>${ACTIONS.map(a => `<tr><th>${TITLES[a]}</th>${[0, 1].map(p => `<td><button data-do="key" data-v="${p}.${a}" aria-label="${TITLES[a]}, player ${p + 1}">${this.input.label(p, a)}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="touchonly"><p>Buttons on the screen</p><div class="row">${[['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']].map(([v, t]) => `<button data-do="pads" data-v="${v}" aria-pressed="${pads.size === v}">${t}</button>`).join('')}<button data-do="pads" data-v="swap" aria-pressed="${pads.swap}">Stick on the right</button></div></div>
      <div class="row"><button class="keys" data-do="reset">Standard keys</button><button data-do="sound" data-v="sound" aria-pressed="${!this.hooks.sound.muted}">Sound ${this.hooks.sound.muted ? 'off' : 'on'}</button><button data-do="music" data-v="music" aria-pressed="${this.hooks.sound.music}">Music ${this.hooks.sound.music ? 'on' : 'off'}</button></div>
      <p class="hint">Gamepad: stick or cross to move, X or square attacks, A or cross jumps, B or circle defends. The first pad is player 1.</p>`;
    if (this.open && !(['online', 'account', 'ranked'].includes(this.page) && matchMedia('(pointer:coarse)').matches)) (focus ? m.querySelector<HTMLElement>(`[data-v="${focus}"]`) : m.querySelector<HTMLElement>('#code:placeholder-shown, .join button, [aria-pressed=true], .places button, nav button, .cards button, td button, .touchonly button'))?.focus({ preventScroll: true });
  }
  /** Arrow keys walk through the buttons by position; sideways counts from edge to edge, so a short word under a long one is straight below it. */
  key(e: KeyboardEvent) {
    if ((e.target as HTMLElement).tagName === 'INPUT' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (!d) return;
    e.preventDefault(); const at = document.activeElement?.getBoundingClientRect(), all = [...$('#menu').querySelectorAll<HTMLElement>('button, input')].filter(b => b.offsetParent); if (!at) return;
    let best: HTMLElement | null = null, score = 1e9; const cx = at.left + at.width / 2, cy = at.top + at.height / 2;
    for (const b of all) { if (b === document.activeElement) continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy, along = x * d[0] + y * d[1], mid = Math.abs(x * d[1]) + Math.abs(y * d[0]), off = Math.max(0, mid - (d[1] ? r.width + at.width : r.height + at.height) / 2), cost = along + off * 2.5 + mid * .15; if (along > 4 && cost < score) { score = cost; best = b; } }
    if (best) { best.focus(); this.hooks.sound.ui('move'); }
  }
}

/** Size and side of the touch buttons, remembered on this device. */
export const pads = {
  size: 'normal', swap: false,
  load() { try { const s = JSON.parse(localStorage.getItem('dod-pads-1') ?? '{}'); if (['small', 'normal', 'large'].includes(s.size)) this.size = s.size; this.swap = !!s.swap; } catch { /* defaults */ } this.apply(); },
  set(v: string) { if (v === 'swap') this.swap = !this.swap; else this.size = v; this.apply(); try { localStorage.setItem('dod-pads-1', JSON.stringify({ size: this.size, swap: this.swap })); } catch { /* not remembered */ } },
  apply() { const t = document.querySelector<HTMLElement>('#touch'); if (t) { t.style.setProperty('--s', { small: '.82', normal: '1', large: '1.24' }[this.size]!); t.classList.toggle('swap', this.swap); } },
};
