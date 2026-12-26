import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import noxData from './assets/hd/nox.json';
import kriesData from './assets/hd/kries.json';
import fxData from './assets/hd/fx.json';
import kfxData from './assets/hd/kfx.json';
import mathildeData from './assets/hd/mathilde.json';
import cod1ehData from './assets/hd/cod1eh.json';
import j4jc3Data from './assets/hd/j4jc3.json';
import godschalkData from './assets/hd/godschalk.json';
import sjoData from './assets/hd/sjo.json';
import jethData from './assets/hd/jeth.json';
import briefkeesData from './assets/hd/briefkees.json';
import iamkaosData from './assets/hd/iamkaos.json';
import efxData from './assets/hd/efx.json';
import vfxData from './assets/hd/vfx.json';
import tfxData from './assets/hd/tfx.json';
import craggData from './assets/hd/cragg.json';
import craggexData from './assets/hd/craggex.json';
import evsfanData from './assets/hd/evsfan.json';
import evshuntData from './assets/hd/evshunt.json';
import ironhideData from './assets/hd/ironhide.json';
import keenbanData from './assets/hd/keenban.json';
import keenhuntData from './assets/hd/keenhunt.json';
import keenthaiData from './assets/hd/keenthai.json';
import keenbearData from './assets/hd/keenbear.json';
import keentitanData from './assets/hd/keentitan.json';
import urrbotData from './assets/hd/urrbot.json';
import dssData from './assets/hd/dss.json';
import benniwrData from './assets/hd/benniwr.json';
import eisomartoData from './assets/hd/eisomarto.json';
import mfxData from './assets/hd/mfx.json';
import jfxData from './assets/hd/jfx.json';
import cfxData from './assets/hd/cfx.json';
import bfxData from './assets/hd/bfx.json';
import gfxData from './assets/hd/gfx.json';
import { createMatch, createStage, practice, toMiddle, Entry, step } from './sim/sim';
import { CHARACTERS, HEROES } from './sim/moves';
import { actOf, onward, startOf, STAGES, toWave } from './sim/stage';
import { Ways } from './view/ways';
import { Btn, GameEvent, Match, TICK_RATE } from './sim/types';
import { Effects } from './view/fx';
import { FighterView } from './view/fighter';
import { Atlas, atlas, loading } from './view/atlas';
import { Input } from './view/input';
import { Sound } from './view/audio';
import { Street, type Place } from './view/street';
import { Fort } from './view/fort';
import type { Test } from './admin';
import { ARENAS, LOOKS, Scene } from './view/scenes';
import { Hud } from './hud';
import { Room } from './net/room';
import { Menu, reached, drill, pads, skill } from './menu';
import { Coach } from './combos';
import { Account } from './account/account';
import { Recorder } from './account/record';

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const coarse = matchMedia('(pointer: coarse)').matches;
const renderer = new THREE.WebGLRenderer({ canvas: $<HTMLCanvasElement>('#view'), antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the paintings keep their own colours
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05060f);
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }));
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.16, 0.4, 0.86);
// last touch: a little contrast, soft dark corners, and colours split for a moment on a heavy hit
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uPunch: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float uPunch; varying vec2 vUv; void main(){ vec2 d = (vUv - .5) * uPunch * .0035; vec3 c = vec3(texture2D(tDiffuse, vUv + d).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d).b); c = clamp(c, 0., 1.); c = mix(c, c * c * (3. - 2. * c), .22); float v = length((vUv - .5) * vec2(1.1, .95)); c *= 1. - .5 * smoothstep(.38, .86, v); gl_FragColor = vec4(c, 1.); }' });
composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(grade);
let quality = Math.min(devicePixelRatio, coarse ? 1.5 : 2);
function resize() { composer.setPixelRatio(quality); renderer.setPixelRatio(quality); renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight); }
addEventListener('resize', resize);

const PACE = 0.9, account = new Account(() => menus.account()), recorder = new Recorder(TICK_RATE * PACE);
const TITLE = 'music/sfa_max.mp3', BOSS = 'music/boss_appears.mp3', LAST = 'music/boss_1.mp3'; const bossSong = (n: number) => STAGES[n].id === 'hall' ? LAST : BOSS;
const sound = new Sound(TITLE), street = new Street(), hud = new Hud(); sound.prepare(); let other: { id: string; place: Fort | Scene } | null = null, arena = 'street', place: Place = street; street.onThunder = () => { if (playing) sound.thunder(); };
let fx: Effects; const art: Record<string, Atlas> = {};
let room: Room | null = null, waitSince = 0;
const inRoom = () => !!room?.game;
let match: Match, views: FighterView[] = [], playing = false, paused = false, slots: number[] = [], endShown = false;

