import * as THREE from 'three';
import foodPic from '../assets/ui/food.webp?inline';
import { SHOTS } from '../sim/moves';
import { KAOS, PILLAR } from '../sim/sim';
import type { GameEvent, Match, Shot } from '../sim/types';
import { Atlas, BLEND, depthScale, ground, quad, Sprite, VERT } from './atlas';

const TEAM = [new THREE.Vector3(0.35, 0.65, 1), new THREE.Vector3(1, 0.42, 0.3)];
// round light, shadow, shock ring, wall cracks
const SHAPE = `uniform float uKind, uK, uSeed; uniform vec3 uC; varying vec2 vUv; varying vec2 vW; float h(float n){ return fract(sin(n * 127.1) * 43758.5453); }
void main(){ vec2 p = vUv * 2. - 1.; float l = length(p); float a = 0., add = 0.; vec3 c = uC;
  if (uKind < .5) { a = pow(max(0., 1. - l), 2.) * uK; add = 1.; }
  else if (uKind < 1.5) { a = smoothstep(1., .35, l) * uK; }
  else if (uKind < 2.5) { float R = 1. - pow(1. - uK, 3.); float w = .10 * (1. - uK); a = smoothstep(w, w * .5, abs(l - R * .85)); vec3 ink = vec3(.03, .03, .08); c = mix(ink, uC * 1.05, smoothstep(w * .62, w * .4, abs(l - R * .85))); a *= smoothstep(1., .7, uK); }
  else if (uKind > 4.5) { a = (smoothstep(.62, .97, l) * .34 + .035 + .16 * smoothstep(.55, .0, length(p - vec2(-.42, .5)))) * smoothstep(1., .985, l) * uK; c = mix(uC, vec3(1.), smoothstep(.93, .98, l) * .8); }
  else if (uKind > 3.5) { float an = atan(p.y, p.x) / 6.2832 + .5, r1 = smoothstep(.035, .012, abs(l - .95)), r2 = smoothstep(.022, .008, abs(l - .72)), tk = step(abs(fract(an * 12.) - .5), .07) * step(.76, l) * step(l, .92); float hand = smoothstep(.03, .01, abs(sin((an - uSeed) * 6.2832)) * l) * step(cos((an - uSeed) * 6.2832), 0.) * step(l, .68), h2 = smoothstep(.035, .012, abs(sin((an - uSeed * .14) * 6.2832)) * l) * step(cos((an - uSeed * .14) * 6.2832), 0.) * step(l, .45); a = (max(max(r1, r2 * .7), max(tk, max(hand, h2))) * .85 + .10 * step(l, .95)) * uK; }
  else { float an = atan(p.y, p.x) / 6.2832 + .5, n = 13., s = floor(an * n), f = fract(an * n) - .5; float len = .45 + .55 * h(s + uSeed); float st = l * 8., j0 = h(floor(st) + s * 3. + uSeed), j1 = h(floor(st) + 1. + s * 3. + uSeed); float jag = (mix(j0, j1, fract(st)) - .5) * .8; float w = (.02 * (1. - l / len) + .006) ; float d = abs(f - jag * smoothstep(0., .3, l)) * l; a = step(l, len) * smoothstep(w, w * .5, d) * step(.05, l); float cr = smoothstep(.02, .0, abs(l - .38 - .06 * h(s + 5.)) ) * step(.35, h(s + 2.)); a = max(a, cr); c = mix(vec3(.02, .02, .05), uC, smoothstep(w * .5, w * .2, d) * .9); a *= uK; }
  gl_FragColor = vec4(c * a, a * (1. - add)); }`;

interface Bit { x: number; y: number; vx: number; vy: number; g: number; floor: number; len: number; wid: number; rot: number; spin: number; life: number; age: number; c: [number, number, number]; aim: boolean }
interface Pop { s: Sprite; age: number; dur: number; x: number; y: number; size: number; on: boolean }
interface Shape { q: THREE.Mesh; m: THREE.ShaderMaterial; age: number; dur: number; from: number; on: boolean }
const BITS = 260;
const BURST = [0, 0, 1, 2, 3, 3, 9, 10, 11]; // the frames with the big black middle would hide the fighters

// shot: page with its drawings, clip, light it throws on the street
/** How much wider and higher than an ordinary fighter. */
const BULK: Record<string, [number, number]> = { briefkees: [2.1, 1.5], cragg: [1.6, 1.5], craggex: [1.45, 1.35] };
const HERO: Record<string, [page: string, clip: string, light: [number, number, number] | null]> = {
  pole: ['mfx', 'staff', null], staff: ['mfx', 'staff', null], tornado: ['mfx', 'tornado', [1, 0.25, 0.4]], bolt: ['mfx', 'bolt', [0.75, 0.45, 1]], flame: ['mfx', 'fire', [1, 0.5, 0.15]], guard: ['mfx', 'guard', null], quake: ['mfx', '', null],
  carrot: ['jfx', 'carrot', null], bigcarrot: ['jfx', 'carrot', null], soil: ['jfx', '', null], vine: ['jfx', 'vine', null], bug: ['jfx', 'bug', null], boom: ['jfx', '', [1, 0.6, 0.2]],
  tee: ['tfx', 'ball', null], loose: ['tfx', 'ball', null], freekick: ['tfx', 'ball', [1, 0.25, 0.8]], banana: ['tfx', 'ball', [1, 0.25, 0.8]], smashball: ['tfx', 'ball', [1, 0.25, 0.8]],
  tremor: ['cfx', '', null], case: ['vfx', 'case', null], crash1: ['vfx', '', null], crash2: ['vfx', '', null], crash3: ['vfx', '', null], spire: ['cfx', '', null], rubble: ['cfx', '', null], crater: ['cfx', '', null], plates: ['cfx', '', [1, 0.6, 0.2]], spike: ['cfx', 'spikes', [1, 0.55, 0.15]], boulder: ['cfx', 'boulder', null],
  iceball: ['bfx', 'iceball', [0.35, 0.8, 1]], frostpuff: ['bfx', 'iceball', [0.35, 0.8, 1]], icicle: ['bfx', 'icicle', [0.35, 0.8, 1]], bigicicle: ['bfx', 'icicle', [0.35, 0.8, 1]], fireball: ['bfx', 'fire', [1, 0.5, 0.15]], violet: ['bfx', 'ki', [0.65, 0.3, 1]], ray: ['bfx', '', [0.65, 0.3, 1]], slug: ['bfx', '', null], knife: ['bfx', 'knife', null],
  star: ['gfx', 'star', null], kunai: ['gfx', 'kunai', null], smoke: ['gfx', 'smoke', null], rope: ['gfx', 'kunai', null], bullet: ['gfx', '', null], beam: ['gfx', '', [1, 0.75, 0.25]], skull: ['gfx', 'skull', [0.45, 0.95, 0.25]], angel: ['gfx', 'angel', [1, 0.85, 0.4]], coin: ['gfx', 'coin', null], safe: ['gfx', 'safe', null],
};

const EL: [number, number, number][] = [[1, 0.5, 0.12], [0.5, 0.88, 1], [1, 0.9, 0.35]]; // fire, ice, lightning
const LIT: [number, number, number][] = [[1, 0.5, 0.15], [0.35, 0.8, 1], [0.55, 0.65, 1]];
HERO.karc = ['efx', '', LIT[2]]; HERO.kroot = ['efx', '', null]; HERO.kmini = ['efx', 'disc1', null]; HERO.spikeup = HERO.spike;
for (const e of [0, 1, 2]) { HERO[`kblast${e}`] = HERO[`kdrop${e}`] = HERO[`kball${e}`] = ['efx', `ball${e}`, LIT[e]]; HERO[`kdisc${e}`] = ['efx', `disc${e}`, LIT[e]]; HERO[`ktotem${e}`] = ['efx', `totem${e}`, LIT[e]]; }
HERO.kwhirl = ['efx', 'whirl', LIT[1]]; HERO.kzap = ['efx', 'bolt', LIT[2]];

export class Effects {
  group = new THREE.Group(); shake = 0; zoom = 0;
  private pops: Pop[] = []; private shapes: Shape[] = []; private waves: { s: Sprite; m: Sprite; g: THREE.Mesh }[] = []; private shadows: THREE.Mesh[] = [];
  private bits: Bit[] = []; private inst: THREE.InstancedBufferGeometry; private A: THREE.InstancedBufferAttribute; private B: THREE.InstancedBufferAttribute; private emit = 0;
  glow: { x: number; c: THREE.Vector3 } | null = null;

