import * as THREE from 'three';
import type { Match } from '../sim/types';
import { BLEND, quad, texture, VERT } from './atlas';
import type { Light, Place } from './street';

// Every place except the street and the Fortress Gate. A place is a list of what is in it; the drawing below brings it to life.
// x along the floor, y up from the foot of the wall. Pictures: tools/bake_places.py.
type RGB = [number, number, number];
type Burn = 'fire' | 'lamp' | 'blink' | 'still';
interface Look {
  name: string; width: number; wet: number; music: string; rim: RGB; amb: RGB; side: number;
  far?: { file: string; foot: number; sun?: [number, number, number]; aurora?: boolean; smoke?: [number, number] }; // foot: how high in the picture the floor starts
  glows: [number, number, number, RGB, Burn][];                 // x, y, reach, colour, how it burns
  hang?: { file: string; w: number; h: number; rope: number; swing: number; at: number[]; reach: number; colour: RGB; burn: Burn; mid: number }; // mid: where the flame is, from the top
  flags?: [number, number, number, number, number?][]; banner?: string; // x, top, width, phase, height; the picture on them
  air: 'snow' | 'dust' | 'petals' | 'motes' | 'fireflies'; birds?: boolean; water?: 'puddle' | 'polish' | 'ice'; crystals?: boolean; cart?: boolean; fountain?: [number, number]; bulbs?: [number, number][]; gain?: number;
}
const FIRE: RGB = [1, 0.55, 0.18], WARM: RGB = [1, 0.74, 0.4];
const posts = [210, 570, 955, 1240, 1500], bulbs: [number, number][] = [];
for (let i = 0; i < 4; i++) for (let k = 3; k < 58; k += 5) { const a = posts[i], z = posts[i + 1], t = k / 59; bulbs.push([a + (z - a) * t, 140 - (88 * t * (1 - t) * (z - a)) / 360 - 3.4]); }
export const LOOKS: Record<string, Look> = {
  arctic: { name: 'Arctic', width: 1600, wet: 0.4, music: 'music/artic_rhymes.mp3', rim: [0.3, 0.85, 0.75], amb: [0.86, 0.96, 1.12], side: 1, far: { file: 'arcticfar', foot: 0.4, aurora: true }, water: 'ice', air: 'snow',
    glows: [[330, 52, 95, WARM, 'fire'], [480, 226, 70, [1, 0.25, 0.2], 'blink']] },
  mine: { name: 'Mine', width: 1600, wet: 0.06, music: 'music/gold_rush.mp3', rim: [0.75, 0.48, 0.24], amb: [0.9, 0.84, 0.84], side: 1, air: 'motes', crystals: true, cart: true,
    glows: [[1223, 105, 210, [0.10, 0.12, 0.32], 'still'], [150, 110, 90, [1, 0.72, 0.25], 'still'], [650, 90, 90, [1, 0.72, 0.25], 'still']],
    hang: { file: 'lantern', w: 19.7, h: 64, rope: 56, swing: 0.1, at: [240, 590, 955, 1440], reach: 130, colour: FIRE, burn: 'fire', mid: 0.72 } },
  cafe: { name: 'Sky Garden Café', width: 1600, wet: 0.12, music: 'music/panema.mp3', rim: [1, 0.82, 0.5], amb: [1.08, 1.02, 0.96], side: 1, far: { file: 'cafefar', foot: 0.4 }, air: 'petals', birds: true, bulbs, fountain: [1055, 92],
    glows: posts.map(x => [x, 139, 50, [0.3, 0.2, 0.08], 'still'] as Look['glows'][0]) },
  yard: { name: 'Barracks Yard', width: 2400, wet: 0.3, music: 'music/barrack_gates.mp3', rim: [1.05, 0.66, 0.32], amb: [1.08, 0.98, 0.92], side: -1, far: { file: 'yardfar', foot: 0.4, sun: [0.1355, 0.4825, 1], smoke: [0.705, 0.555] }, water: 'puddle', air: 'dust', birds: true,
    glows: [[137, 46, 45, WARM, 'lamp'], [2257, 46, 45, WARM, 'lamp']], flags: [[548, 206, 48, 0], [1248, 206, 48, 1.9], [2058, 206, 48, 3.3]] },
  // the rooms are his paintings in ink; the baker prints where lamps, flags and lights belong
  cells: { name: 'Cell Block', width: 2400, wet: 0.24, music: 'music/cell_blocks.mp3', rim: [0.85, 0.5, 0.24], amb: [0.9, 0.84, 0.82], side: 1, gain: 0.5, water: 'puddle', air: 'motes',
    glows: [37, 241, 497, 727, 864, 1094, 1350, 1554, 1756, 1988, 2222].map(x => [x, 72, 48, FIRE, 'fire'] as Look['glows'][0]), flags: [[314, 211, 50, 0.8], [1277, 211, 50, 1.6], [1911, 211, 58, 2.4]],
    hang: { file: 'lamp', w: 52, h: 76, rope: 3, swing: 0.045, at: [546, 1045, 1601, 2162], reach: 130, colour: WARM, burn: 'lamp', mid: 0.86 } },
  barr: { name: 'Barracks', width: 2400, wet: 0.3, music: 'music/barrack_inner.mp3', rim: [1, 0.76, 0.45], amb: [1.06, 0.99, 0.94], side: -1, gain: 0.26, water: 'polish', air: 'dust',
    glows: [[1815, 64, 55, FIRE, 'fire']], flags: [[1698, 196, 58, 0.4]],
    hang: { file: 'lamp', w: 42, h: 61, rope: 6, swing: 0.03, at: [91, 329, 595, 761, 1027, 1265, 1531, 1833, 2270], reach: 110, colour: WARM, burn: 'still', mid: 0.86 } },
  // stage 2, the forest of the KeeN clan
  village: { name: 'Lost Village', width: 2400, wet: 0.14, music: 'music/urban_jungle.mp3', rim: [1, 0.74, 0.36], amb: [0.94, 0.94, 0.9], side: 1, gain: 0.5, air: 'fireflies', banner: 'keenflag',
    glows: [[198, 172, 60, WARM, 'lamp'], [442, 92, 60, WARM, 'lamp'], [544, 104, 60, WARM, 'lamp'], [684, 74, 62, FIRE, 'fire'], [744, 182, 50, WARM, 'lamp'], [1258, 77, 90, FIRE, 'fire'], [1320, 104, 55, WARM, 'lamp'], [1584, 74, 60, FIRE, 'fire'], [1738, 116, 50, WARM, 'lamp'], [1914, 88, 45, WARM, 'lamp'], [1976, 88, 45, WARM, 'lamp'], [2170, 60, 90, FIRE, 'fire'], [2376, 60, 90, FIRE, 'fire']],
    flags: [[60, 246, 31, 0.4, 162], [309, 231, 28, 1.7, 100], [353, 225, 26, 2.9, 90], [2341, 230, 36, 0.9, 144]] },
  hall: { name: 'Throne Hall', width: 2400, wet: 0.5, music: 'music/grand_hall.mp3', rim: [1, 0.78, 0.5], amb: [1.06, 1.0, 0.96], side: 1, gain: 0.24, water: 'polish', air: 'dust',
    glows: [[368, 61], [855, 61], [1232, 61], [1722, 61], [2046, 101], [2261, 101]].map(([x, y]) => [x, y, 60, FIRE, 'fire'] as Look['glows'][0]), flags: [[137, 212, 50, 1.1], [230, 212, 50, 3.2], [993, 212, 50, 0.4], [1093, 212, 50, 2.6], [1862, 212, 54, 2.2]],
    hang: { file: 'lustre', w: 86, h: 110, rope: 0, swing: 0.022, at: [352, 872, 1217, 1738], reach: 170, colour: WARM, burn: 'fire', mid: 0.62 } },
};
/** The places to choose from for a fight, the street first. */
export const ARENAS = ['street', 'arctic', 'mine', 'cafe'];
export const placeName = (id: string) => LOOKS[id]?.name ?? (id === 'fort' ? 'Fortress Gate' : 'Rainy Street');

