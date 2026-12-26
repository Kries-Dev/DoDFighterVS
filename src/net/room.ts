import { Peer, type DataConnection, type PeerOptions } from 'peerjs';
import { createMatch, createStage, type Entry } from '../sim/sim';
import { actOf, startOf, STAGES } from '../sim/stage';
import { HEROES } from '../sim/moves';
import type { GameEvent, Match } from '../sim/types';
import { Rollback } from './rollback';

/** A room of friends. The host's browser is the middle: everybody connects to it directly and it passes buttons on.
 *  A public PeerJS server only introduces the browsers to each other; nothing of the match goes through it. */
export interface Guest { seat: number; name: string; char: string; team: number; ping: number; ready: boolean }
/** What the referee says at the end of a ranked match. */
export interface Outcome { winner: number; why: string; who: { seat: number; from: number; to: number }[] }
/** Where the referee is: beside the page on our own address, otherwise there all the same. */
export const REFEREE = (() => { const t = /[?&]ref=(\d+)/.exec(globalThis.location?.search ?? ''); return t && ['127.0.0.1', 'localhost'].includes(location.hostname) ? `127.0.0.1:${t[1]}` : 'fighter.thedodclan.com'; })();
const local = REFEREE.startsWith('127.'); export const LADDER = `${local ? 'http' : 'https'}://${REFEREE}/ladder`;
type Link = Pick<DataConnection, 'send' | 'close' | 'open'>;
type Msg = Record<string, unknown> & { t: string };
export const MAX = 6;
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PREFIX = 'dodfightervs-';
declare const __BUILD__: string;
export const isCode = (s: string) => new RegExp(`^[${LETTERS}]{4}$`).test(s);
const levelOf = (v: unknown) => (Number(v) >= 0 && Number(v) <= 3 ? Math.floor(Number(v)) : 1);
const cleanName = (s: unknown) => String(s ?? '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 14) || 'Player';
const testServer = (): PeerOptions => { const p = /[?&]peer=(\d+)/.exec(location.search); return p && location.hostname === '127.0.0.1' ? { host: '127.0.0.1', port: +p[1], path: '/' } : {}; };

/** How large the sides are at least: as many as there are players, two or three. */
export type Fill = 'even' | 'two' | 'full';
export class Room {
  code = ''; seat = 0; players: Guest[] = []; fill: Fill = 'even'; stage = -1; place = 'street'; level = 1; game: Rollback | null = null; playing = false; going = false;
  private peer!: Peer; private links = new Map<number, Link>(); private sums = new Map<number, number>(); private order: number[] = [];
  private beat = 0; private heard = new Map<number, number>(); private ahead = 0; private closed = false; private loaded = new Set<number>(); private fixedAt = 0;
  get host() { return this.seat === 0; }
  get me() { return this.players.find(p => p.seat === this.seat)!; }

  /** changed: the lobby looks different; begin: load these fighters, then call ready(); go: play; end: back to the lobby; lost: it is over. */
  constructor(private hooks: { changed(): void; begin(entries: Entry[]): void; go(): void; end(): void; lost(why: string): void; note(text: string): void }) {}

  open(name: string, char: string, tries = 0): Promise<void> {
    this.seat = 0; this.code = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => LETTERS[b % 32]).join('');
    return new Promise((yes, no) => {
      this.peer = new Peer(PREFIX + this.code, { debug: 0, ...testServer() }); const late = setTimeout(() => { this.close(); no(new Error('noserver')); }, 12000);
      this.peer.on('open', () => { clearTimeout(late); this.players = [{ seat: 0, name: cleanName(name), char, team: 0, ping: 0, ready: true }]; this.start(); yes(); });
      this.peer.on('error', e => { if (e.type === 'unavailable-id' && tries < 5) { clearTimeout(late); this.peer.destroy(); this.open(name, char, tries + 1).then(yes, no); return; } if (!this.players.length) { clearTimeout(late); this.close(); no(new Error('noserver')); } });
      this.peer.on('disconnected', () => { if (!this.closed && this.players.length) setTimeout(() => { if (!this.closed && !this.peer.destroyed) this.peer.reconnect(); }, 2000); });
      this.peer.on('connection', c => this.welcome(c));
    });
  }
  join(code: string, name: string, char: string): Promise<void> {
    this.code = code; this.seat = -1;
    return new Promise((yes, no) => {
      const fail = (why: string) => { clearTimeout(late); if (!this.closed) { this.close(); no(new Error(why)); } }, late = setTimeout(() => fail(met ? 'noway' : 'noserver'), 20000); let met = false;
      this.peer = new Peer({ debug: 0, ...testServer() });
      this.peer.on('error', e => { if (this.seat < 0) fail(e.type === 'peer-unavailable' ? 'nocode' : 'noserver'); });
      this.peer.on('open', () => {
        met = true; const c = this.peer.connect(PREFIX + code, { reliable: false, serialization: 'json' }); this.links.set(0, c);
        c.on('open', () => c.send({ t: 'hi', name: cleanName(name), char, build: __BUILD__ }));
        c.on('data', d => { const m = d as Msg; if (m?.t === 'no') fail(String(m.why)); else if (m?.t === 'seat') { this.seat = Number(m.seat); this.start(); } else if (this.seat > 0) { this.fromHost(m); if (this.me) { clearTimeout(late); yes(); } } }); // in once the host has told who is here
        c.on('close', () => { if (this.seat > 0) this.end('The host has left.'); else fail('noway'); });
      });
    });
  }
  /** Ranked: the referee finds the others, passes the buttons on and decides. For a browser it is like a host who does not play. */
  ranked: 'duel' | 'team' | null = null; wait: { n: number; secs: number; party: string[] } | null = null; outcome: Outcome | null = null;
  rank(mode: 'duel' | 'team', char: string, token: string, party: string): Promise<void> {
    this.ranked = mode; this.seat = -1; let ws: WebSocket;
    return new Promise((yes, no) => {
      const fail = (why: string) => { clearTimeout(late); if (this.closed) return; const was = this.wait; this.close(); if (was) this.hooks.lost(why); else no(new Error(why)); }, late = setTimeout(() => fail('noladder'), 15000);
      try { ws = new WebSocket(`${local ? 'ws' : 'wss'}://${REFEREE}/ladder/play`); } catch { fail('noladder'); return; }
      const link: Link = { get open() { return ws.readyState === 1; }, send: (m: unknown) => { ws.send(JSON.stringify(m)); }, close: () => ws.close() }; this.links.set(0, link);
      ws.onopen = () => { ws.send(JSON.stringify({ t: 'hi', mode, char, token, party, build: __BUILD__ })); this.start(); };
      ws.onmessage = e => {
        let m: Msg; try { m = JSON.parse(e.data); } catch { return; } this.heard.set(0, performance.now());
        if (m.t === 'no') fail(String(m.why)); else if (m.t === 'wait') { clearTimeout(late); this.wait = { n: Number(m.n) || 0, secs: Number(m.secs) || 0, party: ((m.party as string[]) ?? []).map(cleanName) }; yes(); this.hooks.changed(); }
        else if (m.t === 'seat') { this.seat = Number(m.seat); yes(); clearTimeout(late); this.wait ??= { n: 0, secs: 0, party: [] }; }
        else if (m.t === 'pace') this.ahead += ((Number(m.a) || 0) - this.ahead) * 0.3;
        else if (m.t === 'result') { this.outcome = { winner: Number(m.winner), why: String(m.why), who: m.who as Outcome['who'] }; this.hooks.changed(); }
        else if (m.t === 'out') this.hooks.note('Your connection was too slow'); else if (this.seat > 0 || m.t === 'ping') this.fromHost(m);
      };
      ws.onclose = () => { if (this.closed) return; if (!this.outcome) { if (this.playing) this.end('ranklost'); else fail('noladder'); return; }
        clearInterval(this.beat); this.order.forEach((s, i) => { if (s !== this.seat) this.game?.leave(i); }); }; // the match is decided; what is left of it plays out here
    });
  }
  private start() { this.heard.clear(); this.beat = window.setInterval(() => this.pulse(), 500); }
  close() { if (this.closed) return; this.closed = true; clearInterval(this.beat); for (const c of this.links.values()) c.close(); const p = this.peer; setTimeout(() => p?.destroy(), 200); }
  private end(why: string) { if (this.closed) return; this.close(); this.hooks.lost(why); }

  // ---------------------------------------------------------------- the host
  private welcome(c: DataConnection) {
    let seat = 0; const refuse = (why: string) => { c.send({ t: 'no', why }); setTimeout(() => c.close(), 800); };
    c.on('data', d => {
      const m = d as Msg; if (!m || typeof m.t !== 'string') return;
      if (seat) { this.heard.set(seat, performance.now()); this.fromGuest(seat, m); return; }
      if (m.t !== 'hi') return;
      if (m.build !== __BUILD__) return refuse('version'); if (this.playing) return refuse('busy'); if (this.players.length >= MAX) return refuse('full');
      seat = 1; while (this.players.some(p => p.seat === seat)) seat++;
      const zero = this.players.filter(p => p.team === 0).length; this.links.set(seat, c); this.heard.set(seat, performance.now());
      this.players.push({ seat, name: cleanName(m.name), char: this.known(m.char), team: zero > this.players.length - zero ? 1 : 0, ping: 0, ready: false });
      c.send({ t: 'seat', seat }); this.hooks.note(`${this.players[this.players.length - 1].name} is here`); this.lobby();
    });
    c.on('close', () => { if (seat) this.gone(seat); });
  }
  private known(c: unknown) { return typeof c === 'string' && HEROES.includes(c) ? c : 'darthnox'; }
  private gone(seat: number) {
    const p = this.players.find(q => q.seat === seat); if (!p || this.closed) return;
    this.links.get(seat)?.close(); this.links.delete(seat); this.players = this.players.filter(q => q !== p); this.loaded.delete(seat);
    if (this.playing) { const i = this.order.indexOf(seat); if (this.game && i >= 0) { const f = this.game.leave(i); this.all({ t: 'gone', i, f, b: this.game.recent(i, 40) }); } this.hooks.note(`${p.name} left, the computer plays on`); this.whenLoaded(); }
    else this.hooks.note(`${p.name} left`);
    this.lobby();
  }
  private all(m: Msg, but = -1) { for (const [s, c] of this.links) if (s !== but && c.open) c.send(m); }
  private lobby() { this.all({ t: 'lobby', players: this.players, fill: this.fill, stage: this.stage, place: this.place, level: this.level }); this.hooks.changed(); }
  private fromGuest(seat: number, m: Msg) {
    const p = this.players.find(q => q.seat === seat); if (!p) return; const i = this.order.indexOf(seat);
    if (m.t === 'me' && !this.playing) { p.char = this.known(m.char); p.team = m.team === 1 ? 1 : 0; this.lobby(); }
    else if (m.t === 'b' && this.game && i >= 0) { this.take(i, m); this.all({ t: 'b', i, f: m.f, b: m.b }, seat); }
    else if (m.t === 'loaded') { this.loaded.add(seat); this.whenLoaded(); }
    else if (m.t === 'pong') p.ping = Math.round(performance.now() - Number(m.at));
    else if (m.t === 'sum' && this.game) { const own = this.sums.get(Number(m.f)); if (own !== undefined && own !== m.s && performance.now() - this.fixedAt > 700) { const truth = this.game.truth(); if (truth) { this.fixedAt = performance.now(); this.links.get(seat)?.send({ t: 'truth', f: truth[0], m: truth[1] }); } } }
  }
  /** Host: everybody plays. Empty places are filled by the computer. */
  begin() {
    if (!this.host) return;
    this.players.sort((a, b) => a.team - b.team || a.seat - b.seat); const humans = this.players.map(p => ({ char: p.char, team: p.team, cpu: false }));
    const n = [0, 1].map(t => humans.filter(h => h.team === t).length), size = Math.max(this.fill === 'full' ? 3 : this.fill === 'two' ? 2 : 1, n[0], n[1]), ids = HEROES, free = ids.filter(c => !humans.some(h => h.char === c)).sort(() => Math.random() - 0.5), extra: Entry[] = [];
    for (const team of [0, 1]) for (let k = n[team]; k < size; k++) extra.push({ char: free.pop() ?? ids[Math.floor(Math.random() * ids.length)], team, cpu: true });
    const entries = this.stage < 0 ? [...humans, ...extra] : humans.map(h => ({ ...h, team: 0 })), order = this.players.map(p => p.seat), seed = Math.floor(Math.random() * 4294967295) + 1;
    this.all({ t: 'begin', entries, order, seed, stage: this.stage, place: this.place, level: this.level }); this.prepare(entries, order, seed, this.stage);
  }
  private whenLoaded() { if (this.host && this.playing && !this.going && this.game && [0, ...this.links.keys()].every(s => this.loaded.has(s))) { this.going = true; this.all({ t: 'go' }); this.hooks.go(); } }
  /** Host: back to the lobby together. */
  stop() { if (this.host) { if (this.stage > 0) this.stage = startOf(actOf(this.stage)); this.all({ t: 'stop' }); this.halt(); this.lobby(); } }

  // ---------------------------------------------------------------- everybody
  private prepare(entries: Entry[], order: number[], seed: number, stage: number) {
    this.playing = true; this.going = false; this.loaded.clear(); this.sums.clear(); this.order = order; this.ahead = 0;
    const match = STAGES[stage] ? createStage(entries, seed, stage) : createMatch(entries, seed); match.level = this.ranked ? 0 : this.level; // the referee plays a ranked match again without knowing about levels
    this.game = new Rollback(match, order.map((_, i) => i + 1), order.indexOf(this.seat));
    this.game.onSum = (f, s) => { if (this.host) { this.sums.set(f, s); } else setTimeout(() => this.up({ t: 'sum', f, s }), 400); };
    this.hooks.begin(entries);
  }
  /** The drawings are there. */
  ready() { if (!this.playing) return; if (this.host) { this.loaded.add(0); this.whenLoaded(); } else this.up({ t: 'loaded' }); }
  private halt() { this.playing = this.going = false; this.game = null; this.hooks.end(); this.hooks.changed(); }
  private up(m: Msg) { const c = this.links.get(0); if (c?.open) c.send(m); }
  choose(char: string, team: number) { const p = this.me; if (!p || this.playing) return; p.char = char; p.team = team; if (this.host) this.lobby(); else { this.up({ t: 'me', char, team }); this.hooks.changed(); } }
  /** What the host wants to play: -1 a fight, 0 stage mode from the start; while playing, how far everybody has come. */
  setStage(n: number) { this.stage = n; this.lobby(); }
  setLevel(n: number) { this.level = n; this.lobby(); }
  setPlace(id: string) { this.place = id; this.lobby(); }
  setFill(f: Fill) { this.fill = f; this.lobby(); }
  nameOf(fighter: number) { const seat = this.order[fighter - 1]; return this.players.find(p => p.seat === seat)?.name; }
  get myFighter() { return this.order.indexOf(this.seat) + 1; }
  get waiting(): string { return this.game ? this.game.waitingFor.map(i => this.nameOf(i + 1) ?? '').filter(n => n).join(', ') : ''; }

  private fromHost(m: Msg) {
    this.heard.set(0, performance.now());
    if (m.t === 'lobby') { this.players = (m.players as Guest[]).slice(0, MAX).map(p => ({ ...p, name: cleanName(p.name), char: this.known(p.char), team: p.team === 1 ? 1 : 0, ping: Number(p.ping) || 0 })); this.fill = m.fill === 'full' || m.fill === 'two' ? m.fill : 'even'; this.stage = STAGES[Number(m.stage)] ? Number(m.stage) : -1; this.place = String(m.place); this.level = levelOf(m.level); this.hooks.changed(); }
    else if (m.t === 'begin') { this.place = String(m.place); this.level = levelOf(m.level); this.prepare((m.entries as Entry[]).slice(0, MAX).map(e => ({ char: this.known(e.char), team: e.team === 1 ? 1 : 0, cpu: !!e.cpu })), (m.order as number[]).map(Number), Number(m.seed), Number(m.stage ?? -1)); }
    else if (m.t === 'go' && this.game) { this.going = true; this.hooks.go(); }
    else if (m.t === 'b' && this.game) this.take(Number(m.i), m);
    else if (m.t === 'gone' && this.game) { const [f, b] = m.b as [number, number[]]; this.game.receive(Number(m.i), f, b); this.game.leave(Number(m.i), Number(m.f)); const n = this.nameOf(Number(m.i) + 1); if (n && !this.outcome) this.hooks.note(this.ranked === 'duel' ? `${n} left` : `${n} left, the computer plays on`); }
    else if (m.t === 'truth' && this.game) this.game.accept(Number(m.f), m.m as Match);
    else if (m.t === 'ping') this.up({ t: 'pong', at: m.at });
    else if (m.t === 'stop') this.halt();
  }
  private take(i: number, m: Msg) {
    if (!this.game || !Array.isArray(m.b)) return; this.game.receive(i, Number(m.f), (m.b as unknown[]).slice(0, 64).map(b => Number(b) | 0));
    // guests keep in step with the host: who is ahead of the other slows down a little
    if (!this.host && i === this.order.indexOf(0) && typeof m.n === 'number') { const lead = this.game.frame - m.n, theirs = Number(m.lead) || 0; this.ahead += ((lead - theirs) / 2 - this.ahead) * 0.08; }
  }
  /** Speed for this moment: a guest that runs ahead of the host brakes, one that trails hurries. */
  get pace() { return this.host || !this.going ? 1 : 1 - Math.max(-0.06, Math.min(0.06, this.ahead * 0.03)); }
  private say() {
    const g = this.game!, i = g.mine, [f, b] = g.recent(i, 10);
    if (this.host) for (const [s, c] of this.links) { if (c.open) c.send({ t: 'b', i, f, b, n: g.frame, lead: g.frame - (this.order.includes(s) ? g.lastOf(this.order.indexOf(s)) : g.frame) }); }
    else this.up({ t: 'b', f, b });
  }
  /** One tick; null while waiting for somebody. */
  tick(read: () => number): GameEvent[] | null {
    const g = this.game; if (!g || !this.going) return null;
    if (!g.ready) return null;
    const news = g.advance(read()); this.say(); return news;
  }
  private pulse() {
    const now = performance.now();
    if (this.game && this.going) this.say(); // again, for whoever missed it
    if (this.host) {
      this.all({ t: 'ping', at: now });
      for (const [s] of this.links) if (now - (this.heard.get(s) ?? now) > (this.playing ? 9000 : 20000)) this.gone(s);
      if (!this.playing && Math.floor(now / 500) % 4 === 0) this.lobby();
    } else if (now - (this.heard.get(0) ?? now) > 15000) this.end('The connection to the host was lost.');
  }
}
