import * as THREE from 'three';
import { BLEND, quad, texture, VERT } from './atlas';

// Arctic, Mine and Sky Garden Café in ink (his wish: the style of the Rainy Street and a lot of movement). Pictures and the map of what moves: tools/bake_arenas.py.
// The map: red = how a light flickers, green = how far something swings, blue = aurora, stones or clouds.
export type Ink = 'arctic' | 'mine' | 'cafe';
const NOISE = `float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); } float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }`;
// windows with somebody walking behind them: x0 y0 x1 y1, height of the floor inside
const ROOMS: Record<Ink, number[][]> = { arctic: [[246, 70, 288, 98, 20], [881, 38, 913, 63, -14], [922, 38, 938, 64, -14]], mine: [], cafe: [[1368, 6, 1420, 78, 4]] };
export const inkFrag = (id: Ink) => `uniform sampler2D map, uMask, uFolk; uniform float uX, uW, uTime, uGain; uniform vec4 uL[8]; uniform vec3 uC[8]; varying vec2 vUv; varying vec2 vW; ${NOISE}
vec3 tx(vec2 w){ return texture2D(map, clamp(vec2((w.x - uX) / uW, (w.y + 150.) / 390.), vec2(.0004), vec2(.9996))).rgb; }
float person(vec2 p, float s, float went, float who, float dir){ vec2 q = vec2(p.x * dir, p.y) / s * 174.; q += vec2(72., 8.); if (q.x < 2. || q.x > 142. || q.y < 1. || q.y > 191.) return 0.; float f = floor(mod(went / (s * .86) * 12., 12.)); return smoothstep(.35, .65, texture2D(uFolk, vec2((f * 144. + q.x) / 1728., (1. - who) * .5 + q.y / 384.)).r); }
void main(){ vec2 w = vW, d = vec2(0.); float T = uTime; vec3 k = texture2D(uMask, vec2(w.x / 1600., (w.y + 150.) / 390.)).rgb;
  ${{ arctic: `d.x += k.g * 4. * (sin(T * 2.1 + w.x * .07) + .4 * sin(T * 3.7 + w.y * .09)); d.y += k.g * 1.2 * sin(T * 2.6 + w.x * .1);
  d += k.b * vec2(3.4 * sin(w.x * .022 + T * .55 + w.y * .016) + 1.6 * sin(w.x * .06 - T * .8), 3. * sin(w.x * .034 - T * .7));`,
  mine: `d.x += k.g * 4. * sin(T * 1.5 + floor(w.x / 160.) * 1.9);
  if (w.y > 2. && w.y < 42. && w.x > 1176. && w.x < 1318.) d.x += .9 * sin(w.y * 1.1 + T * 2.7) * smoothstep(42., 30., w.y) * smoothstep(.02, .14, tx(w).b - tx(w).r);`,
  cafe: `d += k.g * 4. * vec2(.5 * sin(T * 1.5 + w.y * .05 + floor(w.x / 90.)) + .24 * sin(T * 3.3 + w.x * .22 + w.y * .1), .16 * cos(T * 2.7 + w.x * .19));
  d.x += k.b * 6. * sin(T * .13 + w.y * .012); d.y += k.b * 1.6 * sin(T * .21 + w.x * .013);` }[id]}
  vec3 c = tx(w + d); float lum = max(c.r, max(c.g, c.b)), g = 1.;
  if (w.y < 0.) { float sat = lum - min(c.r, min(c.g, c.b)); ${{ arctic: 'float wet = smoothstep(.22, .55, lum) * smoothstep(.10, .34, sat);', mine: 'float wet = max(smoothstep(.02, .12, c.b - c.r), smoothstep(.55, .85, c.r) * smoothstep(.2, .4, sat));', cafe: 'float wet = 0.;' }[id]}
    if (wet > 0.) { vec3 r = tx(w + vec2(sin(w.y * 1.5 + T * 2.4) * 1.1 + sin(w.y * .55 - T * 1.7 + w.x * .02) * 1.2, .35 * sin(w.x * .4 + T * 1.6))); c = mix(c, r, wet * .9); g += wet * (.16 * sin(w.y * .4 - T * 2.2 + w.x * .02) + .12 * sin(T * 5.7 + w.x * .05)); } ${id === 'cafe' ? 'float q = n(vec2(w.x * .035 + T * .35, w.y * .06 - T * .2)); c *= .95 + .11 * q;' : ''} }
  ${{ arctic: `g += k.b * (.30 * sin(w.x * .05 - T * 1.1) + .20 * sin(w.x * .13 + T * 1.7 + w.y * .02)); c += k.b * smoothstep(.05, .3, c.g - c.r) * vec3(.0, .06, .05) * (.5 + .5 * sin(T * .7 + w.x * .02));
  if (w.y > 90.) { float s = smoothstep(.72, .95, min(c.r, c.g)) * smoothstep(120., 150., w.y); g += s * .5 * sin(T * (1.4 + 2.2 * h1(floor(w.x / 6.))) + w.x);
    float u = floor(T / 7.), a = fract(T / 7.) * 9.; if (a < 1.) { vec2 o = vec2(200. + 1200. * h1(u), 226. - 20. * h1(u + 9.)), v = normalize(vec2(h1(u + 3.) > .5 ? 1. : -1., -.32)), e = w - o - v * a * 230.; float l = -dot(e, v), y = abs(dot(e, vec2(-v.y, v.x))); c += smoothstep(1.3, .2, y) * step(0., l) * smoothstep(70., 0., l) * (1. - a) * smoothstep(.55, .3, lum); } }
  { vec2 e = w - vec2(1552., 48.); float m = exp(-dot(e / vec2(44., 50.), e / vec2(44., 50.))); g += m * smoothstep(.1, .3, c.b - c.r) * (.28 * sin(T * 1.6 + w.y * .09) + .12 * sin(T * 3.3 + w.x * .2)); }`,
  mine: `g += k.b * (.55 * sin(T * 1.6 + w.x * .045 + w.y * .02) + .12); { vec2 e = w * .3, i = floor(e); float z = step(.93, h(i)) * smoothstep(.24, .02, length(fract(e) - .5)) * smoothstep(.12, .3, k.b) * pow(.5 + .5 * sin(T * 1.8 + 50. * h(i + 2.)), 9.); c += z * .85; }
  if (w.y > 34. && w.y < 230. && w.x > 1212. && w.x < 1269.) { float f = smoothstep(1213., 1219., w.x) * smoothstep(1268., 1262., w.x) * smoothstep(34., 56., w.y) * smoothstep(.02, .16, c.b - c.r); vec2 q = vec2(w.x + sin(w.y * .06 + T) * .8, w.y); float s = n(vec2(q.x * .75, q.y * .045 + T * 2.9)) * .6 + n(vec2(q.x * 1.7, q.y * .08 + T * 4.4)) * .4; c = mix(c, c * .72, f * smoothstep(.5, .3, s) * .8); c += f * smoothstep(.56, .72, s) * vec3(.42, .52, .6); }`,
  cafe: 'c *= mix(vec3(.84, .85, .88), vec3(.90, .89, .88), step(w.y, 2.));' }[id]}
  ${ROOMS[id].map(([a, b, x, y, f], i) => `if (w.x > ${a.toFixed(1)} && w.x < ${x.toFixed(1)} && w.y > ${b.toFixed(1)} && w.y < ${y.toFixed(1)}) { float wide = ${(x - a + 130).toFixed(1)}, went = T * ${(21 + i * 4).toFixed(1)} + ${(i * 211).toFixed(1)}, leg = mod(went, wide * 2.), dir = leg < wide ? 1. : -1.; c *= 1. - person(w - vec2(${(a - 65).toFixed(1)} + (leg < wide ? leg : wide * 2. - leg), ${f.toFixed(1)}), 74., went, ${(i % 2).toFixed(1)}, dir) * .8 * smoothstep(.26, .55, lum); }`).join('\n  ')}
  float ph = floor(w.x / 36.) * 1.7; g += k.r * (.24 * sin(T * 7.3 + ph) * sin(T * 3.1 + ph * 2.) + .12 * sin(T * 17. + ph * 3.) + .05);
  vec3 l = vec3(0.); for (int i = 0; i < 8; i++) { vec2 e = (w - uL[i].xy) / max(uL[i].z, 1.); l += uC[i] * (uL[i].w - .85) * exp(-dot(e, e) * 1.6); } c += c * l * uGain;
  c *= clamp(min(g, 1.02 / max(lum, .02)), .3, 1.9); gl_FragColor = vec4(c, 1.); }`; // brighter, but never into another colour