  private odd: { s: Sprite; g: THREE.Mesh }[] = []; private tiles: Sprite[] = []; private lines: THREE.Mesh[] = []; private tile = 0; private line = 0;
  /** Drawings that only some fighters need; filled in when they join. */
  art: Record<string, Atlas> = {};
  private dark: Atlas;
  constructor(private a: Atlas, k: Atlas) {
    this.dark = { ...k, ppu: 1 };
    for (let i = 0; i < 14; i++) { const s = new Sprite({ ...a, ppu: 5 }, 400 + i); s.mesh.visible = false; this.group.add(s.mesh); this.pops.push({ s, age: 0, dur: 1, x: 0, y: 0, size: 1, on: false }); }
    for (let i = 0; i < 14; i++) { const q = this.shape(2, 390); q.visible = false; this.shapes.push({ q, m: q.material as THREE.ShaderMaterial, age: 0, dur: 1, from: 1, on: false }); }
    const g = this.inst = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 0, -1, 0, 1, 0, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.A = new THREE.InstancedBufferAttribute(new Float32Array(BITS * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(BITS * 4), 4); g.setAttribute('iA', this.A); g.setAttribute('iB', this.B); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ ...BLEND, vertexShader: 'attribute vec4 iA, iB; varying vec2 p; varying vec3 c; void main(){ p = position.xy; c = iB.rgb; float s = sin(iA.w), k = cos(iA.w); vec2 q = position.xy * vec2(iA.z, iB.a); q = vec2(q.x * k - q.y * s, q.x * s + q.y * k) + iA.xy; gl_Position = projectionMatrix * viewMatrix * vec4(q, 0., 1.); }',
      fragmentShader: 'varying vec2 p; varying vec3 c; void main(){ float d = abs(p.x) + abs(p.y); vec3 k = mix(vec3(1.), c, smoothstep(.22, .42, d)); k = mix(k, vec3(.03, .02, .08), smoothstep(.7, .78, d)); gl_FragColor = vec4(k, 1.) * smoothstep(1., .92, d); }' });
    const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 450; this.group.add(q);
  }
  private shape(kind: number, order: number) { const m = new THREE.ShaderMaterial({ ...BLEND, vertexShader: VERT, fragmentShader: SHAPE, uniforms: { uKind: { value: kind }, uK: { value: 1 }, uSeed: { value: 0 }, uC: { value: new THREE.Vector3(1, 1, 1) } } }), q = quad(m, order); this.group.add(q); return q; }
  private pop(x: number, y: number, size: number, dur: number, cool = false) {
    const p = this.pops.find(o => !o.on) ?? this.pops[0]; p.on = true; p.age = 0; p.dur = dur; p.x = x; p.y = y; p.size = size; p.s.mesh.rotation.z = Math.random() * 6.28; p.s.u.uSwap.value = cool ? 2 : 0; p.s.mesh.visible = true;
  }
  private put(kind: number, x: number, y: number, w: number, h: number, dur: number, c: THREE.Vector3) {
    const s = this.shapes.find(o => !o.on) ?? this.shapes[0]; s.on = true; s.age = 0; s.dur = dur; s.from = kind; s.m.uniforms.uKind.value = kind; s.m.uniforms.uC.value.copy(c); s.m.uniforms.uSeed.value = Math.floor(Math.random() * 99); s.q.position.set(x, y, 0); s.q.scale.set(w, h, 1); s.q.visible = true; s.q.renderOrder = kind === 3 ? 60 : 390;
  }
  private spray(n: number, x: number, y: number, floor: number, dir: number, speed: number, c: [number, number, number], len = 9, up = 0.5, g = 520) {
    for (let i = 0; i < n; i++) { if (this.bits.length >= BITS) this.bits.shift(); const a = (Math.random() - 0.5) * 2.6 + (dir < 0 ? Math.PI : 0), v = speed * (0.35 + Math.random() * 0.9); this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + up * speed * 0.6, g, floor, len: len * (0.5 + Math.random()), wid: 1.1 + Math.random() * 1.5, rot: 0, spin: 0, life: 0.25 + Math.random() * 0.35, age: 0, c, aim: true }); }
  }
  /** A little page: the food of stage mode, and things simple enough to draw in code. */
  private drawn: Atlas = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!; g.lineJoin = g.lineCap = 'round';
    const line = (w: number, col: string, ...p: number[]) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }, poly = (col: string, edge: string, w: number, ...p: number[]) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = col; g.lineWidth = w; g.strokeStyle = edge; g.stroke(); g.fill(); };
    line(11, '#120d0a', 34, 290, 214, 290); line(5, '#b9803f', 34, 290, 214, 290); poly('#3a3d46', '#120d0a', 5, 208, 274, 248, 290, 208, 306, 216, 290); for (const x of [14, 26, 38]) { poly('#7a35d0', '#120d0a', 5, x, 290, x - 8, 274, x + 8, 274, x + 16, 290); poly('#5a22a4', '#120d0a', 5, x, 290, x - 8, 306, x + 8, 306, x + 16, 290); }
    line(11, '#120d0a', 34, 372, 214, 372); line(5, '#8a5a2c', 34, 372, 214, 372); poly('#3a3d46', '#120d0a', 5, 208, 356, 248, 372, 208, 388, 216, 372); for (const x of [14, 26, 38]) { poly('#f4c33c', '#120d0a', 5, x, 372, x - 8, 356, x + 8, 356, x + 16, 372); poly('#c98a1c', '#120d0a', 5, x, 372, x - 8, 388, x + 8, 388, x + 16, 372); }
    // void dagger: black inside, cold light round it, a thinning trail
    const tail = g.createLinearGradient(262, 0, 380, 0); tail.addColorStop(0, 'rgba(90,120,255,0)'); tail.addColorStop(1, 'rgba(130,170,255,.8)'); g.fillStyle = tail; g.beginPath(); g.moveTo(262, 292); g.lineTo(390, 272); g.lineTo(390, 312); g.fill();
    g.shadowColor = '#6f9bff'; g.shadowBlur = 14; poly('#0a0714', '#bcd4ff', 7, 368, 292, 392, 274, 440, 279, 502, 292, 440, 305, 392, 310); g.shadowBlur = 0; poly('#0a0714', '#e8f1ff', 2.5, 368, 292, 392, 274, 440, 279, 502, 292, 440, 305, 392, 310); line(3, '#5a3fd0', 392, 292, 478, 292);
    const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = true; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; const im = new Image(); im.onload = () => { g.drawImage(im, 0, 0); t.needsUpdate = true; }; im.src = foodPic; const k = 8;
    return { ppu: 1, h: [4096], tex: [t], clips: { arrow: [[0, 0, 260 * k, 256 * k, 60 * k, 128 * k, 30 * k]], gilt: [[0, 0, 342 * k, 256 * k, 60 * k, 128 * k, 30 * k]], dagger: [[0, 256 * k, 262 * k, 256 * k, 60 * k, 150 * k, 30 * k]], meat: [[0, 0, 0, 256 * k, 256 * k, 128 * k, 248 * k]], orange: [[0, 256 * k, 0, 256 * k, 256 * k, 128 * k, 248 * k]] } as Atlas['clips'] }; })();
  private rocks: { s: Sprite; g: THREE.Mesh }[] = []; private absorbed = new Map<number, number>();
  /** Earth pillars, and the shields that stand in front of somebody. */
  private stone(m: Match, part: number, time: number, at: (id: number) => { x: number; y: number; z: number }) {
    const a = this.art.cfx, held = m.fighters.filter(f => f.shield > 0), n = a ? m.pillars.length + held.length : 0;
    while (this.rocks.length < n) { const s = new Sprite(this.dark, 100, true), g = this.shape(1, 45); s.u.uArc.value = -1; (g.material as THREE.ShaderMaterial).uniforms.uC.value.set(0.01, 0.01, 0.03); this.group.add(s.mesh); this.rocks.push({ s, g }); }
    this.rocks.forEach((o, i) => {
      const u = o.s.u; o.s.mesh.visible = o.g.visible = i < n; if (i >= n) return; o.s.a = a; o.s.mesh.rotation.z = 0; u.uAlpha.value = 1; u.uFlash.value = 0; u.uRimDir.value.set(0.6, 0.6); (o.g.material as THREE.ShaderMaterial).uniforms.uK.value = 0.8;
      if (i < m.pillars.length) {
        const p = m.pillars[i], t = p.t + part, d = depthScale(p.z), f = ground(p.z), up = Math.min(1, t / 6), k = up < 1 ? 1.12 * Math.sin(up * 1.9) : 1, old = PILLAR.life - t < 40 ? Math.sin(time * 60) * 1.2 : 0, worn = p.hp < PILLAR.hp;
        o.s.set('pillar', 0, p.x + old, f - 3, p.face, (110 / 800) * d, k); u.uSwap.value = p.team ? 11 : 0; o.s.mesh.rotation.z = worn ? 0.045 * p.face : 0; u.uFlash.value = Math.max(0, 0.6 - t * 0.1); o.s.mesh.renderOrder = 100 + p.z; o.g.position.set(p.x, f, 0); o.g.scale.set(104 * d, 24, 1);
      } else {
        const q = held[i - m.pillars.length], p = at(q.id), d = depthScale(p.z), f = ground(p.z), age = 150 - q.shield, k = Math.min(1, 0.3 + age * 0.14), hit = Math.max(0, 1 - (time - (this.absorbed.get(q.id) ?? -9)) * 5), out = q.shield < 24 && Math.floor(time * 16) % 2 === 0;
        o.s.set('shield', 0, p.x + q.face * (39 - 5 * hit), f + (p.y + 50 + 1.6 * Math.sin(time * 4)) * d, q.face, (98 / 707) * d * k); o.s.mesh.scale.x *= 0.5; u.uSwap.value = q.team ? 11 : 0; u.uAlpha.value = out ? 0.45 : 0.95; u.uFlash.value = hit * 0.55; o.s.mesh.renderOrder = 101 + p.z; o.g.visible = false;
      }
    });
  }
  private domes: { g: THREE.Mesh; d: THREE.Mesh }[] = [];
  /** Time bubbles, and what the elements do to somebody. */
  private magic(m: Match, part: number, time: number, at: (id: number) => { x: number; y: number; z: number }) {
    const on = m.fighters.filter(f => f.bubble > 0 && f.hp > 0); while (this.domes.length < on.length) this.domes.push({ g: this.shape(4, 46), d: this.shape(5, 330) });
    this.domes.forEach((o, i) => {
      const f = on[i]; o.g.visible = o.d.visible = !!f; if (!f) return; const p = at(f.id), y = ground(p.z), left = f.bubble - part, k = Math.min(1, (KAOS.bubble - left) / 7, left / 10) , grow = 0.6 + 0.4 * Math.max(0, k), out = left < 45 && Math.floor(time * 9) % 2 ? 0.55 : 1;
      for (const q of [o.g, o.d]) { const u = (q.material as THREE.ShaderMaterial).uniforms; u.uK.value = Math.max(0, k) * out; u.uC.value.set(...(f.team ? [1, 0.55, 0.75] : [0.68, 0.7, 1]) as [number, number, number]); u.uSeed.value = -time * 0.16; }
      o.g.position.set(p.x, y, 0); o.g.scale.set(KAOS.wide * 2 * grow, KAOS.deep * 1.12 * grow, 1); o.d.position.set(p.x, y + 48, 0); o.d.scale.set(KAOS.wide * 2 * grow, 190 * grow, 1);
    });
    if (this.emit <= 0.018) return;
    for (const f of m.fighters) {
      if (f.hp <= 0) continue; const p = at(f.id), y = ground(p.z) + p.y;
      if (f.rage > 1 && Math.random() < 0.55) this.spray(1, p.x + (Math.random() - 0.5) * 44, y + Math.random() * 60, -999, 1, 18, [1, 0.16, 0.08], 8, 5, -90);
      if (f.giftT > 0 && (f.giftT > 40 || f.giftT % 8 < 4) && Math.random() < 0.45) this.spray(1, p.x + (Math.random() - 0.5) * 36, y + Math.random() * 40, -999, 1, 14, EL[f.gift], 6, 5, -70);
      if (f.ache > 0 && Math.random() < 0.5) this.spray(1, p.x + (Math.random() - 0.5) * 30, y + 15 + Math.random() * 55, -999, Math.random() < 0.5 ? 1 : -1, f.acheIs === 2 ? 130 : 30, EL[f.acheIs], f.acheIs === 2 ? 9 : 7, f.acheIs === 2 ? 0.3 : 4, f.acheIs === 2 ? 0 : -90);
      if (f.state === 'dizzy' && f.jolt) this.spray(2, p.x + (Math.random() - 0.5) * 34, y + 10 + Math.random() * 65, -999, Math.random() < 0.5 ? 1 : -1, 170, Math.random() < 0.5 ? EL[2] : [0.5, 0.75, 1], 12, 0.3, 0);
    }
  }
  private bottles: { s: Sprite; g: THREE.Mesh }[] = [];
  /** Rain on the ground, or dust. */
  wet = true;
  reset() { this.bits = []; for (const p of this.pops) { p.on = false; p.s.mesh.visible = false; } for (const s of this.shapes) { s.on = false; s.q.visible = false; } this.shake = this.zoom = 0; }

  /** who: the fighter it happens to; rings round the big ones are as big as they are. */
  event(e: GameEvent, team: number, who = '') {
    const [wide, high] = BULK[who] ?? [1, 1];
    const s = depthScale(e.z), y = ground(e.z) + e.y * s, f = ground(e.z), foe = TEAM[1 - team] ?? TEAM[0], gold: [number, number, number] = [1, 0.62, 0.12], water: [number, number, number] = this.wet ? [0.55, 0.78, 1] : [0.86, 0.72, 0.52];
    switch (e.kind) {
      case 'hit': this.pop(e.x, y, 0.13 + e.power * 0.04, 0.15); this.spray(5, e.x, y, f, e.face, 200, gold, 7); this.shake = Math.max(this.shake, 0.9); break;
      case 'knock': this.pop(e.x, y, 0.22 + e.power * 0.045, 0.2); this.put(2, e.x, y, 64, 64, 0.24, new THREE.Vector3(1, 0.8, 0.4)); this.spray(10, e.x, y, f, e.face, 330, gold, 10); this.shake = Math.max(this.shake, 3); this.zoom = 1; break;
      case 'wall': { const edge = e.x - e.face * 16; this.put(3, edge, y + 6, 250, 250, 0.9, new THREE.Vector3(0.85, 0.92, 1)); this.pop(edge, y + 6, 0.52, 0.24); this.put(2, edge, y + 6, 165, 165, 0.4, new THREE.Vector3(0.8, 0.9, 1)); this.spray(34, edge, y, f, e.face, 460, [0.75, 0.78, 0.9], 12, 0.7); this.shake = 9; this.zoom = 1; break; }
      case 'block': this.pop(e.x, y, 0.15, 0.13, true); this.spray(5, e.x, y, f, -e.face, 200, [0.5, 0.75, 1], 7); break;
      case 'break': this.pop(e.x, y, 0.34, 0.22, true); this.put(2, e.x, y, 78, 78, 0.3, foe); this.spray(26, e.x, y, f, e.face, 380, [0.6, 0.8, 1], 12); this.shake = Math.max(this.shake, 4); break;
      case 'parry': this.put(2, e.x, y, 92, 92, 0.35, new THREE.Vector3(1, 0.85, 0.4)); this.pop(e.x, y, 0.24, 0.17); this.spray(16, e.x, y, f, 1, 360, [1, 0.9, 0.5], 12); this.zoom = 1; break;
      case 'cast': this.put(2, e.x - (wide > 1 ? e.face * 10 : 0), y, 64 * wide, 64 * high, 0.25, TEAM[team] ?? TEAM[0]); break;
      case 'frozen': case 'thaw': case 'frost': { const ice: [number, number, number] = [0.55, 0.9, 1]; this.splash(e.x, f, e.kind === 'frost' ? 5 : 16, 230, ice); this.spray(e.kind === 'frost' ? 3 : 12, e.x, y, f, e.face, 210, ice, 8, 0.6); if (e.kind !== 'frost') this.put(2, e.x, y, 100, 100, 0.25, new THREE.Vector3(...ice)); break; }
      case 'thud': this.put(2, e.x, f, 110 * e.power, 32 * e.power, 0.35, this.wet ? new THREE.Vector3(0.45, 0.65, 0.9) : new THREE.Vector3(0.7, 0.55, 0.38)); this.splash(e.x, f, 12 * e.power, 190, water); this.shake = Math.max(this.shake, 1.6 * e.power); break;
      case 'land': case 'jump': this.put(2, e.x, f, 62 * wide, 18 * wide, 0.3, this.wet ? new THREE.Vector3(0.4, 0.6, 0.85) : new THREE.Vector3(0.62, 0.5, 0.36)); this.splash(e.x, f, 7, 130, water); break;
      case 'step': this.splash(e.x, f, 4 * e.power, 105, water); break;
      case 'burst': this.shake = Math.max(this.shake, 2.5 + e.power * 2.6); this.zoom = Math.max(this.zoom, e.power * 0.4); this.put(2, e.x, f, 150 * e.power, 44 * e.power, 0.4, TEAM[team] ?? TEAM[0]); this.splash(e.x, f, 12 * e.power, 200 + 60 * e.power, water); break;
      case 'swap': this.put(2, e.x, y, 110, 110, 0.3, new THREE.Vector3(0.3, 0.45, 1)); for (let i = 0; i < 18; i++) this.spray(1, e.x + (Math.random() - 0.5) * 24, y + (Math.random() - 0.5) * 60, f, Math.random() < 0.5 ? -1 : 1, 130, [0.05, 0.05, 0.14], 11, 0.4, 60); break;
      case 'click': this.pop(e.x + e.face * 8, y - 2, 0.12, 0.14, true); break;
      case 'gun': this.pop(e.x + e.face * 6, ground(e.z) + 69 * s, 0.17, 0.1); this.spray(3, e.x - e.face * 30, ground(e.z) + 68 * s, f, -e.face, 110, gold, 4, 1.4); this.glowFor(e.x, 0.08, [1, 0.8, 0.45]); break;
      case 'bolt': if (e.power < 1) { this.put(2, e.x, f, 100, 30, 0.25, new THREE.Vector3(1, 0.9, 0.4)); break; } this.shake = 7; this.zoom = 1; this.put(2, e.x, f, 221, 65, 0.45, new THREE.Vector3(0.75, 0.45, 1)); this.spray(26, e.x, f + 8, f, 1, 420, [0.75, 0.5, 1], 13, 1.2); this.spray(14, e.x, f + 8, f, -1, 420, [1, 0.9, 0.6], 11, 1.2); break;
      case 'beam': this.shake = Math.max(this.shake, 4); this.put(2, e.x + e.face * 14, ground(e.z) + 68 * s, 120, 120, 0.3, new THREE.Vector3(1, 0.8, 0.3)); break;
      case 'slam': { const q = e.power === 0.75 ? 0.6 : e.power < 1 ? 0.5 : e.power > 1 && e.power < 1.5 ? e.power : 1, n = Math.round(12 * q); // the hammer's shock is half the size of a real fall
        this.shake = Math.max(this.shake, q < 1 ? 5 : 8); this.zoom = Math.max(this.zoom, 0.8 * q); this.put(3, e.x, f, 230 * q, 74 * q, 0.8, new THREE.Vector3(0.7, 0.75, 0.9)); this.put(2, e.x, f, 280 * q, 82 * q, 0.42, new THREE.Vector3(0.6, 0.75, 1)); this.splash(e.x, f, 26 * q, 300 * q, water);
        this.spray(n, e.x, f + 4, f, 1, 300 * q, [0.35, 0.36, 0.44], 8, 1.3); this.spray(n, e.x, f + 4, f, -1, 300 * q, [0.35, 0.36, 0.44], 8, 1.3); break; }
      case 'heal': for (let i = 0; i < 22; i++) this.spray(1, e.x + (Math.random() - 0.5) * 50, f + Math.random() * 60, -999, 1, 26, i % 3 ? [0.35, 1, 0.5] : [1, 0.9, 0.4], 7, 6, -90); this.put(2, e.x, y, 110 * wide, 110 * high, 0.45, new THREE.Vector3(0.45, 1, 0.55)); break;
      case 'smoke': for (let i = 0; i < 16; i++) this.spray(1, e.x + (Math.random() - 0.5) * 60, y, f, i % 2 ? 1 : -1, 150, [0.24, 0.22, 0.32], 12, 0.7, 40); break;
      case 'coin': this.pop(e.x, ground(e.z) + 60 * s, 0.1, 0.16); this.spray(6, e.x, ground(e.z) + 58 * s, f, e.face, 140, gold, 5); break;
      case 'mach': this.shake = Math.max(this.shake, 3); this.zoom = Math.max(this.zoom, 0.6); this.put(2, e.x, y, 150, 150, 0.3, new THREE.Vector3(0.75, 0.92, 1)); this.put(2, e.x + e.face * 60, y, 70, 120, 0.34, new THREE.Vector3(1, 1, 1)); this.spray(18, e.x, y, f, -e.face, 380, [0.75, 0.9, 1], 16, 0.2, 60); this.splash(e.x, f, 14, 240, water); break;
      case 'dig': case 'pull': this.splash(e.x + e.face * 34, f, 16, 200, [0.36, 0.23, 0.13]); this.shake = Math.max(this.shake, 1.2); break;
      case 'vine': this.shake = Math.max(this.shake, 3); this.splash(e.x, f, 26, 280, [0.36, 0.23, 0.13]); this.put(2, e.x, f, 120, 34, 0.3, new THREE.Vector3(0.5, 0.85, 0.35)); break;
      case 'boom': this.shake = 8; this.zoom = 1; this.pop(e.x, f + 40 * s, 1.25, 0.42); this.pop(e.x - 34, f + 22 * s, 0.6, 0.3); this.pop(e.x + 38, f + 58 * s, 0.7, 0.34); this.put(2, e.x, f + 30 * s, 300, 300, 0.45, new THREE.Vector3(1, 0.6, 0.2)); this.put(2, e.x, f, 320, 90, 0.5, new THREE.Vector3(1, 0.8, 0.4)); this.spray(26, e.x, f + 20, f, 1, 460, [1, 0.55, 0.12], 14, 1.1); this.spray(26, e.x, f + 20, f, -1, 460, [0.45, 0.9, 0.2], 9, 1.1); break;
      case 'rise': this.shake = Math.max(this.shake, 5 * e.power); this.put(3, e.x, f, 190 * e.power, 56 * e.power, 0.8, new THREE.Vector3(1, 0.62, 0.2)); this.splash(e.x, f, 24, 300, [0.3, 0.3, 0.35]); this.splash(e.x, f, 8, 260, [1, 0.6, 0.15]); break;
      case 'rock': this.spray(9, e.x, y, f, 1, 240, [0.3, 0.3, 0.35], 8, 0.8); this.spray(9, e.x, y, f, -1, 240, [0.3, 0.3, 0.35], 8, 0.8); this.spray(5, e.x, y, f, 1, 200, [1, 0.6, 0.15], 6, 0.8); this.shake = Math.max(this.shake, 1.6); break;
      case 'crumble': { const n = Math.round(26 * e.power); for (let i = 0; i < 4; i++) { this.spray(n / 2, e.x, f + 20 + i * 22, f, i % 2 ? 1 : -1, 160 + 260 * e.power, [0.3, 0.3, 0.35], 13, 0.5); } this.spray(n, e.x, y, f, 1, 300 * e.power, [1, 0.6, 0.15], 8, 0.8); if (e.power >= 1) { this.shake = Math.max(this.shake, 7); this.zoom = Math.max(this.zoom, 0.8); this.put(2, e.x, f + 34, 240, 240, 0.35, new THREE.Vector3(1, 0.68, 0.3)); this.put(2, e.x, f, 260, 74, 0.4, new THREE.Vector3(0.9, 0.75, 0.5)); } break; }
      case 'absorb': this.put(2, e.x, y, 84 * wide, 100 * high, 0.25, new THREE.Vector3(1, 0.68, 0.2)); this.spray(8, e.x, y, f, e.face, 190, [1, 0.6, 0.15], 7); this.spray(5, e.x, y, f, e.face, 160, [0.3, 0.3, 0.35], 6); this.absorbed.set(e.who, this.now); break;
      case 'rage': this.put(2, e.x, ground(e.z) + 60 * s, 260, 260, 0.6, new THREE.Vector3(1, 0.12, 0.08)); this.shake = Math.max(this.shake, 9); for (let i = 0; i < 34; i++) this.spray(1, e.x + (Math.random() - 0.5) * 60, f + Math.random() * 80, -999, Math.random() < 0.5 ? 1 : -1, 90, [1, 0.2, 0.1], 10, 6, -110); break;
      case 'roar': this.put(2, e.x + e.face * 8, ground(e.z) + 78 * s, 170, 170, 0.45, new THREE.Vector3(1, 0.6, 0.2)); this.shake = Math.max(this.shake, 4); break;
      case 'shed': this.shake = 10; this.zoom = 1.3; this.pop(e.x, y, 0.95, 0.3); this.put(2, e.x, y, 320, 320, 0.45, new THREE.Vector3(1, 0.65, 0.2)); this.put(3, e.x, f, 280, 84, 0.9, new THREE.Vector3(1, 0.65, 0.25)); this.spray(26, e.x, y, f, 1, 480, [1, 0.6, 0.15], 14, 0.7); this.spray(26, e.x, y, f, -1, 480, [1, 0.6, 0.15], 14, 0.7); break;
      case 'spill': this.spray(9, e.x, y, f, 1, 190, [0.45, 0.8, 0.4], 7, 1); this.spray(9, e.x, y, f, -1, 190, [0.45, 0.8, 0.4], 7, 1); break;
      case 'cash': this.put(2, e.x, ground(e.z) + (e.y - 6) * s, 58 * wide, 74 * high, 0.22, new THREE.Vector3(0.5, 1, 0.45)); this.spray(7, e.x, y, f, 1, 110, [0.55, 1, 0.45], 6, 1.4); break;
      case 'jolt': this.spray(9, e.x, y, f, 1, 230, EL[2], 11, 0.6, 90); this.spray(9, e.x, y, f, -1, 230, [0.5, 0.75, 1], 11, 0.6, 90); break;
      case 'burn': { const c = EL[Math.min(2, e.power - 1)]; this.spray(4, e.x, y, f, 1, 90, c, 6, 1.6, -60); this.spray(4, e.x, y, f, -1, 90, c, 6, 1.6, -60); break; }
      case 'element': { const c = EL[e.power - 1]; this.put(2, e.x, y, 96, 96, 0.32, new THREE.Vector3(...c)); this.put(2, e.x, f, 150, 42, 0.36, new THREE.Vector3(...c)); this.spray(14, e.x, y, f, 1, 190, c, 8, 0.8, 60); this.spray(14, e.x, y, f, -1, 190, c, 8, 0.8, 60); break; }
      case 'gift': { const c = EL[e.power - 1]; this.put(2, e.x, y, 130, 130, 0.45, new THREE.Vector3(...c)); for (let i = 0; i < 18; i++) this.spray(1, e.x + (Math.random() - 0.5) * 46, f + Math.random() * 60, -999, 1, 26, c, 8, 6, -90); break; }
      case 'warp': { const c = EL[e.power - 1]; this.put(2, e.x, y, 70, 150, 0.3, new THREE.Vector3(...c)); this.put(2, e.x, f, 120, 34, 0.34, new THREE.Vector3(1, 1, 1)); for (let i = 0; i < 16; i++) this.spray(1, e.x + (Math.random() - 0.5) * 34, f + Math.random() * 90, -999, i % 2 ? 1 : -1, 40, i % 3 ? c : [1, 0.75, 0.9], 9, 5, -60); break; }
      case 'bubble': this.put(2, e.x, y, 270 * e.power, 220 * e.power, 0.4, new THREE.Vector3(0.75, 0.65, 1)); this.put(2, e.x, f, 270, 76, 0.4, new THREE.Vector3(0.9, 0.85, 1)); break;
      case 'topple': this.spray(12, e.x, y, f, 1, 260, [0.36, 0.26, 0.18], 12, 0.6); this.spray(12, e.x, y, f, -1, 260, [0.36, 0.26, 0.18], 12, 0.6); this.spray(8, e.x, y, f, 1, 220, gold, 6, 0.8); this.splash(e.x, f, 14, 220, [0.4, 0.38, 0.36]); this.shake = Math.max(this.shake, 2.5 * e.power); break;
      case 'grab': this.pop(e.x, y, 0.18, 0.14, true); break;
      case 'whistle': this.put(2, e.x + e.face * 14, ground(e.z) + 50 * s, 60, 60, 0.25, new THREE.Vector3(1, 1, 1)); break;
      case 'ko': this.pop(e.x, y, 0.62, 0.4); this.put(2, e.x, y, 150, 150, 0.6, new THREE.Vector3(1, 0.7, 0.35)); this.spray(40, e.x, y, f, e.face, 520, gold, 18); this.shake = 9; this.zoom = 1.6; break;
    }
  }
  private flash: { x: number; until: number; c: THREE.Vector3 } | null = null; private now = 0;
  private glowFor(x: number, dur: number, c: [number, number, number]) { this.flash = { x, until: this.now + dur, c: new THREE.Vector3(...c) }; }
  /** A straight line between two points: rope, or the track of a bullet. */
  private stretch(x0: number, y0: number, x1: number, y1: number, wide: number, order: number, look: boolean | 2) {
    let q = this.lines[this.line++];
    if (!q) { q = quad(new THREE.ShaderMaterial({ ...BLEND, vertexShader: VERT, uniforms: { uHot: { value: 0 }, uLen: { value: 1 } }, fragmentShader: `uniform float uHot, uLen; varying vec2 vUv; void main(){ float d = abs(vUv.y * 2. - 1.); vec4 c;
      if (uHot > 1.5) { float a = smoothstep(1., .1, d); c = vec4(mix(vec3(.25, .5, 1.), vec3(1., 1., .92), smoothstep(.5, .2, d)) * a, a * .4); } else
      if (uHot > .5) { float a = pow(vUv.x, 1.6) * smoothstep(1., .2, d); c = vec4(mix(vec3(1., .62, .15), vec3(1., 1., .9), smoothstep(.55, .1, d)) * a, a * .5); }
      else { float t = fract(vUv.x * uLen / 5. + d * .3); vec3 k = mix(vec3(.45, .30, .17), vec3(.80, .62, .38), step(.5, t)); c = vec4(mix(k, vec3(.05, .03, .05), smoothstep(.55, .7, d)), 1.); }
      gl_FragColor = c; }` }), order); this.group.add(q); this.lines.push(q); }
    const m = q.material as THREE.ShaderMaterial, l = Math.hypot(x1 - x0, y1 - y0); m.uniforms.uHot.value = look === 2 ? 2 : look ? 1 : 0; m.uniforms.uLen.value = l; q.visible = l > 1; q.renderOrder = order; q.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); q.scale.set(l, wide, 1); q.rotation.z = Math.atan2(y1 - y0, x1 - x0);
  }
  private splash(x: number, f: number, n: number, v: number, c: [number, number, number]) { for (let i = 0; i < n; i++) { if (this.bits.length >= BITS) this.bits.shift(); const a = 0.35 + Math.random() * 2.4; this.bits.push({ x: x + (Math.random() - 0.5) * 18, y: f, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (0.5 + Math.random() * 0.7), g: 620, floor: f - 1, len: 3 + Math.random() * 3.5, wid: 0.9 + Math.random() * 0.8, rot: 0, spin: 0, life: 0.5, age: 0, c, aim: true }); } }

  sync(m: Match, part: number, time: number, dt: number, at: (id: number) => { x: number; y: number; z: number }) {
    this.now = time; this.tile = this.line = 0;
    for (const f of m.fighters) if (f.hold && f.move === 'reel') { const a = at(f.id), b = at(f.hold); this.stretch(a.x + f.face * 30, ground(a.z) + 58, b.x, ground(b.z) + 48, 3.4, 99.5 + Math.max(a.z, b.z), false); }
    while (this.shadows.length < m.fighters.length) { const q = this.shape(1, 45); (q.material as THREE.ShaderMaterial).uniforms.uC.value.set(0.01, 0.01, 0.03); this.shadows.push(q); }
    this.shadows.forEach((q, i) => { const f = m.fighters[i]; q.visible = !!f && !(f.state === 'dead' && f.t > 75); if (!f) return; const p = at(f.id), k = 1 / (1 + p.y / 90), flat = f.state === 'lie' || f.state === 'dead' ? 1.5 : 1; q.position.set(p.x, ground(p.z) + 1, 0); q.scale.set(66 * k * flat, 15 * k, 1); (q.material as THREE.ShaderMaterial).uniforms.uK.value = 0.75 * k; });
    const waves = m.shots.filter(s => s.kind === 'crescent' || s.kind === 'edge'), odd = m.shots.filter(s => s.kind !== 'crescent' && s.kind !== 'edge');
    while (this.waves.length < waves.length) { const s = new Sprite({ ...this.a, ppu: 6.4 }, 300), r = new Sprite({ ...this.a, ppu: 6.4 }, 41); r.u.uMirror.value = 1; r.u.uAlpha.value = 0.8; this.group.add(s.mesh, r.mesh); this.waves.push({ s, m: r, g: this.shape(0, 46) }); }
    this.glow = null; this.emit += dt; this.stone(m, part, time, at); this.magic(m, part, time, at);
    const food = m.stage?.food ?? []; while (this.bottles.length < food.length) { const s = new Sprite(this.drawn, 90); this.group.add(s.mesh); this.bottles.push({ s, g: this.shape(0, 46) }); }
    this.bottles.forEach((o, i) => { const b = food[i]; o.s.mesh.visible = o.g.visible = !!b; if (!b) return; const f = ground(b.z), fall = Math.max(0, 1 - (b.t + part) / 14), y = f + 260 * fall * fall + (fall ? 0 : 2 + 2 * Math.sin(time * 4 + i)); o.s.set(b.kind, 0, b.x, y, 1, 30 / 2048); o.s.mesh.renderOrder = 100 + b.z; const u = (o.g.material as THREE.ShaderMaterial).uniforms; u.uC.value.set(1, 0.95, 0.8); u.uK.value = 0.5 + 0.2 * Math.sin(time * 5); o.g.position.set(b.x, f + 14, 0); o.g.scale.set(90, 80, 1); });
    // money: a loose note while it flies, a bundle on the floor
    const v = this.art.vfx; if (v) for (const b of m.money) {
      let q = this.tiles[this.tile++]; if (!q) { q = new Sprite(v, 300); this.group.add(q.mesh); this.tiles.push(q); } const d = depthScale(b.z), f = ground(b.z), t = b.t + part, air = b.y > 0, left = 270 - t;
      q.a = v; q.mesh.visible = left > 70 || Math.floor(time * 12) % 3 > 0; q.u.uSwap.value = 0; q.u.uTail.value = 0; q.u.uAlpha.value = 1; q.u.uFlash.value = air ? 0 : 0.1 + 0.1 * Math.sin(time * 6 + b.id);
      if (air) { q.set('note', 0, b.x + b.vx * part, f + (b.y + 8) * d, 1, (24 / 300) * d, 0.35 + 0.65 * Math.abs(Math.cos(t * 0.42 + b.id))); q.mesh.rotation.z = Math.sin(t * 0.33 + b.id * 2.1) * 0.8; } else { q.set('bundle', 0, b.x, f - 3, b.id % 2 ? 1 : -1, (25 / 340) * d * Math.min(1.15, 0.8 + t * 0.02)); q.mesh.rotation.z = 0; }
      q.mesh.renderOrder = 99 + b.z;
    }
    // sparks gather at the muzzle before the beam, so the other side sees them coming
    for (const f of m.fighters) if (f.state === 'move' && f.move === 'laser' && f.t < 24 && this.emit > 0.018) {
      const p = at(f.id), d = depthScale(p.z), x = p.x + f.face * 44, y = ground(p.z) + 69 * d, k = f.t / 24;
      if (Math.random() < 0.7) this.pop(x, y, 0.05 + 0.13 * k, 0.07); this.put(2, x, y, 14 + 60 * (1 - (f.t % 8) / 8), 14 + 60 * (1 - (f.t % 8) / 8), 0.08, new THREE.Vector3(1, 0.8, 0.3));
      this.spray(1, x, y, ground(p.z), Math.random() < 0.5 ? 1 : -1, 60 + 90 * k, [1, 0.8, 0.3], 5); this.glow = { x, c: new THREE.Vector3(1, 0.8, 0.3) };
    }
    for (const f of m.fighters) if (f.state === 'move' && f.move === 'beam' && f.t < 32 && this.emit > 0.018) { // light gathers in BenniWr's hands
      const p = at(f.id), d = depthScale(p.z), x = p.x - f.face * 16, y = ground(p.z) + 46 * d, k = f.t / 32, c: [number, number, number] = [0.7, 0.35, 1]; this.pop(x, y, 0.06 + 0.2 * k, 0.07, true); this.put(2, x, y, 20 + 90 * (1 - (f.t % 8) / 8), 20 + 90 * (1 - (f.t % 8) / 8), 0.08, new THREE.Vector3(...c)); this.spray(1, x, y, ground(p.z), Math.random() < 0.5 ? 1 : -1, 60 + 90 * k, c, 5); this.glow = { x, c: new THREE.Vector3(...c) };
    }
    for (const f of m.fighters) if (f.state === 'move' && f.move === 'turn' && f.charge > 0 && f.t < 17) { // SJO winds up: the glove glows, and at the end he burns white-hot
      const p = at(f.id), d = depthScale(p.z), x = p.x - f.face * 20, y = ground(p.z) + 56 * d, k = Math.min(1, f.charge / 40), hot = k >= 1, c: [number, number, number] = hot ? [1, 0.95, 0.7] : [1, 0.62 - 0.25 * k, 0.12]; this.glow = { x: p.x, c: new THREE.Vector3(...c).multiplyScalar(0.5 + k) };
      if (this.emit > 0.018) { const r = 26 + 70 * k; this.pop(x, y, 0.05 + 0.16 * k + (hot ? 0.06 : 0), 0.07); this.put(2, x, y, r * (1.5 - (f.charge % 8) / 8), r * (1.5 - (f.charge % 8) / 8), 0.09, new THREE.Vector3(...c)); this.spray(1 + Math.round(2 * k), x, y, ground(p.z), Math.random() < 0.5 ? 1 : -1, 60 + 150 * k, c, 5); if (hot) this.put(2, p.x, ground(p.z) + 4, 60 + 90 * ((f.charge % 10) / 10), 18 + 26 * ((f.charge % 10) / 10), 0.12, new THREE.Vector3(1, 0.75, 0.3)); }
    }
    // ablaze: small flames stand on whoever burns, and go out with the damage that is left
    const fire = this.art.mfx ?? this.art.efx; if (fire) for (const f of m.fighters) if (f.ache > 0 && f.acheIs === 0 && f.hp > 0) {
      const p = at(f.id), d = depthScale(p.z), low = f.state === 'lie', k = Math.min(1, 0.45 + f.ache / 30);
      [[-15, 4, 46], [13, 1, 54], [-1, 24, 42]].forEach(([dx, dy, h], i) => { let q = this.tiles[this.tile++]; if (!q) { q = new Sprite(fire, 300); this.group.add(q.mesh); this.tiles.push(q); } q.a = fire; q.mesh.visible = true; q.u.uSwap.value = 0; q.u.uTail.value = 0; q.u.uFlash.value = 0; q.u.uAlpha.value = 0.5 + 0.3 * k;
        q.set('fire', (time * 15 + i * 2.7) % 8, p.x + dx * (low ? 2.4 : 1), ground(p.z) + (p.y + (low ? 2 : dy) + h * k * (low ? 0.75 : 1) * 0.42) * d, 1, ((h * k * (low ? 0.75 : 1)) / 768) * d); q.mesh.rotation.z = -Math.PI / 2 + 0.1 * Math.sin(time * 9 + i * 2); q.mesh.renderOrder = 101 + p.z; });
      if (!this.glow) this.glow = { x: p.x, c: new THREE.Vector3(0.8, 0.4, 0.12).multiplyScalar(k) };
    }
    const ice = this.art.bfx ?? this.art.efx; if (ice) for (const f of m.fighters) if (f.state === 'dizzy' && f.iced && !f.jolt) { // frozen to the floor
      const p = at(f.id), d = depthScale(p.z), k = Math.min(1, f.t / 3); for (const [dx, h, flip] of [[-15, 62, -1], [13, 74, 1]]) { let q = this.tiles[this.tile++]; if (!q) { q = new Sprite(ice, 300); this.group.add(q.mesh); this.tiles.push(q); } q.a = ice; q.mesh.visible = true; q.mesh.rotation.z = 0; q.u.uSwap.value = 0; q.u.uTail.value = 0; q.u.uAlpha.value = 0.62; q.set('icicle', 0, p.x + dx, ground(p.z) - 4, flip as 1 | -1, (h / 452) * d, k); q.mesh.renderOrder = 101 + p.z; }
    }
    this.waves.forEach((w, i) => {
      const s = waves[i]; w.s.mesh.visible = w.m.mesh.visible = w.g.visible = !!s; if (!s) return;
      const x = s.x - s.vx * (1 - part), k = depthScale(s.z) * Math.min(1, 0.55 + (s.t + part) * 0.12), y = ground(s.z) + 43 * k, c = TEAM[s.team] ?? TEAM[0], fr = (time * 24) % 10;
      w.s.set('wave', fr, x, y + 1.2 * Math.sin(time * 30), s.face, k); w.m.set('wave', fr, x, ground(s.z) - 36 * k, s.face, k, -0.8); w.s.u.uSwap.value = w.m.u.uSwap.value = s.team ? 2 : 0; w.m.u.uTime.value = time; w.s.mesh.renderOrder = 100 + s.z;
      const u = (w.g.material as THREE.ShaderMaterial).uniforms; u.uC.value.copy(c); u.uK.value = 0.62 + 0.1 * Math.sin(time * 37); w.g.position.set(x, ground(s.z) + 12, 0); w.g.scale.set(330, 200, 1); this.glow = { x, c };
      if (this.emit > 0.018) for (let n = 0; n < 2; n++) { if (this.bits.length >= BITS) this.bits.shift(); this.bits.push({ x: x - s.face * (8 + Math.random() * 26), y: y + (Math.random() - 0.5) * 78, vx: -s.face * (30 + Math.random() * 120), vy: (Math.random() - 0.3) * 70, g: -60, floor: -999, len: 3 + Math.random() * 7, wid: 1 + Math.random() * 1.6, rot: 0, spin: 0, life: 0.25 + Math.random() * 0.3, age: 0, c: [c.x * 0.8, c.y * 0.8, c.z], aim: true }); }
    });
    while (this.odd.length < odd.length) { const s = new Sprite(this.dark, 300), g = this.shape(0, 46); this.group.add(s.mesh); this.odd.push({ s, g }); }
    this.odd.forEach((o, i) => { const s = odd[i]; o.s.mesh.visible = o.g.visible = !!s; if (s) { (o.g.material as THREE.ShaderMaterial).uniforms.uKind.value = 0; if (s.kind === 'roar') o.s.mesh.visible = o.g.visible = false; else if (s.kind === 'arrow' || s.kind === 'gilt' || s.kind === 'dagger') { const d = depthScale(s.z); o.g.visible = false; o.s.a = this.drawn; o.s.u.uAlpha.value = 1; o.s.u.uFlash.value = 0; o.s.u.uSwap.value = 0; const dagger = s.kind === 'dagger'; o.s.set(s.kind, 0, s.x - s.vx * (1 - part), ground(s.z) + (dagger ? 50 + s.y : 58 + s.y) * d, s.face, (dagger ? 74 : 46) / 2048 * d); if (dagger) { o.g.visible = true; const u = (o.g.material as THREE.ShaderMaterial).uniforms; u.uC.value.set(0.35, 0.45, 1); u.uK.value = 0.35; o.g.position.set(s.x, ground(s.z) + 14, 0); o.g.scale.set(130, 70, 1); } o.s.mesh.rotation.z = 0; o.s.mesh.renderOrder = 101 + s.z; } else if (HERO[s.kind]) this.hero(o.s, o.g, s, s.t + part, part, time, at); else { o.s.a = this.dark; this.special(o.s, o.g, s, s.t + part, time); } } });
    for (let i = this.tile; i < this.tiles.length; i++) this.tiles[i].mesh.visible = false;
    for (let i = this.line; i < this.lines.length; i++) this.lines[i].visible = false;
    if (this.flash && time < this.flash.until) this.glow = this.flash;
    if (this.emit > 0.018) this.emit = 0;
  }
  /** Everything the four newer fighters throw. */
  private hero(p: Sprite, g: THREE.Mesh, s: Shot, t: number, part: number, time: number, at: (id: number) => { x: number; y: number; z: number }) {
    const K = SHOTS[s.kind], [page, clip, light] = HERO[s.kind], a = this.art[page], d = depthScale(s.z), f = ground(s.z), end = Math.max(0, Math.min(1, (K.life - t) / 4)), own = K.follow ? at(s.owner) : null;
    const x = own ? own.x + s.face * s.off : s.x - s.vx * (s.drag ?? 1) * (1 - part), y = f + (own ? own.y : s.y - (K.g ? s.vy * (s.drag ?? 1) * (1 - part) : 0)) * d, reach = K.grow ? Math.min(1, t / K.grow) : 1, order = 101 + s.z;
    p.mesh.visible = !!a && !!clip; g.visible = !!light; if (!a) return;
    p.a = a; p.mesh.rotation.z = 0; p.mesh.renderOrder = order; p.u.uAlpha.value = 1; p.u.uFlash.value = 0; p.u.uSwap.value = 0;
    let gx = x, wide = 200, high = 150, power = 0.5;
    switch (s.kind) {
      case 'pole': { const from = 26, to = K.box[0] + (K.box[1] - K.box[0]) * reach * (end < 1 ? 0.4 + 0.6 * end : 1), cx = x + s.face * (from + to) / 2; p.set('staff', 0, cx, y + 54 * d, s.face, 0.135 * d); p.mesh.scale.x = to - from; p.mesh.position.x = cx; break; }
      case 'staff': p.set('staff', 0, x, y + 44 * d, s.face, 0.13 * d); p.mesh.rotation.z = -s.face * t * 0.75; break;
      case 'tornado': p.set('tornado', (t * 0.55) % 7, x, y - 5, s.face, (150 / 735) * d * Math.min(1, 0.4 + t * 0.12)); p.u.uSwap.value = s.team ? 5 : 0; p.u.uAlpha.value = end; wide = 280; high = 200; if (s.team) this.tint(g, 0.3, 0.5, 1); break;
      case 'case': p.set('case', 0, x, y + 43 * d, s.face, (37 / 300) * d); p.mesh.rotation.z = -s.face * t * 0.62; if (this.emit > 0.018) this.spray(1, x - s.face * 12, y + 43 * d, f, -s.face, 70, [0.45, 0.8, 0.4], 6, 0.4, 120); break;
      case 'star': p.set('star', 0, x, y + 53 * d, s.face, 0.135 * d); p.mesh.rotation.z = -s.face * t * 1.3; break;
      case 'kunai': p.set('kunai', 0, x, y + 12 * d, s.face, 0.125 * d); p.mesh.rotation.z = s.face * Math.atan2(s.vy, Math.abs(s.vx)) + s.vz * -0.04; break;
      case 'carrot': case 'bigcarrot': { const big = s.kind === 'bigcarrot'; p.set('carrot', 0, x, y + 54 * d, s.face, (big ? 0.215 : 0.115) * d); p.mesh.rotation.z = Math.sin(t * 0.9) * 0.07; if (big && this.emit > 0.018) this.spray(1, x - s.face * 40, y + (40 + Math.random() * 28) * d, f, -s.face, 90, [1, 0.6, 0.2], 6, 0.3, 60); break; }
      case 'soil': this.soil(a, x - s.face * (t * K.vx + 10), x + s.face * 12, f, d, order - 1, 1); if (this.emit > 0.018) this.splash(x, f, 3, 150, [0.36, 0.23, 0.13]); break;
      case 'vine': { const fade = Math.min(1, (K.life - t) / 8); this.soil(a, x - s.face * (s.off + 10), x, f, d, order - 1, fade); p.set('vine', Math.min(17, t * 0.66), x - s.face * 4, y - 5, s.face, 0.4 * d); p.u.uAlpha.value = Math.min(1, fade * 2); break; }
      case 'bug': { const left = K.life - t, hot = left < 34 && Math.floor(t / (left < 14 ? 2 : 4)) % 2 === 0, pulse = 1 + (hot ? 0.09 : 0); p.set('bug', (t * 0.42) % 12, x, y - 2, s.face, 0.27 * d * pulse * Math.min(1, 0.5 + t * 0.08)); p.u.uFlash.value = hot ? 0.45 : 0; if (this.emit > 0.018) this.spray(1, x - s.face * 2, y + 47 * d, f, Math.random() < 0.5 ? 1 : -1, 70, [1, 0.8, 0.3], 4, 0.9); break; }
      case 'smoke': { const k = Math.min(1, t / 7); p.set('smoke', (t * 0.16) % 4, x, y - 6, s.face, 0.23 * d * (0.5 + 0.5 * k) * (1 + (1 - Math.min(1, (K.life - t) / 20)) * 0.12)); p.u.uAlpha.value = 0.9 * k * Math.min(1, (K.life - t) / 20); p.mesh.renderOrder = order + 25; break; }
      case 'rope': { const tip = x + s.face * (K.box[0] + (K.box[1] - K.box[0]) * reach); this.stretch(x + s.face * 38, y + 58 * d, tip - s.face * 14, y + 52 * d, 3.4, order - 0.5, false); p.set('kunai', 0, tip, y + 52 * d, s.face, 0.12 * d); break; }
      case 'bolt': p.set('bolt', Math.min(7, t < 13 ? (t * 0.6) % 4 : 4 + (t - 13) * 0.4), x, y - 12, s.face, (255 / 691) * d, 1.2); p.u.uFlash.value = t < 2 ? 0.7 : 0; wide = 440; high = 325; power = 0.75 * end; break;
      case 'flame': { const k = (0.35 + 0.65 * reach) * (0.7 + 0.3 * end); p.set('fire', (t * 0.6) % 8, x + s.face * (15 + 96 * k), y + 45 * d, s.face, (205 / 768) * k * d); p.u.uAlpha.value = end; gx = x + s.face * 110; wide = 420; high = 240; power = 0.6 * end; break; }
      case 'guard': p.set('guard', (t * 0.29) % 8, x, y - 1, s.face, (112 / 794) * d); break;
      case 'iceball': p.set('iceball', 0, x, y + 54 * d, s.face, 0.2 * d); p.mesh.rotation.z = 0.06 * Math.sin(t * 1.1); if (this.emit > 0.018) this.spray(1, x - s.face * 14, y + (44 + Math.random() * 20) * d, f, -s.face, 80, [0.5, 0.9, 1], 5, 0.2, 160); break;
      case 'fireball': case 'violet': p.set(clip, 0, x, y + 54 * d, s.face, (0.2 + 0.012 * Math.sin(t * 2.3)) * d); p.mesh.rotation.z = 0.05 * Math.sin(t * 1.7); break;
      case 'frostpuff': { const k = t / K.life; p.set('iceball', 0, x + s.face * 10 * k, y + 60 * d, s.face, (0.12 + 0.20 * k) * d); p.u.uAlpha.value = 0.85 * (1 - k); if (this.emit > 0.018) this.spray(3, x, y + 60 * d, f, s.face, 260, [0.6, 0.9, 1], 6, 0.35); wide = 190; high = 150; power = 0.5 * (1 - k); break; }
      case 'icicle': case 'bigicicle': { const big = s.kind === 'bigicicle', k = Math.min(1, t / 3) * Math.min(1, (K.life - t) / 5); p.set('icicle', 0, x, y - 3, s.face, ((big ? 138 : 88) / 452) * d, Math.max(0.03, k)); wide = big ? 210 : 130; high = 130; power = 0.45 * k; if (t < 4 && this.emit > 0.018) this.splash(x, f, 4, 240, [0.6, 0.92, 1]); break; }
      case 'knife': p.set('knife', 0, x, y + 56 * d, s.face, 0.1 * d); p.mesh.rotation.z = s.vz * -0.05; break;
      case 'slug': this.stretch(x - s.face * 44, y + 58 * d, x + s.face * 6, y + 58 * d, 3.8 * d, order, true); break;
      case 'bullet': this.stretch(x - s.face * 62, y + 69 * d, x + s.face * 6, y + 69 * d, 4.2 * d, order, true); break;
      case 'ray': case 'beam': { const violet = s.kind === 'ray', c: [number, number, number] = violet ? [0.7, 0.35, 1] : [1, 0.75, 0.2], mid = violet ? 57 : 69, fat = violet ? 1.7 : 1, len = (K.box[1] - K.box[0] + 24) * reach, n = Math.max(1, Math.round(len / 230)), step = len / n, w = d * (0.55 + 0.45 * end) * Math.min(1, 0.4 + t * 0.2);
        for (let i = 0; i < n; i++) { let q = this.tiles[this.tile++]; if (!q) { q = new Sprite(a, 300); this.group.add(q.mesh); this.tiles.push(q); } q.a = a; q.mesh.visible = true; q.mesh.rotation.z = 0; q.u.uSwap.value = 0; q.set('laser', (t * 0.7 + i * 3) % 8, x + s.face * (K.box[0] - 2 + step * (i + 0.5)), y + mid * d, s.face, (step + 0.6) / 666, w * 212 * fat * d / step); q.u.uTail.value = i === n - 1 ? 0.3 : 0; q.mesh.renderOrder = order; q.u.uAlpha.value = end; }
        gx = x + s.face * 170; wide = 460; high = 230; power = 0.6 * end; if (this.emit > 0.018) { this.pop(x + s.face * 46, y + mid * d, (0.2 + 0.05 * Math.random()) * fat, 0.07); this.spray(2, x + s.face * (60 + Math.random() * 220), y + mid * d, f, s.face, 200, c, 7); } break; }
      case 'skull': p.set('skull', (t * 0.6) % 8, x, y + (44 + 3 * Math.sin(time * 9 + s.id)) * d, s.face, 0.175 * d); wide = 230; break;
      case 'angel': p.set('angel', (t * 0.4) % 7, x, y + (18 + 4 * Math.sin(time * 5 + s.id)) * d, 1, 0.115 * d); wide = 150; break;
      case 'spike': case 'spikeup': { const k = Math.min(1, t / 3) * Math.min(1, (K.life - t) / 5); p.set('spikes', 0, x, y - 3, s.face, (78 / 571) * d, Math.max(0.03, k)); p.u.uSwap.value = s.team ? 11 : 0; if (s.team) this.tint(g, 0.2, 0.55, 1); wide = 120; high = 110; power = 0.4 * k; break; }
      case 'tee': { // where the ball is before he meets it: on the floor, flicked up, or thrown up over his head
        const by = s.by, h = by === 'kick' ? 10 : by === 'curve' ? 10 + Math.max(0, 66 * Math.sin(Math.min(1, Math.max(0, t - 3) / 17) * 2.3)) : 10 + 92 * Math.min(1, t / 15) ** 0.7, off = by === 'bicycle' ? 14 * Math.min(1, t / 15) : by === 'curve' ? 10 * Math.min(1, t / 17) : 0; const last = by === 'curve' ? 19 : by === 'kick' ? 16 : 15;
        p.mesh.visible = t < last; const base = by === 'bicycle' ? f : y; p.set('ball', 0, x + s.face * off, base + (by === 'bicycle' ? Math.max(h, 10) + own!.y * 0.75 : h) * d, 1, (21 / 260) * d); p.mesh.rotation.z = by === 'kick' ? 0 : -s.face * t * 0.3; break; }
      case 'loose': p.set('ball', 0, x, y + 10 * d, 1, (21 / 260) * d); p.mesh.rotation.z = s.face * t * 0.3; p.u.uAlpha.value = Math.min(1, (K.life - t) / 24); break;
      case 'freekick': case 'banana': case 'smashball': { const h = s.kind === 'smashball' ? 10 : s.kind === 'banana' ? 56 : 64; p.set('ball', 0, x, y + h * d, 1, (22 / 260) * d); p.mesh.rotation.z = -s.face * t * 0.7; this.stretch(x - s.face * 46, y + h * d + (K.g ? -s.vy * 2 : 0), x, y + h * d, 9 * d, order - 0.5, true); if (this.emit > 0.018) this.spray(1, x - s.face * 8, y + h * d, f, -s.face, 90, [1, 0.35, 0.85], 6, 0.3, 120); wide = 130; high = 110; power = 0.35; gx = x; break; }
      case 'boulder': p.set('boulder', 0, x, y + 20 * d, s.face, (58 / 504) * d); p.mesh.rotation.z = -s.face * t * 0.16; if (this.emit > 0.018) this.spray(1, x, y + 20, f, -s.face, 90, [0.36, 0.25, 0.16], 6, 0.3); break;
      case 'plates': { // the suit in pieces, thrown out all around
        const P: [string, number, number, number, number][] = [['horn', 6.4, 13.5, 0.3, 0.17], ['plate', -5.8, 10.5, 0.24, 0.14], ['plate', 7.4, 7.5, -0.3, 0.14], ['fist', 4, 9, 0.35, 0.13], ['fist', -7.2, 6.5, -0.32, 0.13], ['slab', -3, 13, 0.26, 0.13], ['slab', 2, 6, -0.2, 0.13], ['piston', -4.6, 8.6, 0.4, 0.12]];
        for (const [name, vx, vy, spin, size] of P) { let q = this.tiles[this.tile++]; if (!q) { q = new Sprite(a, 300); this.group.add(q.mesh); this.tiles.push(q); } const h = 48 + vy * t - 0.68 * t * t; q.a = a; q.mesh.visible = true; q.set(name, 0, x + vx * t, f + Math.max(8, h) * d, vx > 0 ? 1 : -1, size * d); q.mesh.rotation.z = -spin * Math.min(t, 19); q.u.uTail.value = 0; q.u.uSwap.value = s.team ? 11 : 0; q.u.uAlpha.value = end; q.mesh.renderOrder = order + 1; }
        wide = 420; high = 260; power = 0.6 * end; break; }
      case 'kblast0': case 'kblast1': case 'kblast2': p.set(clip, 0, x, y + 57 * d, s.face, (0.155 + 0.01 * Math.sin(t * 2.3)) * d * Math.min(1, 0.6 + t * 0.12)); p.u.uAlpha.value = end; wide = 150; high = 110; power = 0.4; break;
      case 'kdrop0': case 'kdrop1': case 'kdrop2': p.set(clip, 0, x, y + 10 * d, s.face, 0.155 * d); p.mesh.rotation.z = -s.face * 0.54; wide = 150; high = 110; power = 0.4; break;
      case 'kball0': case 'kball1': case 'kball2': p.set(clip, 0, x, y + 55 * d, s.face, (0.25 + 0.012 * Math.sin(t * 2.3)) * d); p.mesh.rotation.z = 0.05 * Math.sin(t * 1.7); break;
      case 'kmini': p.set('disc1', 0, x, y + 40 * d, Math.floor(t / 2) % 2 ? 1 : -1, 0.12 * d); p.u.uAlpha.value = end; break;
      case 'karc': { // the current leaps over from the one it hit first
        const o = at(s.aim ?? s.owner), od = depthScale(o.z), ax = o.x, ay = ground(o.z) + (o.y + 48) * od, by = y + 48 * d, n = 7, jag = (i: number, k: number) => (i === 0 || i === n ? 0 : Math.sin(i * 2.5 + k * 7.7 + Math.floor(t * 0.8) * 4.1) * 13 * d);
        for (const k of [0, 1]) for (let i = 0; i < n; i++) this.stretch(ax + ((x - ax) * i) / n, ay + ((by - ay) * i) / n + jag(i, k), ax + ((x - ax) * (i + 1)) / n, ay + ((by - ay) * (i + 1)) / n + jag(i + 1, k), (k ? 7 : 13) * end, order + 40, 2);
        wide = 220; high = 160; power = 0.6 * end; break; }
      case 'kdisc0': case 'kdisc1': case 'kdisc2': { const still = t > (K.stop ?? 0), closing = K.last ? t - K.last.at : -1; p.set(clip, 0, x, y + (40 + (still ? 2 * Math.sin(time * 7) : 0)) * d, still && Math.floor(t / 2) % 2 ? (s.face > 0 ? -1 : 1) : s.face, (s.kind === 'kdisc2' ? 0.54 : 0.36) * d * (closing > 0 ? 1.25 : 1)); p.u.uFlash.value = closing > 0 && closing < 2.5 ? 0.6 : 0; p.u.uAlpha.value = end; break; }
      case 'ktotem0': case 'ktotem1': case 'ktotem2': { const up = Math.min(1, t / 7), k = up < 1 ? 1.1 * Math.sin(up * 1.9) : 1, down = Math.min(1, (K.life - t) / 8); p.set(clip, 0, x, y - 3 - 20 * (1 - down), s.face, (100 / 480) * d, Math.max(0.03, k * (0.3 + 0.7 * down))); p.u.uAlpha.value = down; p.u.uFlash.value = Math.max(0, 0.6 - t * 0.09); p.mesh.renderOrder = 100 + s.z; wide = 160; high = 150; power = 0.35;
        if (s.kind === 'ktotem0' && t > 12 && t < K.life - 6) { const q = this.extra(a), on = Math.min(1, (t - 12) / 7) * Math.min(1, (K.life - 6 - t) / 5); q.set('fire', (t * 0.6) % 8, x + s.face * (22 + 54 * on), y + (76 - 14 * on) * d, s.face, (118 / 426) * on * d, 1.2); q.mesh.rotation.z = -s.face * 0.3; q.mesh.renderOrder = order; gx = x + s.face * 70; wide = 330; power = 0.55 * on; } break; }
      case 'kwhirl': p.set('whirl', (t * 0.55) % 7, x, y - 4, s.face, (122 / 500) * d * Math.min(1, 0.4 + t * 0.12)); p.u.uAlpha.value = Math.min(1, (K.life - t) / 8) * 0.95; wide = 220; break;
      case 'kzap': { const from = K.from ?? 0; p.mesh.visible = t >= from; if (t < from) { power = 0.3; wide = 110; high = 60; break; } p.set('bolt', Math.min(7, (t - from) * 0.75), x, y - 9, s.face, (150 / 432) * d, 1.5); p.u.uFlash.value = t < from + 2 ? 0.6 : 0; wide = 260; high = 220; power = 0.6 * end; break; }
      case 'coin': p.set('coin', 0, x, y + 6 * d, s.face, 0.085 * d); p.mesh.scale.x *= Math.max(0.12, Math.abs(Math.cos(t * 0.7))); break;
      case 'safe': { p.set('safe', 0, x, y + 38 * d, 1, 0.135 * d); p.mesh.rotation.z = 0.06 * Math.sin(s.id * 7); p.mesh.renderOrder = order + 20; const u = (g.material as THREE.ShaderMaterial).uniforms; g.visible = true; u.uKind.value = 1; u.uC.value.set(0, 0, 0.02); u.uK.value = Math.max(0.2, 0.8 - s.y / 330); g.position.set(x, f, 0); g.scale.set(110, 26, 1); return; }
    }
    if (!light) return;
    const u = (g.material as THREE.ShaderMaterial).uniforms; if ((s.kind !== 'tornado' && s.kind !== 'spike' && s.kind !== 'spikeup') || !s.team) u.uC.value.set(...light); u.uK.value = power; g.position.set(gx, f + 20, 0); g.scale.set(wide, high, 1); this.glow = { x: gx, c: u.uC.value };
    if (this.emit > 0.018 && s.kind !== 'beam' && s.kind !== 'ray') this.spray(1, gx + (Math.random() - 0.5) * wide * 0.4, y + Math.random() * 80, f, Math.random() < 0.5 ? -1 : 1, 90, [u.uC.value.x, u.uC.value.y, u.uC.value.z], 6, 0.9, 80);
  }
  /** One more drawing for this picture. */
  private extra(a: Atlas) { let q = this.tiles[this.tile++]; if (!q) { q = new Sprite(a, 300); this.group.add(q.mesh); this.tiles.push(q); } q.a = a; q.mesh.visible = true; q.mesh.rotation.z = 0; q.u.uSwap.value = 0; q.u.uTail.value = 0; q.u.uAlpha.value = 1; q.u.uFlash.value = 0; return q; }
  /** A row of dug-up earth between two points. */
  private soil(a: Atlas, x0: number, x1: number, f: number, d: number, order: number, alpha: number) {
    const len = Math.abs(x1 - x0), n = Math.max(1, Math.round(len / 62)), step = len / n;
    for (let i = 0; i < n; i++) { let q = this.tiles[this.tile++]; if (!q) { q = new Sprite(a, 300); this.group.add(q.mesh); this.tiles.push(q); } q.a = a; q.mesh.visible = true; q.mesh.rotation.z = 0; q.u.uSwap.value = 0; q.set('soil', 0, Math.min(x0, x1) + step * (i + 0.5), f - 4, i % 2 ? 1 : -1, (step * 1.3) / 900 * d, 1.5); q.u.uTail.value = 0; q.mesh.renderOrder = order; q.u.uAlpha.value = alpha; q.u.uFlash.value = 0; q.u.uSwap.value = 0; }
  }
  private tint(g: THREE.Mesh, r: number, gr: number, b: number) { (g.material as THREE.ShaderMaterial).uniforms.uC.value.set(r, gr, b); }
  /** Kries: hanging cut, void burst, sphere of cuts, cross cut, rift. t in ticks. */
  private special(p: Sprite, g: THREE.Mesh, s: Shot, t: number, time: number) {
    const K = SHOTS[s.kind], left = K.life - t, d = depthScale(s.z), y = ground(s.z), c = TEAM[s.team] ?? TEAM[0], u = (g.material as THREE.ShaderMaterial).uniforms, wide = K.box[1] - K.box[0], end = Math.max(0, Math.min(1, left / 5));
    let light = end; p.u.uSwap.value = s.team ? 2 : 0; p.mesh.rotation.z = 0; p.mesh.renderOrder = 101 + s.z; p.u.uAlpha.value = 1; p.u.uFlash.value = 0;
    if (s.kind === 'cut') { // a new thin cut every few ticks, each at another angle
      const n = Math.floor(t / 3.5), q = (t / 3.5) % 1, a = [1.15, -0.7, 0.35, 1.9, -0.2, 0.9, -1.2][n % 7], S = (0.165 + 0.025 * (n % 3)) * d; p.set('rift', q < 0.4 ? 13 : 14, s.x, y + 44 * d, s.face, S, q < 0.4 ? 0.8 : 1.6); p.mesh.position.set(s.x, y + (44 + 7 * Math.sin(n * 2.1)) * d, 0); p.mesh.rotation.z = a; p.u.uAlpha.value = Math.min(1, 1.5 - q) * end; light *= 0.6;
    } else if (s.kind.startsWith('burst')) {
      const grow = 0.55 + 0.45 * Math.min(1, t / 4), S = (wide * 1.3) / 640 * d * grow; p.set('surge', Math.min(8, (t / K.life) * 9.4), s.x, y - 8, s.face, S, s.kind === 'burst3' ? 1.05 : 1.12); p.mesh.position.y += 0.43 * 640 * S; p.u.uAlpha.value = end; p.u.uFlash.value = Math.max(0, 0.8 - t * 0.3);
    } else if (s.kind === 'sphere') {
      const on = Math.min(1, t / 3), closing = K.last ? Math.max(0, t - K.last.at) : 0, S = (wide * 1.12) / 470 * d * on * (closing ? Math.max(0.05, 1 + Math.min(closing, 2) * 0.12 - Math.max(0, closing - 2) * 0.24) : 1); p.set('sphere', (t * 0.8) % 11, s.x, y + 50 * d, s.face, S); p.u.uFlash.value = closing > 0 && closing < 2 ? 0.8 : 0;
    } else if (s.kind === 'cross') { p.set('cross', Math.min(8, t * 0.6), s.x, y + 46 * d, s.face, (wide * 1.35) / 563 * d * (0.8 + 0.2 * Math.min(1, t / 2))); p.u.uFlash.value = Math.max(0, 0.7 - t * 0.35);
    } else { // rift: a hairline first, then it tears open
      const from = K.from ?? 0, f = t < from ? 14 : t < from + 9 ? (t - from) * 1.1 : Math.min(14, 10 + (t - from - 9) * 0.6); p.set('rift', f, s.x, y + 36 * d, s.face, (wide * 1.1) / 666 * d, t < from ? 1 : 1.35); if (t < from) light = 0.3;
    }
    u.uC.value.copy(c).multiplyScalar(0.9); u.uK.value = 0.6 * light; g.position.set(s.x, y + 14, 0); g.scale.set(wide * 2.1 + 90, 170, 1); if (light > 0.3) this.glow = { x: s.x, c };
    if (this.emit > 0.018 && t > (K.from ?? 0)) for (let n = 0; n < (s.kind === 'burst3' ? 3 : 1); n++) { if (this.bits.length >= BITS) this.bits.shift(); this.bits.push({ x: s.x + (Math.random() - 0.5) * wide, y: y + Math.random() * 60, vx: (Math.random() - 0.5) * 90, vy: 60 + Math.random() * 190, g: 60, floor: y - 2, len: 3 + Math.random() * 8, wid: 1 + Math.random() * 1.8, rot: 0, spin: 0, life: 0.3 + Math.random() * 0.3, age: 0, c: Math.random() < 0.5 ? [0.04, 0.04, 0.12] : [c.x, c.y, c.z], aim: true }); }
  }
  update(dt: number) {
    this.shake = Math.max(0, this.shake - dt * (this.shake * 5 + 4)); this.zoom = Math.max(0, this.zoom - dt * 2.6);
    for (const p of this.pops) if (p.on) { p.age += dt; const k = p.age / p.dur; if (k >= 1) { p.on = false; p.s.mesh.visible = false; continue; } const size = p.size * (0.55 + 0.6 * Math.min(1, k * 4)); p.s.set('burst', BURST[Math.min(8, Math.floor(k * 9))], p.x, p.y, 1, size); p.s.u.uAlpha.value = Math.min(1, (1 - k) * 3); }
    for (const s of this.shapes) if (s.on) { s.age += dt; const k = s.age / s.dur; if (k >= 1) { s.on = false; s.q.visible = false; } else s.m.uniforms.uK.value = s.from === 3 ? Math.min(1, (1 - k) * 2) : k; }
    this.bits = this.bits.filter(b => (b.age += dt) < b.life); let n = 0;
    for (const b of this.bits) { b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < b.floor) { b.y = b.floor; b.vy *= -0.3; b.vx *= 0.5; } const k = 1 - b.age / b.life; this.A.setXYZW(n, b.x, b.y, b.len * (0.4 + 0.6 * k), Math.atan2(b.vy, b.vx)); this.B.setXYZW(n, b.c[0], b.c[1], b.c[2], b.wid * k); n++; }
    this.inst.instanceCount = n; this.A.needsUpdate = this.B.needsUpdate = true;
  }
}
