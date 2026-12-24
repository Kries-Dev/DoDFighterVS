import * as THREE from 'three';
import type { Match } from '../sim/types';
import { ground, BLEND, quad, texture, VERT } from './atlas';
import type { Light, Place } from './street';

// Stage 1-1, Fortress Gate, after Kries's painting: x 0..2400, y up from the fence, sunrise on the left.
const PANELS = 4, PW = 600, FAR = 960, FARH = FAR * (2066 / 4096);
const BANNERS: [number, number, number, number][] = [[62, 226, 50, 0], [236, 226, 50, 1.7], [2168, 228, 50, 0.6], [2342, 228, 50, 2.3], [1482, 196, 44, 3.1]]; // x, top, width, phase
const LAMP = [1410, 178];

const FARF = `uniform sampler2D map; uniform float uTime; varying vec2 vUv; varying vec2 vW;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){ vec2 p = vUv; float sky = smoothstep(.49, .60, p.y); p.x = 1. - abs(1. - mod(p.x, 2.));
  vec2 d = vec2(0.); d.x += sky * .012 * sin(uTime * .05 + p.y * 9.); d.y += sky * .003 * sin(uTime * .21 + p.x * 14.);
  d.x += .0009 * sin(uTime * 1.6 + p.y * 90.) * smoothstep(.36, .44, p.y) * smoothstep(.6, .5, p.y) * step(p.x, .17);
  vec3 c = texture2D(map, clamp(p + d, .001, .999)).rgb;
  float sun = exp(-dot((p - vec2(.128, .565)) * vec2(2., 1.), (p - vec2(.128, .565)) * vec2(2., 1.)) * 60.); c += sun * vec3(.30, .19, .05) * (1. + .10 * sin(uTime * .9));
  float a = atan(p.y - .565, (p.x - .128) * 2.), rays = smoothstep(.55, 1., sin(a * 22. + uTime * .06) * .5 + sin(a * 9. - uTime * .04) * .5); c += rays * sky * vec3(.11, .08, .03) * exp(-length((p - vec2(.128, .565)) * vec2(2., 1.)) * 1.6);
  float mist = n(vec2(p.x * 7. - uTime * .05, p.y * 16.)) * .6 + n(vec2(p.x * 17. + uTime * .07, p.y * 30.)) * .4; c = mix(c, vec3(.98, .86, .66), mist * .5 * smoothstep(.36, .2, p.y) * smoothstep(.02, .16, p.y));
  gl_FragColor = vec4(c, 1.); }`;
const NEAR = `uniform sampler2D map; uniform float uI, uTime, uLamp; varying vec2 vUv; varying vec2 vW; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec4 tx(vec2 w){ return texture2D(map, clamp(vec2((w.x - uI * ${PW}.) / ${PW}., (w.y + 150.) / 390.), vec2(.0004), vec2(.9996))); }
void main(){ vec2 w = vW, o = vec2(0.); vec4 c = tx(w);
  if (w.y < 4.) { vec3 q = c.rgb / max(c.a, .01); float hi = max(q.r, max(q.g, q.b)), sat = hi - min(q.r, min(q.g, q.b)); float water = max(smoothstep(.02, .10, q.b - q.r) * smoothstep(.35, .5, q.b), smoothstep(.72, .9, q.r) * smoothstep(.2, .4, sat));   // puddles hold the sky: they shimmer
    vec4 r = tx(w + vec2(sin(w.y * 1.7 + uTime * 1.6) * 1.1 + sin(w.y * .6 - uTime * 1.1), .5 * sin(w.x * .3 + uTime))); c = mix(c, r, water * .9); float g = smoothstep(.93, 1., h2(floor(vec2(w.x * .5, w.y * 1.4)))) * (.5 + .5 * sin(uTime * 2.4 + 40. * h2(floor(vec2(w.y * 1.4, w.x * .5))))) * water; c.rgb += g * vec3(.14, .12, .09);
    float grass = smoothstep(.03, .12, q.g - max(q.r, q.b)); if (grass > .1) c = mix(c, tx(w + vec2(.7 * sin(uTime * 2.1 + w.x * .2), 0.)), grass); }
  vec2 l = (w - vec2(${LAMP[0]}., ${LAMP[1]}.)) / 70.; c.rgb += c.a * uLamp * vec3(.30, .17, .05) * exp(-dot(l, l) * 2.);
  gl_FragColor = c; }`;