// The drawings of a fighter are heavy, so only those in the ring stay in memory.
interface Pack { ppu?: number; pages: number; h: number[]; clips: unknown }
const PACK: Record<string, { file: string; data: Pack; fx?: string }> = { darthnox: { file: 'nox', data: noxData }, kries: { file: 'kries', data: kriesData }, mathilde: { file: 'mathilde', data: mathildeData, fx: 'mfx' }, j4jc3: { file: 'j4jc3', data: j4jc3Data, fx: 'mfx' }, cod1eh: { file: 'cod1eh', data: cod1ehData, fx: 'gfx' }, godschalk: { file: 'godschalk', data: godschalkData, fx: 'gfx' }, sjo: { file: 'sjo', data: sjoData }, jeth: { file: 'jeth', data: jethData, fx: 'jfx' }, briefkees: { file: 'briefkees', data: briefkeesData, fx: 'vfx' }, iamkaos: { file: 'iamkaos', data: iamkaosData, fx: 'efx' }, cragg: { file: 'cragg', data: craggData, fx: 'cfx' }, craggex: { file: 'craggex', data: craggexData, fx: 'cfx' }, evsfan: { file: 'evsfan', data: evsfanData }, evshunt: { file: 'evshunt', data: evshuntData }, ironhide: { file: 'ironhide', data: ironhideData }, urrbot: { file: 'urrbot', data: urrbotData, fx: 'bfx' }, dss: { file: 'dss', data: dssData, fx: 'bfx' }, benniwr: { file: 'benniwr', data: benniwrData, fx: 'bfx' }, eisomarto: { file: 'eisomarto', data: eisomartoData, fx: 'bfx' }, keenban: { file: 'keenban', data: keenbanData }, keenhunt: { file: 'keenhunt', data: keenhuntData }, keenthai: { file: 'keenthai', data: keenthaiData }, keenbear: { file: 'keenbear', data: keenbearData }, keentitan: { file: 'keentitan', data: keentitanData, fx: 'tfx' } };
const FX: Record<string, Pack> = { mfx: mfxData, gfx: gfxData, jfx: jfxData, cfx: cfxData, vfx: vfxData, tfx: tfxData, efx: efxData, bfx: bfxData };
const sizes = new Map<Atlas, number>();
/** How large the drawings need to be on this screen: 7.4 pixels a unit is the original. */
const sharp = (crowd: number) => Math.min(1, Math.max(0.3, (Math.min(innerWidth, innerHeight, 1600) * quality * 1.25) / 290 / 7.4) * (crowd > 6 ? 0.6 : crowd > 2 ? 0.72 : 1));
const drop = (a: Atlas) => { for (const t of a.tex) t.dispose(); sizes.delete(a); };
async function gather(chars: string[], where: string) {
  const crowd = new Set(chars).size, ids = [...new Set(chars.flatMap(c => [c, ...Object.keys(CHARACTERS).filter(o => CHARACTERS[o].form === c)]))], size = sharp(crowd), pages = new Set(ids.map(c => PACK[c].fx).filter(q => q) as string[]);
  const old = (a?: Atlas) => !a || sizes.get(a)! < size * 0.9 || (crowd > 2 && sizes.get(a)! > size * 1.1);
  for (const c in art) if (!ids.includes(c) || old(art[c])) { drop(art[c]); delete art[c]; }
  for (const p in fx.art) if (!pages.has(p) || old(fx.art[p])) { drop(fx.art[p]); delete fx.art[p]; }
  const todo = ids.filter(c => !art[c]), more = [...pages].filter(p => !fx.art[p]); const dig = where !== 'street' && other?.id !== where; if (!todo.length && !more.length && !dig) return;
  const load = $('#load'); load.hidden = false; loading.done = 0; loading.total = (dig ? (where === 'fort' ? 6 : Scene.pictures(where)) : 0) + more.length + todo.reduce((n, c) => n + PACK[c].data.pages, 0); loading.onStep();
  const get = async (file: string, d: Pack, ppu: number) => { const a = await atlas(d, d.pages > 1 || ppu !== 1 ? Array.from({ length: d.pages }, (_, i) => `art/${file}${i}.webp`) : [`art/${file}.webp`], ppu, size); sizes.set(a, size); for (const t of a.tex) renderer.initTexture(t); return a; };
  if (dig) { if (place === other?.place) place = street; other?.place.dispose(); other = null; const f = where === 'fort' ? new Fort() : new Scene(where); await f.load(sharp(1) > 0.6 ? 1 : 0.5); scene.add(f.group); other = { id: where, place: f }; }
  for (const p of more) fx.art[p] = await get(p, FX[p], 1);
  for (const c of todo) art[c] = await get(PACK[c].file, PACK[c].data, PACK[c].data.ppu!);
  load.hidden = true;
}