// the fountain: streams that fall from bowl to bowl, drawn like ink with a pale blue edge; the stone below is dry in the picture
const FOUNT = `uniform float uTime; varying vec2 vUv; varying vec2 vW; ${NOISE}
vec2 stream(vec2 p, vec2 a, vec2 b, float wide, float s){ float v = (a.y - p.y) / (a.y - b.y); if (v < -.03 || v > 1.) return vec2(0.); float q = sqrt(max(v, 0.)), x = a.x + (b.x - a.x) * q + .25 * sin(uTime * 3. + v * 6. + s); float t = q * 3.2 - uTime * 1.25;
  float w = wide * (1.0 + .55 * n(vec2(t * 3.1 + s * 7., s))) * (1. - .25 * v), e = abs(p.x - x); float gap = smoothstep(.80, .98, v * .55 + n(vec2(t * 5.3 + s * 3., s * 2. + 4.)) * .62); return vec2(smoothstep(w + .22, w - .12, e), smoothstep(w * .62, w * .3, e + .1 * n(vec2(p.x * 3., t * 9.)))) * (1. - gap); }
float drops(vec2 p, vec2 at, float s, float up, float side){ float a = 0.; for (int i = 0; i < 5; i++) { float f = float(i) + s * 5., r = uTime * 1.7 + h1(f), t = fract(r), z = h1(f * 3. + floor(r)); vec2 q = at + vec2((z - .5) * side * t, up * (t - t * t) * (2.4 + 1.6 * h1(f + floor(r)))); a = max(a, smoothstep(.62, .3, length((p - q) * vec2(1., .8)))); } return a; }
float rings(vec2 p, vec2 at, vec2 r, float s){ vec2 q = (p - at) / r; float l = length(q), a = 0.; for (int i = 0; i < 2; i++) { float t = fract(uTime * .8 + s + float(i) * .5); a = max(a, smoothstep(.11, .02, abs(l - t)) * (1. - t)); } return a; }
void main(){ vec2 p = vec2(vW.x - 1054.4, vW.y), c = vec2(0.); float m = sign(p.x), x = abs(p.x); vec2 q = vec2(x, p.y); float o = m * .5 + .5;
  c = max(c, stream(q, vec2(9.6, 88.2), vec2(15.5, 74.), .75, 1. + o)); c = max(c, stream(q, vec2(7.2, 87.6), vec2(10.8, 74.), .5, 3. + o));
  c = max(c, stream(q, vec2(25.2, 72.6), vec2(29.8, 42.5), .85, 5. + o)); c = max(c, stream(q, vec2(22.6, 71.4), vec2(25.4, 42.), .55, 7. + o)); c = max(c, stream(q, vec2(16.4, 70.4), vec2(17.6, 42.), .42, 9. + o));
  c = max(c, stream(q, vec2(42.4, 41.), vec2(47., 5.), .95, 11. + o)); c = max(c, stream(q, vec2(39.4, 39.4), vec2(42.4, 5.), .6, 13. + o)); c = max(c, stream(q, vec2(34.2, 37.8), vec2(36., 6.), .5, 15. + o));
  float j = 104.5 + 1.8 * sin(uTime * 5.) + .9 * sin(uTime * 8.3), jw = (1.5 + .6 * n(vec2(p.y * .7 - uTime * 9., 2.))) * smoothstep(j, j - 5., p.y) + .9 * smoothstep(3.2, 0., abs(p.y - j + 3.)); if (p.y > 90. && p.y < j) c = max(c, vec2(smoothstep(jw + .25, jw - .1, x), smoothstep(jw * .7, jw * .3, x)));
  float s = max(drops(p, vec2(0., 100.), 1., 17., 22.), drops(p, vec2(0., 97.), 9., 22., 14.)); s = max(s, max(drops(q, vec2(15., 73.), 2. + o, 7., 8.), drops(q, vec2(29.5, 42.), 4. + o, 8., 9.))); s = max(s, max(drops(q, vec2(46.6, 4.5), 6. + o, 11., 12.), drops(q, vec2(42., 5.), 8. + o, 8., 10.)));
  float r = max(rings(q, vec2(45., 4.), vec2(12., 2.1), o * .3), rings(q, vec2(36., 4.4), vec2(7., 1.4), .4 + o * .2)); r = max(r, rings(q, vec2(29., 41.8), vec2(6., .9), .2)); if (q.x < 24.) r = 0.;
  float a = max(max(c.x, s), r * .8); vec3 k = mix(vec3(.58, .80, .95), vec3(1.), max(c.y, max(s, r))); gl_FragColor = vec4(k, 1.) * a * .96; }`;