const FLAG = `uniform sampler2D map; uniform float uTime, uSeed; varying vec2 vUv; varying vec2 vW;
void main(){ vec2 p = vUv; float k = 1. - p.y, w = sin(k * 7. - uTime * 2.4 + uSeed) * .5 + sin(k * 13. - uTime * 3.7 + uSeed * 2.) * .25; p.x = (p.x - .5) * 1.16 + .5 + w * .055 * k; if (p.x < 0. || p.x > 1.) discard; vec4 c = texture2D(map, p); float s = cos(k * 7. - uTime * 2.4 + uSeed + p.x * 2.); c.rgb *= .93 + .2 * s * k; gl_FragColor = c; }`;
const SMOKE = `uniform float uTime; varying vec2 vUv; varying vec2 vW; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){ vec2 p = vUv; float y = p.y - (.12 + p.x * .5 + .05 * sin(p.x * 6. - uTime * .5)), w = .05 + p.x * .22; float v = n(vec2(p.x * 7. - uTime * .55, p.y * 8.)) * .65 + n(vec2(p.x * 17. - uTime * .9, p.y * 17.)) * .35; v *= smoothstep(w, w * .2, abs(y)) * smoothstep(0., .03, p.x) * smoothstep(1., .3, p.x); float t = floor(smoothstep(.12, .5, v) * 3.) / 3.; gl_FragColor = vec4(mix(vec3(.36, .33, .40), vec3(.80, .66, .56), p.y), 1.) * t * .55; }`;
const AIR = `uniform float uTime, uAspect, uCam; varying vec2 vUv; varying vec2 vW; float h(float n){ return fract(sin(n * 127.1) * 43758.5453); }
void main(){ vec4 c = vec4(0.);
  for (int i = 0; i < 16; i++) { float f = float(i), s = .5 + h(f) * .9; vec2 q = vec2(fract(h(f * 3.) + uTime * .012 * s - uCam * .0011 * s), fract(h(f * 7.) + uTime * .018 * s + .04 * sin(uTime * .6 + f))); float r = (.0022 + .003 * h(f * 5.)); float d = length((vUv - q) * vec2(uAspect, 1.)); c += vec4(1., .86, .55, 1.) * smoothstep(r, r * .3, d) * (.35 + .3 * sin(uTime * 1.7 + f * 2.)); }
  gl_FragColor = c; }`;
const BIRD = `uniform float uTime, uSeed; varying vec2 vUv; varying vec2 vW; void main(){ vec2 p = (vUv - .5) * 2.; float f = sin(uTime * 7. + uSeed) * .5 + .15; float y = p.y + .1 - abs(p.x) * f + p.x * p.x * .55 * f; float a = smoothstep(.13, .06, abs(y) + abs(p.x) * .05) * smoothstep(1., .9, abs(p.x)); gl_FragColor = vec4(.10, .08, .13, 1.) * a; }`;