const pair = location.hash === '#test' ? ['darthnox', 'kries'] : [...HEROES].sort(() => Math.random() - 0.5);
let demo: Entry[] = [{ char: pair[0], team: 0, cpu: true }, { char: pair[1], team: 1, cpu: true }];
let lineup = demo, busy = false, tested: Test | null = null; // tested: set up on the admin page, does not count

async function start(entries: Entry[] | null, train = false, net: Room | null = null, stage = -1, where = arena, test: Test | null = null) {
  while (busy && net) await new Promise(r => setTimeout(r, 50));
  if (busy) return; busy = true; if (net?.game) { stage = net.game.match.stage?.n ?? -1; where = net.place; } if (!test) arena = ARENAS.includes(where) ? where : 'street'; where = STAGES[stage]?.id ?? (!entries ? 'street' : test ? test.place : arena);
  // behind the menu the last two keep fighting, so nothing needs loading there
  if (entries && !test) demo = [{ ...entries[0], cpu: true }, { char: HEROES.find(c => c !== entries[0].char)!, ...entries.find(e => e.team === 1), team: 1, cpu: true }];
  const next = entries ?? demo, back = !!tested && !entries; for (const v of views) v.dispose(); views = []; fx.reset();
  try { await gather([...next.map(e => e.char), ...(STAGES[stage]?.waves.flatMap(w => [...w.one, ...w.each]) ?? [])], where); } catch (e) { $('#load').innerHTML = '<div class="logo"></div><p>The drawings could not be loaded. Check the connection and reload.</p>'; throw e; }
  try { await ways.ready(stage); } catch { /* it breaks open without a picture */ }
  busy = false; tested = test; playing = !!entries; lineup = next; paused = false; endShown = false; chosen = false; ways.clear();
  input.clear();
  { const seed = (Math.random() * 4294967295) >>> 0; match = STAGES[stage] ? createStage(lineup, seed, stage) : createMatch(lineup, seed); match.level = playing ? skill() : 2; }
  if (net?.game) match = net.game.match;
  if (test) { if (stage >= 0) toWave(match, test.wave); else if (!train) { const w = where === 'street' ? 1600 : where === 'fort' ? 2400 : LOOKS[where].width; for (const f of match.fighters) f.x += (w - match.width) / 2; match.width = w; } }
  if (train) practice(match, drill.does, drill.energy);
  place = other?.id === where ? other.place : street; street.group.visible = place === street; if (other) other.place.group.visible = place === other.place; fx.wet = place.wet === 1; sound.setTrack(playing ? place.music : TITLE); if (playing && stage >= 0) void fetch(bossSong(stage)).catch(() => {}); // at hand when he walks in
 
  bosses.clear();
  views = []; sync();
  slots = net ? [net.myFighter] : match.fighters.filter(f => !f.cpu).map(f => f.id);
  recorder.begin(match, playing && !test && slots.length === 1 ? slots[0] : -1); accumulator = 0; combos.clear(); buildHud(); if (stage >= 0) { cam.x = 0; }
  $('#hud').hidden = $('#pause').hidden = !playing; $('#touch').hidden = !(playing && coarse); $('#big').className = '';
  if (playing) { menus.hide(); if (!net) opening(train); (document.activeElement as HTMLElement)?.blur(); } else if (room) menus.online(); else menus.show(false, back);
}
/** One view for each fighter; helpers come and go during a match. */
function sync() {
  const old = new Map(views.map(v => [v.id, v]));
  views = match.fighters.map(f => { const v = old.get(f.id); if (v && v.char !== f.char) { if (playing) { hud.turn(f); if (match.practice && f.id === slots[0]) { $('#sheet').innerHTML = menus.sheet(f.char); shownSteps = ''; } } } else { old.delete(f.id); if (v) return v; } return new FighterView(scene, art[f.char], f.team, f); });
  for (const v of old.values()) v.dispose();
}
const resume = () => { paused = false; input.clear(); menus.hide(); $('#touch').hidden = !coarse; };
function say(text: string, stay = false, over = '', under = '') { const b = $('#big'); b.innerHTML = `<div>${over ? `<small>${over}</small>` : ''}<p>${text}</p>${under ? `<em>${under}</em>` : ''}</div>`; b.className = ''; void b.offsetWidth; b.className = stay ? 'stay' : 'show'; }
/** The words at the start. */
function opening(train = false) { if (match.stage) say(STAGES[match.stage.n].title, false, `Stage ${STAGES[match.stage.n].name}`); else say(train ? 'Practice' : 'Fight!'); }
function menu() { if (menus.open) { menus.back(); return; } sound.ui('confirm'); if (inRoom()) { $('#touch').hidden = true; menus.show(true); return; } if (match.winner !== -1) { start(null); return; } paused = true; $('#touch').hidden = true; menus.show(true); }