const NOISE = `float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }`;
const FARF = `uniform sampler2D map; uniform float uTime, uAurora, uDim; uniform vec3 uSun; varying vec2 vUv; varying vec2 vW; ${NOISE}
void main(){ vec2 p = vUv; float sky = smoothstep(.52, .66, p.y); vec2 d = sky * vec2(.010 * sin(uTime * .05 + p.y * 9.), .003 * sin(uTime * .21 + p.x * 14.));
  if (uAurora > .5) d = sky * vec2(.010 * sin(p.y * 7. + uTime * .35) + .006 * sin(p.x * 23. - uTime * .5), .012 * (n(vec2(p.x * 9. - uTime * .12, uTime * .15)) - .5));
  vec3 c = texture2D(map, clamp(p + d, .001, .999)).rgb;
  if (uAurora > .5) { float g = smoothstep(.04, .3, max(c.g, c.b * .8) - c.r) * sky, v = n(vec2(p.x * 26. - uTime * .5, p.y * 2.5)) * .6 + n(vec2(p.x * 60. + uTime * .8, p.y * 2.)) * .4; c *= mix(1., .62 + v * .95, g); c += g * vec3(.02, .10, .08) * (.5 + .5 * sin(uTime * .6 + p.x * 9.));
    vec2 q = p * vec2(240., 120.), i = floor(q); float s = step(.985, h(i)) * smoothstep(.34, .05, length(fract(q) - .5)) * (.5 + .5 * sin(uTime * (1. + 3. * h(i + 3.)) + 40. * h(i + 7.))); c += s * sky * .75; }
  if (uSun.z > 0.) { vec2 o = (p - uSun.xy) * vec2(2., 1.); c += exp(-dot(o, o) * 60.) * vec3(.30, .19, .05) * (1. + .1 * sin(uTime * .9)); float a = atan(o.y, o.x), r = smoothstep(.55, 1., sin(a * 22. + uTime * .06) * .5 + sin(a * 9. - uTime * .04) * .5); c += r * smoothstep(.42, .55, p.y) * vec3(.11, .08, .03) * exp(-length(o) * 1.6); }
  gl_FragColor = vec4(c * uDim, 1.); }`;