// smoke and steam in flat ink tones
const PLUME = `uniform float uTime, uSeed, uLean, uK; uniform vec3 uC; varying vec2 vUv; varying vec2 vW; ${NOISE}
void main(){ vec2 p = vUv; float x = (p.x - .5 - uLean * p.y * p.y - .07 * sin(p.y * 5. - uTime * .9 + uSeed) * p.y) / (.07 + p.y * .26); vec2 q = vec2(x * 1.5 + uSeed, p.y * 4. - uTime * .7); float v = n(q * 1.2) * .6 + n(q * 2.7 + 4.) * .4; v *= smoothstep(1., .15, abs(x)) * smoothstep(1., .4, p.y) * smoothstep(0., .06, p.y); float t = floor(smoothstep(.14, .55, v) * 3.) / 3.; gl_FragColor = vec4(uC, 1.) * t * uK; }`;
const SPARKS = `uniform float uTime, uSeed; varying vec2 vUv; varying vec2 vW; ${NOISE}
void main(){ vec4 c = vec4(0.); vec2 p = vec2((vUv.x - .5) * 40., vUv.y * 70.); for (int i = 0; i < 14; i++) { float f = float(i) + uSeed, r = uTime * (.45 + .3 * h1(f)) + h1(f * 5.), t = fract(r); vec2 q = vec2((h1(f * 3. + floor(r)) - .5) * 14. * (.4 + t) + 3. * sin(t * 9. + f), t * 62.); float a = smoothstep(.95, .4, length(p - q)) * (1. - t); c = max(c, vec4(1., .75 - .45 * t, .25 * (1. - t), 1.) * a); } gl_FragColor = c; }`;
/** Pickaxe on stone: a short burst that starts when uK does. */
const BURST = `uniform float uTime, uK; varying vec2 vUv; varying vec2 vW; ${NOISE}
void main(){ vec4 c = vec4(0.); if (uK > 0. && uK < 1.) { vec2 p = (vUv - .5) * 34.; for (int i = 0; i < 10; i++) { float f = float(i), a = 1.1 + 4.1 * h1(f * 3.), v = 9. + 13. * h1(f * 7.); vec2 d = vec2(cos(a), sin(a)), q = d * v * uK - vec2(0., 15. * uK * uK), e = p - q; float l = clamp(-dot(e, d), 0., 2.2); c = max(c, vec4(1., .82, .4, 1.) * smoothstep(.55, .2, length(e + d * l)) * (1. - uK)); } } gl_FragColor = c; }`;
const DRIPS = `uniform float uTime; varying vec2 vUv; varying vec2 vW; ${NOISE}
void main(){ float a = 0., i = floor(vW.x / 58.); for (int k = 0; k < 2; k++) { float s = i + float(k) * 71., x = (i + .15 + .7 * h1(s)) * 58., r = uTime * (.33 + .2 * h1(s + 5.)) + h1(s + 9.), t = fract(r) * 1.9, e = vW.x - x; if (t < 1.) a = max(a, smoothstep(.55, .2, abs(e)) * smoothstep(2.6, 1.2, abs(vW.y - 226. + 250. * t * t))); float u = (t - 1.) / .5; if (u > 0. && u < 1.) a = max(a, smoothstep(.16, .03, abs(length(vec2(e, (vW.y + 24.) * 2.6) / 9.) - u)) * (1. - u)); } gl_FragColor = vec4(.70, .82, 1., 1.) * a * .7; }`;
const TEX = `uniform sampler2D map; uniform vec2 uCell; uniform float uFlip, uTop, uLow; uniform vec3 uC; varying vec2 vUv; varying vec2 vW; void main(){ if (vW.y > uTop || vW.y < uLow) discard; vec4 c = texture2D(map, vec2((uCell.x + clamp(mix(vUv.x, 1. - vUv.x, uFlip), .004, .996)) / uCell.y, vUv.y)); gl_FragColor = vec4(c.rgb * uC, c.a); }`;
const BIRD = `uniform float uTime, uSeed; varying vec2 vUv; varying vec2 vW; void main(){ vec2 p = (vUv - .5) * 2.; float f = sin(uTime * 7. + uSeed) * .5 + .15; float y = p.y + .1 - abs(p.x) * f + p.x * p.x * .55 * f; float a = smoothstep(.13, .06, abs(y) + abs(p.x) * .05) * smoothstep(1., .9, abs(p.x)); gl_FragColor = vec4(.10, .08, .13, 1.) * a; }`;
const FILES: Record<Ink, string[]> = { arctic: ['penguinwalk', 'penguinflap'], mine: ['miner', 'liftcage', 'liftwheel'], cafe: ['barista', 'stallfront', 'balloon'] };