export class Fort implements Place {
  readonly group = new THREE.Group(); readonly width = 2400; readonly wet = 0.32; readonly music = 'music/fortress_gate.mp3'; onThunder = () => {};
  private far!: THREE.Mesh; private mats: THREE.ShaderMaterial[] = []; private smoke!: THREE.Mesh; private air!: THREE.Mesh; private birds: { q: THREE.Mesh; v: number; x: number; y: number }[] = []; private near: THREE.ShaderMaterial[] = [];
  async load(size: number) {
    const make = (f: string, u: Record<string, unknown>) => { const m = new THREE.ShaderMaterial({ ...BLEND, vertexShader: VERT, fragmentShader: f, uniforms: { uTime: { value: 0 }, ...Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])) } }); this.mats.push(m); return m; };
    const far = await texture('art/fortfar.webp', size), flag = await texture('art/banner.webp'), g = this.group;
    this.far = quad(make(FARF, { map: far }), 0); this.far.scale.set(FAR, FARH, 1); g.add(this.far);
    this.smoke = quad(make(SMOKE, {}), 1); this.smoke.scale.set(260, 130, 1); g.add(this.smoke);
    for (let i = 0; i < 7; i++) { const q = quad(make(BIRD, { uSeed: i * 2.1 }), 2); q.scale.set(9 + (i % 3) * 2, 6 + (i % 3), 1); g.add(q); this.birds.push({ q, v: 15 + (i % 4) * 2, x: i * 21 + (i > 4 ? 420 : 0), y: 205 + ((i * 37) % 29) }); }
    for (let i = 0; i < PANELS; i++) { const m = make(NEAR, { map: await texture(`art/fort${i}.webp`, size), uI: i, uLamp: 1 }), q = quad(m, 10); q.scale.set(PW, 390, 1); q.position.set(PW * (i + 0.5), 45, 0); this.near.push(m); g.add(q); }
    for (const [x, top, w, s] of BANNERS) { const h = w * 2.7, q = quad(make(FLAG, { map: flag, uSeed: s }), 12); q.scale.set(w * 1.16, h, 1); q.position.set(x, top - h / 2, 0); g.add(q); const bar = quad(new THREE.MeshBasicMaterial({ color: 0x17110d, depthTest: false }), 13); bar.scale.set(w * 1.2, 2.6, 1); bar.position.set(x, top + 0.5, 0); g.add(bar); }
    this.air = quad(make(AIR, { uAspect: 1.7, uCam: 0 }), 900); g.add(this.air);
  }
  excite() {}
  dispose() { this.group.removeFromParent(); this.group.traverse(o => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; (m?.uniforms?.map?.value as THREE.Texture | undefined)?.dispose(); m?.dispose(); }); }
  lightAt(x: number): Light {
    const lamp = Math.exp(-(((x - LAMP[0]) / 90) ** 2)); // low sun from behind on the left, blue sky above
    return { rim: new THREE.Vector3(1.05 + lamp * 0.3, 0.68 + lamp * 0.1, 0.3), amb: new THREE.Vector3(1.1, 1.0, 0.92), side: -1 };
  }
  update(cam: { x: number; y: number; w: number; h: number }, t: number, _dt: number, _m: Match) {
    for (const m of this.mats) m.uniforms.uTime.value = t; for (const m of this.near) m.uniforms.uLamp.value = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 3.1);
    const k = Math.max(FAR, cam.w * 1.12) / FAR, left = cam.x - (cam.x - 300) * (FAR * k - cam.w) / Math.max(1, this.width - cam.w) * 0.96 + FAR * k / 2 - cam.w / 2 + (300 - cam.w / 2) * 0; // the far picture passes slowly and ends with the street
    const x = Math.max(cam.x + cam.w / 2 - FAR * k / 2, Math.min(cam.x - cam.w / 2 + FAR * k / 2, left)); this.far.scale.set(FAR * k, FARH * k, 1); this.far.position.set(x, 22 + FARH * k * (0.5 - 0.27), 0);
    this.smoke.position.set(x + FAR * k * (0.704 - 0.5) + 128, 22 + FARH * k * (0.665 - 0.27) + 50, 0);
    for (const b of this.birds) { const p = ((t * b.v + b.x) % 1500) - 300; b.q.position.set(x - FAR * k / 2 + p, b.y + 9 * Math.sin(t * 0.7 + b.x), 0); }
    this.air.scale.set(cam.w, cam.h, 1); this.air.position.set(cam.x, cam.y, 0); const u = (this.air.material as THREE.ShaderMaterial).uniforms; u.uAspect.value = cam.w / cam.h; u.uCam.value = cam.x; void ground;
  }
}