function buildHud() {
  if (match.practice) { $('#sheet').innerHTML = menus.sheet(match.fighters[0].char); shownScore = shownSteps = ''; coach.reset(match.fighters[0].char); }
  hud.build(match, slots, f => f.team && match.stage ? '' : match.practice?.dummy === f.id ? 'Dummy' : room?.game ? (f.id === slots[0] ? `${room.nameOf(f.id)} (you)` : room.nameOf(f.id) ?? 'CPU') : f.cpu ? 'CPU' : slots.length > 1 ? `Player ${slots.indexOf(f.id) + 1}` : 'You');
}
let shownScore = '', shownSteps = ''; const coach = new Coach();
/** Lights up the steps of the combos that have landed. */
function drawSteps() { const s = coach.at.join() + coach.done.join(); if (s === shownSteps) return; shownSteps = s; document.querySelectorAll('#sheet .starters li').forEach((li, i) => { li.classList.toggle('done', !!coach.done[i]); li.querySelectorAll('span').forEach((e, k) => e.classList.toggle('on', k < coach.at[i])); }); }
function drawHud(dt: number) {
  const p = playing ? match.practice : undefined, box = $('#drill'); box.hidden = $('#sheet').hidden = !p || menus.open;
  if (p) { const s = `<p><b>${p.last}</b>Last hit</p><p><b>${p.total}</b>Combo, ${p.hits} ${p.hits === 1 ? 'hit' : 'hits'}</p><p><b>${p.best}</b>Best combo</p>`; if (s !== shownScore) box.innerHTML = shownScore = s; }
  [0, 1].forEach(n => { const el = $(n ? '#comboR' : '#comboL'); if (el.innerHTML !== comboText[n] && time < comboUntil[n]) { el.innerHTML = comboText[n]; el.className = 'combo'; void el.offsetWidth; el.className = 'combo on'; } if (time > comboUntil[n]) { el.className = 'combo'; } });
  if (p) drawSteps();
  if (playing) hud.draw(match, time, dt);
}