const MAXL = 8;
const NEAR = `uniform sampler2D map; uniform float uX, uW, uTime, uFloor, uGem, uGain; uniform vec4 uL[${MAXL}]; uniform vec3 uC[${MAXL}]; varying vec2 vUv; varying vec2 vW; ${NOISE}
vec4 tx(vec2 w){ return texture2D(map, clamp(vec2((w.x - uX) / uW, (w.y + 150.) / 390.), vec2(.0004), vec2(.9996))); }
void main(){ vec2 w = vW; vec4 c = tx(w);
  if (w.y < 0. && uFloor > .5) { vec3 q = c.rgb / max(c.a, .01); float hi = max(q.r, max(q.g, q.b)), sat = hi - min(q.r, min(q.g, q.b)), wet;
    if (uFloor < 1.5) wet = max(smoothstep(.02, .10, q.b - q.r) * smoothstep(.3, .5, q.b), smoothstep(.55, .85, q.r) * smoothstep(.2, .4, sat)); else if (uFloor < 2.5) wet = smoothstep(.5, .85, hi) * .55; else wet = smoothstep(.45, .8, hi) * .5;
    vec4 r = tx(w + vec2(sin(w.y * 1.7 + uTime * 1.6) * 1.1 + sin(w.y * .6 - uTime * 1.1), .5 * sin(w.x * .3 + uTime))); c = mix(c, r, wet * .9);
    float g = smoothstep(.94, 1., h(floor(vec2(w.x * .5, w.y * 1.4)))) * (.5 + .5 * sin(uTime * 2.4 + 40. * h(floor(vec2(w.y * 1.4, w.x * .5))))) * wet; c.rgb += g * vec3(.15, .14, .12); }
  if (uGem > .5 && w.y > 8. && abs(w.x - 1223.) < 190.) { float b = smoothstep(.12, .4, c.b - c.r) , f = smoothstep(26., 12., abs(w.x - 1241.)) * smoothstep(40., 60., w.y); c.rgb *= 1. + b * .22 * sin(uTime * 1.3 + w.x * .05 + w.y * .03); float s = n(vec2(w.x * .55, w.y * .05 + uTime * 2.6)) * .6 + n(vec2(w.x * 1.3, w.y * .09 + uTime * 4.)) * .4; c.rgb += f * vec3(.35, .5, .8) * (smoothstep(.45, .8, s) * .42 - .14) * smoothstep(48., 110., w.y); float k = smoothstep(30., 14., w.y - 30.) * b; c.rgb += k * .10 * (n(vec2(w.x * .12, w.y * .9 - uTime * 1.5)) - .5); vec2 e = w * .28, ei = floor(e); float z = step(.955, h(ei)) * smoothstep(.22, .02, length(fract(e) - .5)) * b * pow(.5 + .5 * sin(uTime * 2. + 50. * h(ei + 2.)), 8.); c.rgb += z * .8; }
  vec3 l = vec3(0.); for (int i = 0; i < ${MAXL}; i++) { vec2 d = (w - uL[i].xy) / max(uL[i].z, 1.); if (w.y < 0.) d.y *= .8; l += uC[i] * uL[i].w * exp(-dot(d, d) * 1.6); }
  c.rgb += (c.rgb * l * .75 + c.a * l * .035) * uGain; gl_FragColor = c; }`;