/** What moves by itself in front of the inked picture. */
export class Alive {
  private mats: THREE.ShaderMaterial[] = []; private step: (t: number, cam: { x: number; w: number }) => void = () => {};
  static files(id: Ink) { return FILES[id].length + 2; }                                       // plus the map and the people behind the windows
  async load(id: Ink, g: THREE.Group, size: number) {
    const make = (f: string, u: Record<string, unknown> = {}) => { const m = new THREE.ShaderMaterial({ ...BLEND, vertexShader: VERT, fragmentShader: f, uniforms: { uTime: { value: 0 }, ...Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])) } }); this.mats.push(m); return m; };
    const put = (m: THREE.Material, order: number, w: number, h: number, x: number, y: number) => { const q = quad(m, order); q.scale.set(w, h, 1); q.position.set(x, y, 0); g.add(q); return q; };
    const tex: Record<string, THREE.Texture> = {}; for (const f of FILES[id]) { const t = tex[f] = await texture(`art/${f}.webp`, size); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
    const pic = (f: string, order: number, w: number, h: number, x: number, y: number, n = 1, tint = [1, 1, 1], top = 999, low = -999) => put(make(TEX, { map: tex[f], uCell: new THREE.Vector2(0, n), uFlip: 0, uTop: top, uLow: low, uC: new THREE.Vector3(...tint) }), order, w, h, x, y);
    const u = (q: THREE.Mesh) => (q.material as THREE.ShaderMaterial).uniforms;
    const plume = (x: number, y: number, w: number, h: number, lean: number, k: number, c = [0.93, 0.94, 1]) => put(make(PLUME, { uSeed: x * 0.37, uLean: lean, uK: k, uC: new THREE.Vector3(...c) }), 12, w, h, x, y + h / 2);
    if (id === 'arctic') {
      plume(338, 162, 74, 92, 0.3, 0.5); plume(243, 158, 44, 66, 0.3, 0.3); plume(1346, 34, 30, 58, 0.2, 0.22); put(make(SPARKS, { uSeed: 3 }), 13, 40, 70, 1346, 54);
      // a small family of penguins: they waddle over, look about, shake, and waddle back
      const P = [0, 1, 2, 3].map(i => ({ q: pic('penguinwalk', 14 + i, 1, 1, 0, 0, 12, [0.80, 0.90, 1.12]), v: 8.6 - i * 0.4, off: i * 23, y: [1, -3, 0, -2][i], s: [1, 0.92, 0.72, 0.6][i], late: i * 0.9 }));
      this.step = t => { for (const p of P) { const walk = 44, rest = 7 + p.late, all = 2 * (walk + rest), c = (t + 20 - p.late) % all, back = c > walk + rest, e = back ? c - walk - rest : c, go = Math.min(1, e / walk), still = e >= walk, x = (back ? 1 - go : go) * walk * 8.6 + 470 + p.off, U = u(p.q), f = still ? Math.floor((e - walk) * 6 + p.off) % 12 : Math.floor(e * 12 + p.off) % 12;
        U.map.value = tex[still ? 'penguinflap' : 'penguinwalk']; U.uCell.value.set(f, 12); U.uFlip.value = back !== (still && p.off > 30) ? 1 : 0; const W = SIZE[still ? 'penguinflap' : 'penguinwalk']; p.q.scale.set(W[0] * p.s, W[1] * p.s, 1); p.q.position.set(x, p.y + (W[1] * p.s) / 2, 0); } };
    } else if (id === 'mine') {
      plume(843, 172, 40, 62, 0.1, 0.34, [0.86, 0.80, 0.76]); plume(256, 106, 18, 34, 0.1, 0.26, [0.95, 0.9, 0.85]); put(make(SPARKS, { uSeed: 8 }), 13, 40, 70, 884, 66); put(make(DRIPS), 40, 1600, 390, 800, 45);
      const W = SIZE.miner, man = pic('miner', 15, W[0], W[1], 652 + W[0] / 2 - W[2], 3 + W[1] / 2, 12, [1.45, 1.25, 1.12]), burst = put(make(BURST, { uK: 0 }), 16, 34, 34, 652 + 31, 38);
      // the lift: waits below, goes up into the dark, waits, comes down; the wheel turns with it
      const ropes = [-29, -4, 20, 34].map(d => { const q = put(new THREE.MeshBasicMaterial({ color: 0x2a1b12, depthTest: false }), 11, 1.5, 10, 1496 + d, 100); return { q, d }; }), cage = pic('liftcage', 12, SIZE.liftcage[0], SIZE.liftcage[1], SIZE.liftcage[2], SIZE.liftcage[3], 1, [1, 1, 1], 200), wheel = pic('liftwheel', 13, SIZE.liftwheel[0], SIZE.liftwheel[0], SIZE.liftwheel[2], SIZE.liftwheel[3]);
      const ease = (k: number) => k * k * (3 - 2 * k);
      this.step = t => { const f = Math.floor(t * 6) % 12; u(man).uCell.value.x = f; const hit = ((t * 6) % 12 - 6.5) / 3; u(burst).uK.value = hit > 0 && hit < 1 ? hit : 0;
        const c = t % 24, up = c < 4 ? 0 : c < 11 ? ease((c - 4) / 7) : c < 16 ? 1 : c < 23 ? 1 - ease((c - 16) / 7) : 0, y = up * 150, shake = c > 11 && c < 11.6 || c > 23 && c < 23.6 ? Math.sin(t * 40) * 0.6 : 0;
        cage.position.y = SIZE.liftcage[3] + y + shake; wheel.rotation.z = -y / 22; const top = 200, low = SIZE.liftcage[3] + SIZE.liftcage[1] / 2 - 2 + y; for (const r of ropes) { r.q.visible = low < top; r.q.scale.y = Math.max(0.1, top - low); r.q.position.set(SIZE.liftcage[2] + r.d + Math.sin(t * 1.3) * 0.2, (top + low) / 2, 0); } };
    } else {
      put(make(FOUNT), 14, 130, 130, 1054.4, 62);
      const B = SIZE.barista, man = pic('barista', 12, B[0], B[1], 309 + B[0] / 2 - B[2], 25 + B[1] / 2, 12, [1.0, 0.93, 0.84], 999, 54.5); pic('stallfront', 13, SIZE.stallfront[0], SIZE.stallfront[1], SIZE.stallfront[2], SIZE.stallfront[3]);
      plume(283, 84, 16, 34, 0.1, 0.5, [1, 1, 1]); plume(313, 71, 10, 22, 0, 0.42, [1, 1, 1]); plume(760, 50, 12, 24, 0.05, 0.45, [1, 1, 1]); plume(752, 50, 10, 20, -0.05, 0.4, [1, 1, 1]); plume(1306, 52, 12, 24, 0.05, 0.45, [1, 1, 1]);
      const L = SIZE.balloon, ball = pic('balloon', 11, L[0], L[1], L[2], L[3]), far = pic('balloon', 11, L[0] * 0.42, L[1] * 0.42, 0, 0, 1, [0.86, 0.94, 1.08]), birds = Array.from({ length: 9 }, (_, i) => ({ q: put(make(BIRD, { uSeed: i * 2.1 }), 11, 9 + (i % 3) * 2, 6 + (i % 3), 0, 0), v: 15 + (i % 4) * 2, x: i * 21 + (i > 4 ? 620 : 0), y: 138 + ((i * 37) % 60) }));
      this.step = t => { u(man).uCell.value.x = Math.floor(t * 7) % 12; ball.position.set(512 + 24 * Math.sin(t * 0.07), 163 + 9 * Math.sin(t * 0.16), 0); ball.rotation.z = 0.035 * Math.sin(t * 0.5); far.position.set(1130 + 40 * Math.sin(t * 0.045 + 1), 206 + 4 * Math.sin(t * 0.2), 0); for (const b of birds) b.q.position.set(((t * b.v + b.x) % 1900) - 150, b.y + 7 * Math.sin(t * 0.7 + b.x), 0); };
    }
  }
  update(t: number, cam: { x: number; w: number }) { for (const m of this.mats) m.uniforms.uTime.value = t; this.step(t, cam); }
}
// printed by tools/bake_arenas.py things: width, height, then the middle (for people: where their middle is in the frame)
const SIZE: Record<string, number[]> = { penguinwalk: [18.8, 30.6, 9.3], penguinflap: [24, 31.5, 13.3], miner: [55.2, 76.4, 24.8], barista: [30, 80.6, 14.6], balloon: [33.5, 46, 522, 161.7], liftcage: [85.5, 99.8, 1496.4, 77], liftwheel: [42.4, 42.4, 1537.9, 179.8], stallfront: [106.9, 37.8, 315.5, 73.5] };
