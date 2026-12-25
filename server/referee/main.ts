import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, type WebSocket } from 'ws';
import { HEROES } from '../../src/sim/moves';
import { Backup, nameOf, whois } from './firebase';
import { book, pair, rank, settle, teams, top, type Book, type Mode, type Waiting } from './ladder';
import { Table, type Seat } from './table';

/** The referee of the ladder: brings players together, plays every ranked match itself and keeps the ratings. Behind Caddy at /ladder. */
declare const __BUILD__: string;
const PORT = Number(process.env.PORT ?? 8100), DIR = process.env.DATA ?? '/var/lib/dod-referee', FILE = `${DIR}/ladder.json`, TAPES = `${DIR}/matches`, PLACES = ['street', 'arctic', 'mine', 'cafe'];
mkdirSync(TAPES, { recursive: true });
const backup = new Backup(process.env.KEY ?? '/etc/dod-web/firebase.json'); let ladder: Book = book();
{ const text = existsSync(FILE) ? readFileSync(FILE, 'utf8') : await backup.load(); if (text) ladder = { ...book(), ...JSON.parse(text) as Book }; }
function keep() { const t = JSON.stringify(ladder); writeFileSync(FILE + '.new', t); renameSync(FILE + '.new', FILE); void backup.save(t); }

interface Guest extends Waiting, Seat { mode: Mode; link: WebSocket; table: Table | null; at: number; heard: number }
const guests = new Map<string, Guest>(), tables = new Set<Table>(); let closing = false;
const queue = (mode: Mode) => [...guests.values()].filter(g => g.mode === mode && !g.table);

function seat(sides: [Guest[], Guest[]], mode: Mode, now: number) {
  const all = sides.flatMap((side, team) => side.map(g => { g.team = team; return g; }));
  const table: Table = new Table(all, randomInt(1, 4294967295), PLACES[randomInt(PLACES.length)], now, r => {
    // whoever could not load is no loser, and a match nobody has seen does not count
    const done = r.why === 'off' ? null : settle(ladder, mode, all.map((g, i) => ({ uid: g.uid, name: g.name, team: g.team, left: r.left.includes(i) })), r.winner, Date.now()); if (done) keep();
    const news = { t: 'result', winner: r.winner, why: r.why, who: all.map((g, i) => ({ seat: i + 1, from: done?.[i].from ?? g.r, to: done?.[i].to ?? g.r })) }; all.forEach((g, i) => { if (!r.left.includes(i)) g.send(news); });
    console.log(new Date().toISOString(), mode, all.map((g, i) => `${g.name}/${g.char}/${g.team}${done ? ` ${done[i].from}>${done[i].to}` : ''}`).join(', '), 'winner', r.winner, r.why);
    try { writeFileSync(`${TAPES}/${Date.now()}.json.gz`, gzipSync(JSON.stringify({ mode, build: __BUILD__, result: r, ...table.tape }))); const old = readdirSync(TAPES).sort(); while (old.length > 1000) unlinkSync(`${TAPES}/${old.shift()}`); } catch (e) { console.error(e); }
    setTimeout(() => { tables.delete(table); for (const g of all) if (g.table === table) g.link.close(); }, 6000); // time for the last blow to be seen
  });
  for (const g of all) g.table = table; tables.add(table);
}
function tell() { for (const mode of ['duel', 'team'] as Mode[]) { const q = queue(mode), now = Date.now(); for (const g of q) g.send({ t: 'wait', n: q.length, secs: Math.round((now - g.since) / 1000), r: g.r, party: g.party ? q.filter(o => o.party === g.party).map(o => o.name) : [] }); } }
setInterval(() => {
  const now = Date.now(); for (const t of tables) t.tick(now);
  for (const g of guests.values()) if (now - g.heard > 20000) g.link.terminate();
}, 250);
setInterval(() => {
  const now = Date.now(); if (closing) { if (!tables.size) process.exit(0); return; }
  for (let p; (p = pair(queue('duel'), now));) seat([[p[0]], [p[1]]], 'duel', now); for (let t; (t = teams(queue('team'), now));) seat(t, 'team', now); tell();
}, 1000);
setInterval(() => { for (const g of guests.values()) g.send({ t: 'ping', at: Date.now() }); }, 3000);