const input = new Input(e => {
  sound.unlock();
  if (e.code === 'Escape') menu();
  if ((e.target as HTMLElement)?.tagName === 'INPUT' && e.code !== 'Escape' && !e.code.startsWith('Arrow')) return;
  if (e.code === 'KeyM' && !e.repeat && !input.uses('KeyM')) { sound.muted = !sound.muted; if (menus.open) menus.draw(); }
  if (menus.open) menus.key(e);
  if ((e.code === 'Enter' || e.code === 'Space') && playing && over()) again();
});
const over = () => (room?.ranked ? endShown : match.winner !== -1 && match.tick > match.overAt + 60);
/** Once more with the same fighters; online only the host decides. */
let ways: Ways, chosen = false;
const goesOn = () => !!match.stage && match.winner === 0 && !!nextPart(match.stage.n, match.stage.way); // a stage leads on by itself: 1-1 to 1-2, and from stage 2 on to wherever they went
const nextPart = (n: number, way = -1) => STAGES[onward(n, way)] ?? null; // what comes after this part
const afterwards = (n: number) => { const to = onward(n, match.stage!.way), act = actOf(n); return match.winner !== 0 ? startOf(act) : to >= 0 ? to : Math.max(0, startOf(act + 1)); };
function again() { if (room?.ranked) { if (endShown) leaveRoom(); return; } if (inRoom()) { if (room!.host && !menus.open) { if (match.stage) room!.setStage(afterwards(match.stage.n)); room!.begin(); } } else if (!room) { const n = match.stage?.n ?? -1, to = n < 0 ? n : afterwards(n); start(lineup, false, null, to, arena, tested && { ...tested, wave: to === n ? tested.wave : 0 }); } }
input.active = () => playing && !menus.open;
const menus = new Menu(input, { account, fight: (e, train, stage, where, test) => { sound.unlock(); start(e, train, null, stage, where, test ?? null); }, resume,
  ranked: { find: async (mode, char, party) => { sound.unlock(); const r = newRoom(); room = r; try { await r.rank(mode, char, await account.token(), party); } catch (e) { if (room === r) room = null; r.close(); throw e; } }, stop: () => { const r = room; room = null; r?.close(); } },
  mine: () => slots.map(id => match.fighters.find(f => f.id === id)?.char ?? '').filter(c => c), practising: () => playing && !!match.practice, drill: () => { if (match.practice) { match.practice.does = drill.does; match.practice.energy = drill.energy; } }, middle: () => { toMiddle(match); fx.reset(); combos.clear(); resume(); }, quit: () => { if (!room) start(null); else if (room.host) room.stop(); else leaveRoom(); }, sound, pads: () => {},
  online: { get room() { return room; }, host: async (n, c) => { sound.unlock(); const r = newRoom(); r.level = skill(); await r.open(n, c); room = r; }, join: async (code, n, c) => { sound.unlock(); const r = newRoom(); await r.join(code, n, c); room = r; if (r.playing) return; }, begin: () => room?.begin(), leave: () => leaveRoom() } });
function newRoom(): Room {
  const r: Room = new Room({ changed: () => { if (r.ranked) menus.ranking(); else menus.lobby(); }, begin: async e => { await start(e, false, r); r.ready(); say('Ready?', true); }, go: () => { accumulator = 0; opening(); }, end: () => { if (playing) start(null); }, note: t => note(t),
    lost: why => { if (room !== r) return; room = null; if (r.ranked) { if (playing) start(null).then(() => menus.rankedPage(why)); else menus.rankedPage(why); return; } if (playing) start(null).then(() => menus.online(why)); else menus.online(why); } });
  return r;
}
function leaveRoom() { const r = room; room = null; r?.close(); if (playing) start(null).then(() => { if (r?.ranked) menus.rankedPage(); }); }
let noteTimer = 0;
function note(t: string) { const n = $('#note'); n.textContent = t; n.hidden = false; clearTimeout(noteTimer); noteTimer = window.setTimeout(() => { n.hidden = true; }, 3500); } pads.load();
for (const e of ['pointerup', 'touchend', 'click']) addEventListener(e, () => sound.unlock(), true); // on a phone only the end of a touch counts as permission
addEventListener('pointerdown', () => { sound.unlock(); if (playing && over()) again(); });
$('#pause').onpointerdown = e => { e.stopPropagation(); sound.unlock(); }; $('#pause').onclick = e => { e.stopPropagation(); menu(); };
document.querySelectorAll<HTMLButtonElement>('[data-b]').forEach(b => { const bit = Btn[b.dataset.b as keyof typeof Btn]; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); input.press(bit); }; b.onpointerup = b.onpointercancel = () => input.release(bit); });
{
  const stick = $('#stick'), knob = $('#stick i'), dirs = Btn.left | Btn.right | Btn.up | Btn.down;
  const move = (e: PointerEvent) => {
    const r = stick.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    knob.style.transform = `translate(${x * 44}px,${y * 44}px)`;
    const b = (x < -0.35 ? Btn.left : 0) | (x > 0.35 ? Btn.right : 0) | (y < -0.4 ? Btn.up : 0) | (y > 0.4 ? Btn.down : 0), old = input.touch & dirs;
    input.release(old & ~b); if (b & ~old) input.press(b & ~old);
  };
  stick.onpointerdown = e => { stick.setPointerCapture(e.pointerId); move(e); };
  stick.onpointermove = e => { if (stick.hasPointerCapture(e.pointerId)) move(e); };
  stick.onpointerup = stick.onpointercancel = () => { input.release(dirs); knob.style.transform = ''; };
}