const TEX = `uniform sampler2D map; varying vec2 vUv; varying vec2 vW; void main(){ gl_FragColor = texture2D(map, vUv); }`;
const GLOW = `uniform vec3 uC; uniform float uK; varying vec2 vUv; varying vec2 vW; void main(){ float d = length(vUv - .5) * 2.; float g = pow(max(0., 1. - d), 2.6) + .35 * smoothstep(.16, 0., d); gl_FragColor = vec4(uC * g * uK, 0.); }`;
const FLAG = `uniform sampler2D map; uniform float uTime, uSeed; varying vec2 vUv; varying vec2 vW;
void main(){ vec2 p = vUv; float k = 1. - p.y, w = sin(k * 7. - uTime * 2.4 + uSeed) * .5 + sin(k * 13. - uTime * 3.7 + uSeed * 2.) * .25; p.x = (p.x - .5) * 1.16 + .5 + w * .055 * k; if (p.x < 0. || p.x > 1.) discard; vec4 c = texture2D(map, p); c.rgb *= .93 + .2 * cos(k * 7. - uTime * 2.4 + uSeed + p.x * 2.) * k; gl_FragColor = c; }`;
const SMOKE = `uniform float uTime; varying vec2 vUv; varying vec2 vW; ${NOISE}
void main(){ vec2 p = vUv; float y = p.y - (.12 + p.x * .5 + .05 * sin(p.x * 6. - uTime * .5)), w = .05 + p.x * .22; float v = n(vec2(p.x * 7. - uTime * .55, p.y * 8.)) * .65 + n(vec2(p.x * 17. - uTime * .9, p.y * 17.)) * .35; v *= smoothstep(w, w * .2, abs(y)) * smoothstep(0., .03, p.x) * smoothstep(1., .3, p.x); float t = floor(smoothstep(.12, .5, v) * 3.) / 3.; gl_FragColor = vec4(mix(vec3(.36, .33, .40), vec3(.80, .66, .56), p.y), 1.) * t * .55; }`;
const MOTES = `uniform float uTime, uAspect, uCam; uniform vec3 uC; varying vec2 vUv; varying vec2 vW; float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
void main(){ vec4 c = vec4(0.); for (int i = 0; i < 16; i++) { float f = float(i), s = .5 + h1(f) * .9; vec2 q = vec2(fract(h1(f * 3.) + uTime * .012 * s - uCam * .0011 * s), fract(h1(f * 7.) + uTime * .018 * s + .04 * sin(uTime * .6 + f))); float r = .0022 + .003 * h1(f * 5.), d = length((vUv - q) * vec2(uAspect, 1.)); c += vec4(uC, 1.) * smoothstep(r, r * .3, d) * (.35 + .3 * sin(uTime * 1.7 + f * 2.)); } gl_FragColor = c; }`;
const PETALS = `uniform float uTime, uAspect, uCam; varying vec2 vUv; varying vec2 vW; float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
void main(){ vec4 c = vec4(0.); for (int i = 0; i < 16; i++) { float f = float(i), s = .6 + h1(f) * .8; vec2 q = vec2(fract(h1(f * 3.) + uTime * .035 * s - uCam * .0014 * s) * 1.1 - .05, 1.05 - fract(h1(f * 7.) + uTime * .05 * s) * 1.1 + .02 * sin(uTime * 1.4 + f * 2.)); vec2 d = (vUv - q) * vec2(uAspect, 1.); float a = uTime * (1. + s) + f * 2.; d = mat2(cos(a), -sin(a), sin(a), cos(a)) * d; float r = .0045 + .0045 * h1(f * 5.); d.y /= .35 + .3 * abs(sin(uTime * 1.9 + f)); float m = smoothstep(r, r * .7, length(d)); vec3 k = mix(vec3(1., .72, .76), vec3(1., .95, .9), h1(f * 11.)); c = mix(c, vec4(k, 1.), m * .85); } gl_FragColor = c; }`;
// snow in the wind, and the thin white streams it draws over the ice
const SNOW = `uniform float uTime, uAspect, uCam; varying vec2 vUv; varying vec2 vW; ${NOISE}
void main(){ float a = 0.; for (int k = 0; k < 4; k++) { float f = float(k), S = 8. + f * 5.; vec2 p = vec2(vUv.x * uAspect + uCam * (.0034 - .0006 * f) + uTime * (.34 - .05 * f) + .05 * sin(uTime * .7 + vUv.y * 5. + f), vUv.y + uTime * (.17 - .02 * f)) * S; vec2 i = floor(p), o = vec2(h(i + f * 17.), h(i + f * 31. + 5.)) * .7 + .15; float d = length(fract(p) - o), r = .035 + .06 * h(i + 9.); a += step(.35, h(i + 3.)) * smoothstep(r, r * .3, d) * (.9 - f * .14); }
  float g = smoothstep(26., -20., vW.y) * smoothstep(-160., -60., vW.y), v = n(vec2(vW.x * .012 + uTime * 1.5, vW.y * .16 + sin(vW.x * .01 + uTime) * .8)) * n(vec2(vW.x * .03 + uTime * 2.3, vW.y * .30)); a += g * smoothstep(.22, .6, v) * .5; gl_FragColor = vec4(.93, .97, 1., 1.) * min(1., a); }`;