const origins = /^(https:\/\/(fighter\.thedodclan\.com|kries-dev\.github\.io)|http:\/\/(127\.0\.0\.1|localhost):\d+)$/;
const web = createServer((q, a) => {
  const url = new URL(q.url ?? '/', 'http://x'), o = q.headers.origin ?? ''; if (origins.test(o)) { a.setHeader('access-control-allow-origin', o); a.setHeader('access-control-allow-headers', 'authorization'); a.setHeader('access-control-allow-methods', 'GET, PUT, DELETE'); a.setHeader('vary', 'origin'); }
  const say = (code: number, x: unknown) => { a.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); a.end(JSON.stringify(x)); };
  if (q.method === 'OPTIONS') { a.writeHead(204); a.end(); return; }
  if (q.method === 'GET' && url.pathname === '/ladder/top') return say(200, { duel: top(ladder, 'duel'), team: top(ladder, 'team'), waiting: { duel: queue('duel').length, team: queue('team').length } });
  if (q.method === 'GET' && url.pathname === '/ladder/player') { const n = (url.searchParams.get('name') ?? '').toLowerCase(), of = (m: Mode) => { const all = Object.values(ladder[m]).filter(p => p.g).sort((x, y) => y.r - x.r || y.w - x.w), i = all.findIndex(p => p.name.toLowerCase() === n); return i < 0 ? null : { place: i + 1, ...all[i] }; }; return say(200, { duel: of('duel'), team: of('team') }); }
  if (q.method === 'PUT' && url.pathname === '/ladder/me') { // somebody has a new name: it is read from his profile, not from the request
    void whois((q.headers.authorization ?? '').replace(/^Bearer /, '')).then(async uid => { if (!uid) return say(401, {}); const name = await nameOf(uid); if (!name) return say(404, {}); for (const m of ['duel', 'team'] as Mode[]) if (ladder[m][uid]) ladder[m][uid].name = name; keep(); say(200, {}); }).catch(() => say(500, {})); return;
  }
  if (q.method === 'DELETE' && url.pathname === '/ladder/me') { void whois((q.headers.authorization ?? '').replace(/^Bearer /, '')).then(uid => { if (!uid) return say(401, {}); if (guests.has(uid)) return say(409, {}); delete ladder.duel[uid]; delete ladder.team[uid]; keep(); say(200, {}); }).catch(() => say(500, {})); return; }
  say(404, {});
});
const sockets = new WebSocketServer({ server: web, path: '/ladder/play', maxPayload: 8192, verifyClient: (i: { origin?: string }) => origins.test(i.origin ?? '') });
sockets.on('connection', link => {
  let me: Guest | null = null, asked = false, count = 0, second = 0; const send = (m: object) => { if (link.readyState === 1) link.send(JSON.stringify(m)); }, no = (why: string) => { send({ t: 'no', why }); link.close(); };
  const early = setTimeout(() => { if (!me) link.close(); }, 15000);
  link.on('error', () => link.terminate());
  link.on('message', data => {
    const now = Date.now(); if (now - second > 1000) { second = now; count = 0; } if (++count > 150) { link.terminate(); return; }
    let m: Record<string, unknown>; try { m = JSON.parse(String(data)); } catch { return; } if (!m || typeof m !== 'object') return;
    if (me) { me.heard = now; if (me.table) me.table.from(me.at = me.table.seats.indexOf(me), m, now); return; }
    if (m.t !== 'hi' || asked) return; asked = true;
    void (async () => {
      if (closing) return no('update'); if (m.build !== __BUILD__) return no('version');
      const uid = await whois(m.token), name = uid && await nameOf(uid).catch(() => null); if (!uid || !name) return no('login'); if (link.readyState !== 1) return;
      const old = guests.get(uid); if (old) { if (old.table && !old.table.over) return no('twice'); old.link.close(); guests.delete(uid); }
      const mode: Mode = m.mode === 'team' ? 'team' : 'duel', party = mode === 'team' ? String(m.party ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) : '';
      if (party && queue('team').filter(g => g.party === party).length >= 3) return no('party');
      me = { uid, name, char: HEROES.includes(String(m.char)) ? String(m.char) : 'darthnox', mode, party, r: rank(ladder, mode, uid, name).r, since: now, team: 0, send, link, table: null, at: 0, heard: now }; clearTimeout(early); guests.set(uid, me); tell();
    })().catch(e => { console.error(e); no('server'); });
  });
  link.on('close', () => { clearTimeout(early); if (!me) return; if (guests.get(me.uid) === me) guests.delete(me.uid); if (me.table) me.table.leave(me.table.seats.indexOf(me), Date.now()); });
});
web.listen(PORT, '127.0.0.1', () => console.log(`Referee ${__BUILD__} on ${PORT}, ${Object.keys(ladder.duel).length} players, copy in Firebase ${backup.on ? 'on' : 'off'}`));
// a newer version was fetched: finish what is being played, then start again (systemd does that)
const self = fileURLToPath(import.meta.url), born = statSync(self).mtimeMs; setInterval(() => { try { if (statSync(self).mtimeMs !== born) stop(); } catch { /* being replaced */ } }, 10000);
function stop() { if (closing) return; closing = true; console.log('Closing after', tables.size, 'matches'); for (const g of guests.values()) if (!g.table) { g.send({ t: 'no', why: 'update' }); g.link.close(); } }
process.on('SIGTERM', stop);