// the whole fight runs at 90%: Kries found full speed too hectic
let accumulator = 0, last = 0, time = 0, slow = 0;
const cam = { x: 800, h: 300 };
// hits in a row on one fighter, shown on the side of the one who deals them
const combos = new Map<number, number>();
const bosses = new Set<number>(); // those who have been announced
let comboText = ['', ''], comboUntil = [0, 0];
function tick(): boolean {
  let events: GameEvent[];
  if (room?.game && playing) {
    const news = room.tick(() => input.read(0));
    if (!news) { if (room.going && !waitSince) waitSince = performance.now(); if (waitSince && performance.now() - waitSince > 700) note(`Waiting for ${room.waiting || 'the others'}`); return false; }
    waitSince = 0; events = news; match = room.game.match;
  } else { const inputs: Record<number, number> = {}; slots.forEach((id, i) => { inputs[id] = input.read(i); }); step(match, inputs); events = match.events; if (tested?.safe) for (const f of match.fighters) if (slots.includes(f.id) && f.hp > 0) f.hp = f.redHp = CHARACTERS[f.char].hp; }
  if (views.length !== match.fighters.length || views.some((v, i) => v.id !== match.fighters[i].id || v.char !== match.fighters[i].char)) sync();
  if (match.stage && playing) {
    for (const b of match.fighters) if (b.team && CHARACTERS[b.char].boss && !bosses.has(b.id)) { bosses.add(b.id); sound.setTrack(bossSong(match.stage.n)); hud.enter(match, b); if (!STAGES[match.stage.n].waves[match.stage.wave].together) say(CHARACTERS[b.char].name, false, 'Boss'); else if (match.stage.left.filter(c => CHARACTERS[c].boss).length === 4) say('EVS', false, 'All five bosses'); }
    if (bosses.size && match.winner === -1 && match.stage.go && !match.fighters.some(f => bosses.has(f.id) && f.hp > 0)) sound.setTrack(place.music); // he came too early and is beaten: the stage goes on
  }
  if (playing) recorder.tick(match, events); if (playing && match.practice) coach.tick(match, slots[0]);
  match.fighters.forEach((f, i) => views[i].snap(f));
  for (const f of match.fighters) if (['idle', 'walk', 'run', 'getup', 'defend', 'dead'].includes(f.state)) combos.delete(f.id);
  for (const e of events) {
    const i = match.fighters.findIndex(f => f.id === e.who);
    // a hit shows in the attacker's color
    fx.event(e, i < 0 ? 0 : match.fighters[i].team, i < 0 ? '' : match.fighters[i].char);
    if (e.kind === 'hit' || e.kind === 'knock') views[i]?.hit(e.power);
    if (i >= 0 && (e.kind === 'hit' || e.kind === 'knock' || e.kind === 'wall')) { // helpers can be gone in the same tick
      place.excite(e.kind === 'hit' ? 0.4 : 1); if (match.fighters[i].team && !match.fighters[i].summon) hud.blow(match, e.who, time); const n = (combos.get(e.who) ?? 0) + (e.kind === 'wall' ? 0 : 1); combos.set(e.who, n);
      const side = 1 - match.fighters[i].team; if (playing && (n > 1 || e.kind === 'wall')) { comboText[side] = (n > 1 ? `<b>${n}</b><span>hits</span>` : '') + (e.kind === 'wall' ? ' <u>Wall bounce!</u>' : ''); comboUntil[side] = time + 1.3; }
    }
    if (e.kind === 'ko' && match.stage && playing && i >= 0 && match.fighters[i].team === 0 && !match.fighters[i].summon && match.fighters.some(f => f.team === 0 && f.hp > 0 && !f.summon)) { const n = nextPart(match.stage.n), me = slots.length === 1 && slots[0] === e.who; note(`${me ? 'You are' : CHARACTERS[match.fighters[i].char].name + ' is'} down${n ? `, back in ${STAGES[match.stage.n].exits ? 'the next part' : n.name}` : ''}`); }
    if (e.kind === 'ko') { slow = room || (match.stage && match.winner === -1) ? 0 : 0.9; place.excite(1.6); }
    if (playing) sound.play(e, match.fighters[i], (e.x - cam.x) / 400);
  }
  return true;
}
function aim(dt: number) {
  const alive = match.fighters.map((f, i) => ({ f, p: views[i].pos })).filter(o => o.f.hp > 0 || match.winner !== -1);
  const st = match.stage; if (st) { const own = alive.filter(o => slots.includes(o.f.id)), mine = own.length ? own : alive.filter(o => o.f.team === 0); if (mine.length) { const x0 = Math.max(...mine.map(o => o.p.x)); const near = alive.filter(o => o.f.team && Math.abs(o.p.x - x0) < 330); alive.length = 0; alive.push(...mine, ...near); } }
  let lo = 1e9, hi = -1e9, top = 0; for (const { p } of alive) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x); top = Math.max(top, p.y); }
  const me = slots.length === 1 ? views[match.fighters.findIndex(f => f.id === slots[0])]?.pos : null;
  const aspect = innerWidth / innerHeight, span = Math.min(720, hi - lo);
  let h = Math.max(286, Math.min(365, Math.max((span + 190) / aspect, 200 + top * 0.9))); if (!playing || paused) h = 330;
  const half = (h * aspect) / 2; let x = (lo + hi) / 2; if (st) x += st.go ? 70 : 25; if (me) x = Math.max(me.x - half + 95, Math.min(me.x + half - 95, x));
  if (!playing || paused) x -= half * 0.32;
  const k = 1 - Math.exp(-dt * 4.5); cam.x += (x - cam.x) * k; cam.h += (h - cam.h) * k;
  const H = cam.h * (1 - fx.zoom * 0.035), W = H * aspect; const end = st ? Math.min(match.width, st.gate + 70) : match.width; cam.x = W >= end ? end / 2 : Math.max(W / 2, Math.min(end - W / 2, cam.x));
  const s = fx.shake, X = cam.x + (Math.random() - 0.5) * s, Y = H / 2 - 134 + (Math.random() - 0.5) * s;
  camera.left = -W / 2; camera.right = W / 2; camera.top = H / 2; camera.bottom = -H / 2; camera.position.set(X, Y, 5); camera.updateProjectionMatrix();
  grade.uniforms.uPunch.value = Math.min(1, fx.zoom); return { x: X, y: Y, w: W, h: H };
}
// the fight behind the menu starts again without touching the menu
function restartDemo() { for (const v of views) v.dispose(); fx.reset(); match = createMatch(demo, (Math.random() * 4294967295) >>> 0); match.level = 2; views = []; sync(); accumulator = 0; endShown = false; combos.clear(); buildHud(); }
let frames = 0, spent = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const real = Math.min(0.1, (now - last) / 1000 || 0); last = now; advance(real);
  // keep it smooth: lower the resolution when this machine can't hold ~50 frames a second
  frames++; spent += real; if (frames === 90) { if (spent / 90 > 0.021 && quality > 0.75) { quality = Math.max(0.75, quality * 0.8); resize(); } frames = 0; spent = 0; }
}
function advance(real: number, render = true) {
  if (busy) return;
  sound.mood = !playing ? 0.6 : paused ? 0.35 : 1;
  slow = Math.max(0, slow - real); const dt = paused ? 0 : real * PACE * (inRoom() && playing ? room!.pace : 1) * (slow > 0 ? 0.35 : 1); time += dt; accumulator += dt * TICK_RATE;
  while (accumulator >= 1) { if (!tick()) { accumulator = 1; break; } accumulator--; }
  const st = match.stage, way = st && st.way >= 0 ? STAGES[st.n].exits![st.way] : null; match.fighters.forEach((f, i) => { views[i].leaving = way && f.team === 0 ? { how: way.how, t: match.tick + accumulator - match.overAt } : null; });
  if (st?.open && !chosen) { chosen = true; if (playing) { say(`${STAGES[st.n].name} clear`, false, '', slots.length > 1 || (inRoom() && match.fighters.filter(f => f.team === 0 && !f.summon).length > 1) ? 'Take the same way together' : 'Choose your way'); } }
  match.fighters.forEach((f, i) => views[i].update(f, accumulator, dt, time, place, fx.glow, f.state === 'held' ? match.fighters.find(o => o.hold === f.id) : undefined));
  fx.sync(match, accumulator, time, dt, id => views[match.fighters.findIndex(f => f.id === id)].pos); fx.update(dt);
  const eye = aim(real); place.update(eye, time, dt, match); ways.update(match, time, eye); drawHud(dt);
  if (playing && room?.ranked) {
    // here the referee has the last word, not this browser
    const o = room.outcome; if (o && !endShown && (o.why !== 'fight' || (match.winner !== -1 && match.tick > match.overAt + 45))) {
      endShown = true; const done = recorder.end(match), team = match.fighters.find(f => f.id === slots[0])?.team, me = o.who.find(w => w.seat === room!.seat), by = me ? me.to - me.from : 0; if (done) account.add(done);
      say(o.why === 'off' ? 'No match' : o.winner === -2 ? 'Draw' : o.winner === team ? 'You win' : 'You lose', true, o.why === 'left' ? 'Nobody left on the other side' : o.why === 'off' ? 'Somebody could not load it' : '', me && o.why !== 'off' ? `${me.to} points, ${by >= 0 ? '+' : ''}${by}. ${coarse ? 'Tap' : 'Enter'} to go on` : `${coarse ? 'Tap' : 'Enter'} to go on`);
    }
  } else if (match.winner !== -1 && match.tick > match.overAt + 45 && !endShown) { // after a way out the picture is dark by now
    endShown = true; const done = playing && recorder.end(match); if (done) account.add(done);
    const on = !match.stage ? 'to go again' : match.winner === 0 ? (startOf(actOf(match.stage.n) + 1) > 0 ? `for stage ${actOf(match.stage.n) + 1}` : 'to start over') : `to start again at ${STAGES[startOf(actOf(match.stage.n))].name}`, next = goesOn() ? (q => `Next: ${q.name} ${q.title}`)(nextPart(match.stage!.n, match.stage!.way)!) : room && !room.host ? 'The host starts another round' : coarse ? `Tap ${on}` : `Enter ${on}, Esc for the menu`;
    if (playing) say(match.stage ? (match.winner === 0 ? (STAGES[match.stage.n].id === 'hall' ? 'The fortress is yours' : `${STAGES[match.stage.n].name} clear`) : 'Game over') : match.winner === -2 ? 'Draw' : slots.length > 1 ? `Player ${match.winner + 1} wins` : match.winner === (match.fighters.find(f => f.id === slots[0])?.team ?? 0) ? 'You win' : 'You lose', true, match.stage && match.stage.way >= 0 && !goesOn() ? 'What lies behind it is still being built' : '', next);
    if (playing && !tested && match.stage && match.winner === 0) reached(match.stage.n + 1);
  }
  if (!playing && match.winner !== -1 && match.tick > match.overAt + 120) restartDemo();
  if (playing && !paused && goesOn() && match.tick > match.overAt + (match.stage!.way >= 0 ? 85 : 130)) again();
  if (render) composer.render(dt);
}