const FOUNT = `uniform float uTime; varying vec2 vUv; varying vec2 vW; float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
void main(){ float a = 0.; vec2 p = vec2((vUv.x - .5) * 60., vUv.y * 60.); for (int i = 0; i < 22; i++) { float f = float(i), t = fract(uTime * 1.1 + h1(f)), v = (h1(f * 3. + floor(uTime * 1.1 + h1(f))) - .5) * 34.; vec2 q = vec2(v * t, 34. + 46. * t - 78. * t * t); a += smoothstep(1.5, .5, length((p - q) * vec2(1., .7))) * (1. - t * .5); } gl_FragColor = vec4(.86, .95, 1., 1.) * min(1., a) * .8; }`;
const BIRD = `uniform float uTime, uSeed; varying vec2 vUv; varying vec2 vW; void main(){ vec2 p = (vUv - .5) * 2.; float f = sin(uTime * 7. + uSeed) * .5 + .15; float y = p.y + .1 - abs(p.x) * f + p.x * p.x * .55 * f; float a = smoothstep(.13, .06, abs(y) + abs(p.x) * .05) * smoothstep(1., .9, abs(p.x)); gl_FragColor = vec4(.10, .08, .13, 1.) * a; }`;

const PANELS = 4, FAR = 960, FARH = 480;
interface Lit { x: number; y: number; reach: number; c: RGB; burn: Burn; k: number; seed: number }
export class Scene implements Place {
  readonly group = new THREE.Group(); readonly width: number; readonly wet: number; readonly music: string; onThunder = () => {};
  private look: Look; private mats: THREE.ShaderMaterial[] = []; private lit: Lit[] = []; private near: { m: THREE.ShaderMaterial; own: Lit[] }[] = []; private far: THREE.Mesh | null = null; private smoke: THREE.Mesh | null = null; private air!: THREE.Mesh;
  private hung: { rope: THREE.Mesh | null; q: THREE.Mesh; g: THREE.Mesh; l: Lit; x: number; push: number; v: number }[] = []; private birds: { q: THREE.Mesh; v: number; x: number; y: number }[] = []; private cart: THREE.Mesh | null = null; private halo: { m: THREE.ShaderMaterial; l: Lit }[] = []; private shake = 0;
  constructor(readonly id: string) { this.look = LOOKS[id]; this.width = this.look.width; this.wet = this.look.wet; this.music = this.look.music; }
  /** How many pictures load() fetches, for the bar on the loading screen. */
  static pictures(id: string) { const l = LOOKS[id]; return PANELS + (l.far ? 1 : 0) + (l.hang ? 1 : 0) + (l.flags ? 1 : 0) + (l.cart ? 1 : 0); }
  async load(size: number) {
    const L = this.look, g = this.group, make = (f: string, u: Record<string, unknown> = {}) => { const m = new THREE.ShaderMaterial({ ...BLEND, vertexShader: VERT, fragmentShader: f, uniforms: { uTime: { value: 0 }, ...Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])) } }); this.mats.push(m); return m; };
    const put = (m: THREE.Material, order: number, w: number, h: number, x = 0, y = 0) => { const q = quad(m, order); q.scale.set(w, h, 1); q.position.set(x, y, 0); g.add(q); return q; };
    const light = (x: number, y: number, reach: number, c: RGB, burn: Burn): Lit => { const l = { x, y, reach, c, burn, k: 1, seed: this.lit.length * 1.7 }; this.lit.push(l); return l; };
    const glow = (l: Lit, r: number, order: number) => { const m = make(GLOW, { uC: new THREE.Vector3(...l.c), uK: 0.6 }); this.halo.push({ m, l }); return put(m, order, r * 2, r * 2, l.x, l.y); };
    if (L.far) {
      this.far = put(make(FARF, { map: await texture(`art/${L.far.file}.webp`, size), uAurora: L.far.aurora ? 1 : 0, uDim: L.bulbs ? 0.88 : 1, uSun: new THREE.Vector3(...(L.far.sun ?? [0, 0, 0])) }), 0, FAR, FARH);
      if (L.far.smoke) this.smoke = put(make(SMOKE), 1, 260, 130);
      if (L.birds) for (let i = 0; i < 7; i++) this.birds.push({ q: put(make(BIRD, { uSeed: i * 2.1 }), 2, 9 + (i % 3) * 2, 6 + (i % 3)), v: 15 + (i % 4) * 2, x: i * 21 + (i > 4 ? 420 : 0), y: 178 + ((i * 37) % 29) });
    }
    for (const [x, y, r, c, b] of L.glows) { const l = light(x, y, r, c, b); if (!L.crystals && (b !== 'still' || r < 60)) glow(l, Math.min(46, r * 0.5), 13); }
    if (L.hang) {
      const H = L.hang, map = await texture(`art/${H.file}.webp`, size); const chain = new THREE.MeshBasicMaterial({ color: 0x14100e, depthTest: false });
      for (const x of H.at) { const l = light(x, 240 - H.rope - H.h * H.mid, H.reach, H.colour, H.burn); this.hung.push({ x, l, rope: H.rope ? put(chain, 14, 1.3, H.rope + 8) : null, q: put(make(TEX, { map }), 15, H.w, H.h), g: glow(l, 48, 16), push: 0, v: 0 }); }
    }
    const pw = L.width / PANELS;
    for (let i = 0; i < PANELS; i++) {
      const mid = pw * (i + 0.5), own = this.lit.filter(l => Math.abs(l.x - mid) < pw / 2 + l.reach * 1.6).sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid)).slice(0, MAXL);
      const m = make(NEAR, { map: await texture(`art/${this.id}${i}.webp`, size), uX: pw * i, uW: pw, uFloor: L.water ? { puddle: 1, polish: 2, ice: 3 }[L.water] : 0, uGem: L.crystals ? 1 : 0, uGain: L.gain ?? 1, uL: Array.from({ length: MAXL }, (_, k) => new THREE.Vector4(own[k]?.x ?? 0, own[k]?.y ?? 0, own[k]?.reach ?? 1, 0)), uC: Array.from({ length: MAXL }, (_, k) => new THREE.Vector3(...(own[k]?.c ?? [0, 0, 0]))) });
      this.near.push({ m, own }); put(m, 10, pw, 390, mid, 45);
    }
    if (L.flags) { const map = await texture(`art/${L.banner ?? 'banner'}.webp`); for (const [x, top, w, s, long] of L.flags) { const h = long ?? w * 2.7; put(make(FLAG, { map, uSeed: s }), 12, w * 1.16, h, x, top - h / 2); put(new THREE.MeshBasicMaterial({ color: 0x17110d, depthTest: false }), 13, w * 1.2, 2.6, x, top + 0.5); } }
    if (L.cart) { this.cart = put(make(TEX, { map: await texture('art/cart.webp', size) }), 17, 64.6, 52, -200, 16); }
    if (L.bulbs) L.bulbs.forEach(([x, y], i) => { const l: Lit = { x, y, reach: 1, c: WARM, burn: 'fire', k: 1, seed: i * 2.3 }; this.lit.push(l); glow(l, 6, 14); });
    if (L.fountain) put(make(FOUNT), 14, 60, 60, L.fountain[0], L.fountain[1] + 2);
    this.air = put(make(L.air === 'snow' ? SNOW : L.air === 'petals' ? PETALS : MOTES, { uAspect: 1.7, uCam: 0, uC: L.air === 'motes' ? new THREE.Vector3(0.75, 0.7, 0.72) : L.air === 'fireflies' ? new THREE.Vector3(1.1, 1.0, 0.35) : new THREE.Vector3(1, 0.86, 0.55) }), 900, 1, 1);
  }
  dispose() { this.group.removeFromParent(); this.group.traverse(o => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (!m) return; (m.uniforms?.map?.value as THREE.Texture | undefined)?.dispose(); m.dispose(); }); }
  /** Heavy blows make everything that hangs swing. */
  excite(k: number) { if (k >= 1) this.shake = Math.max(this.shake, k); }
  lightAt(x: number): Light {
    const L = this.look, rim = new THREE.Vector3(...L.rim), amb = new THREE.Vector3(...L.amb); let side = L.side, top = 0.35;
    for (const l of this.lit) { if (l.reach < 60) continue; const w = Math.exp(-(((x - l.x) / l.reach) ** 2)) * l.k; rim.x += l.c[0] * w * 0.42; rim.y += l.c[1] * w * 0.42; rim.z += l.c[2] * w * 0.42; amb.x += (l.c[0] - 0.55) * w * 0.3; amb.y += (l.c[1] - 0.55) * w * 0.3; amb.z += (l.c[2] - 0.55) * w * 0.3; if (w > top) { top = w; side = l.x >= x ? 1 : -1; } }
    return { rim, amb, side };
  }
  update(cam: { x: number; y: number; w: number; h: number }, t: number, dt: number, _m: Match) {
    const L = this.look; for (const m of this.mats) m.uniforms.uTime.value = t;
    for (const l of this.lit) l.k = l.burn === 'fire' ? 0.84 + 0.1 * Math.sin(t * 9 + l.seed) * Math.sin(t * 3.1 + l.seed * 2) + 0.06 * Math.sin(t * 17 + l.seed * 3) : l.burn === 'lamp' ? (Math.sin(Math.floor(t * 11) * 12.9 + l.seed * 7) > 0.97 ? 0.45 : 0.95) : l.burn === 'blink' ? (t % 1.8 < 0.35 ? 1.3 : 0.12) : 0.9 + 0.08 * Math.sin(t * 1.3 + l.seed);
    for (const [i, h] of this.hung.entries()) {
      const H = L.hang!; if (this.shake && Math.abs(h.x - cam.x) < cam.w) h.v += this.shake * H.swing * (i % 2 ? 9 : -9); h.v += (-h.push * 16 - h.v * 0.9) * dt; h.push = Math.max(-0.5, Math.min(0.5, h.push + h.v * dt));
      const a = H.swing * Math.sin(t * (1.5 + i * 0.11) + i * 1.9) + h.push * 0.5, s = Math.sin(a), c = Math.cos(a), top = 240, at = (d: number, q: THREE.Mesh) => { q.position.set(h.x + s * d, top - c * d, 0); q.rotation.z = a; };
      if (h.rope) at(H.rope / 2 - 2, h.rope); at(H.rope + H.h / 2, h.q); at(H.rope + H.h * H.mid, h.g); h.l.x = h.g.position.x; h.l.y = h.g.position.y;
    }
    this.shake = 0;
    for (const { m, own } of this.near) own.forEach((l, k) => (m.uniforms.uL.value as THREE.Vector4[])[k].set(l.x, l.y, l.reach, l.k));
    for (const { m, l } of this.halo) m.uniforms.uK.value = 0.62 * l.k;
    if (this.cart) { const T = 16, n = Math.floor(t / T), p = t % T, right = n % 2 === 0, k = p * 250 - 160, x = right ? k : this.width - k; this.cart.visible = k < this.width + 160; this.cart.scale.x = right ? 64.6 : -64.6; this.cart.position.set(x, 18 + 0.8 * Math.abs(Math.sin(x * 0.11)), 0); this.cart.rotation.z = 0.015 * Math.sin(x * 0.13); }
    if (this.far && L.far) { // the far picture passes slowly and ends with the place
      const k = Math.max(FAR, cam.w * 1.12) / FAR, w = FAR * k, h = FARH * k, u = Math.min(1, Math.max(0, (cam.x - cam.w / 2) / Math.max(1, this.width - cam.w))), x = cam.x - cam.w / 2 + w / 2 - u * (w - cam.w); this.far.scale.set(w, h, 1); this.far.position.set(x, h * (0.5 - L.far.foot), 0);
      if (this.smoke) this.smoke.position.set(x + w * (L.far.smoke![0] - 0.5) + 128, h * (L.far.smoke![1] - L.far.foot) + 50, 0);
      for (const b of this.birds) b.q.position.set(x - w / 2 + ((t * b.v + b.x) % 1500) - 300, b.y + 9 * Math.sin(t * 0.7 + b.x), 0);
    }
    this.air.scale.set(cam.w, cam.h, 1); this.air.position.set(cam.x, cam.y, 0); const u = (this.air.material as THREE.ShaderMaterial).uniforms; u.uAspect.value = cam.w / cam.h; u.uCam.value = cam.x;
  }
}