(async () => {
  try {
    // the full-size drawings only where the screen can show them
    const half = coarse || Math.min(screen.width, screen.height) * devicePixelRatio < 1000 || renderer.capabilities.maxTextureSize < 4096 ? 0.5 : 1;
    loading.total = 8; loading.onStep = () => { const p = Math.min(100, Math.round((loading.done / loading.total) * 100)); $('#load b').style.width = p + '%'; };
    const effects = await atlas(fxData, ['art/fx.webp'], 1, half), dark = await atlas(kfxData, ['art/kfx.webp'], 1, half); await street.load(effects, half); scene.add(street.group); ways = new Ways(scene); fx = new Effects(effects, dark); scene.add(fx.group);
    for (const a of [effects, dark]) for (const t of a.tex) renderer.initTexture(t);
  } catch (e) { $('#load').textContent = 'The game could not start. Try another browser.'; throw e; }
  resize(); await start(null); sound.settled(); account.open(); { const on = () => { if (menus.invited) menus.online(); else menus.show(false); }; if (!sound.awake && location.hash !== '#test') menus.title(on); else if (menus.invited) on(); }
  if (location.hash === '#test') (window as unknown as Record<string, unknown>).dod = { account, start, get room() { return room; }, menus, advance, get match() { return match; }, input, views, camera };
  else requestAnimationFrame(t => { last = t; frame(t); });
})();
