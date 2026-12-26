import * as THREE from 'three';
import { exitAt, STAGES } from '../sim/stage';
import type { Match } from '../sim/types';
import { BLEND, ground, quad, texture, VERT } from './atlas';

// The ways out of a level: a hole breaks open in the floor, light falls out of a door, and arrows show where to go.
const HOLE = `uniform sampler2D map; uniform float uT, uTime; varying vec2 vUv; varying vec2 vW; void main(){ vec2 p = (vUv - .5) / clamp(uT, .05, 1.) + .5; if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) discard; vec4 c = texture2D(map, p); float lit = smoothstep(.25, .6, c.r - c.b); c.rgb *= 1. + lit * (.18 + .14 * sin(uTime * 5.) * sin(uTime * 2.3)); gl_FragColor = c; }`;
const DOOR = `uniform float uT, uTime; varying vec2 vUv; varying vec2 vW; void main(){ vec2 p = (vUv - .5) * vec2(2., 2.); float top = p.y > .1 ? length(vec2(p.x, (p.y - .1) / .9 * .95)) : abs(p.x); float in1 = smoothstep(1., .93, max(top, -p.y)), leaf = smoothstep(uT - .03, uT + .03, abs(p.x)); vec3 warm = mix(vec3(1., .66, .24), vec3(1., .9, .6), smoothstep(.9, .0, length(p * vec2(1., .7) + vec2(0., .3)))); warm *= .92 + .08 * sin(uTime * 4.); warm *= mix(1., .35, smoothstep(.82, .97, top)); gl_FragColor = vec4(warm, 1.) * in1 * (1. - leaf); }`;
const BEAM = `uniform float uT, uTime; varying vec2 vUv; varying vec2 vW; void main(){ float w = mix(.5, .26, vUv.y), a = smoothstep(w, w * .4, abs(vUv.x - .5)) * smoothstep(0., .35, vUv.y); gl_FragColor = vec4(vec3(1., .72, .32) * a * .34 * uT * (.92 + .08 * sin(uTime * 4.)), 0.); }`;

export class Ways {
  private group = new THREE.Group(); private mats: THREE.ShaderMaterial[] = []; private tags: HTMLElement[] = []; private hole: Promise<THREE.Texture> | null = null; private n = -1; private box = document.querySelector<HTMLElement>('#ways')!; private from = 0;
  constructor(scene: THREE.Scene) { scene.add(this.group); }
  clear() { this.n = -1; this.group.clear(); for (const m of this.mats) m.dispose(); this.mats = []; this.tags = []; this.box.replaceChildren(); document.querySelector<HTMLElement>('#veil')!.style.opacity = '0'; }
  private make(f: string, map?: THREE.Texture) { const m = new THREE.ShaderMaterial({ ...BLEND, vertexShader: VERT, fragmentShader: f, uniforms: { map: { value: map ?? null }, uT: { value: 0 }, uTime: { value: 0 } } }); this.mats.push(m); return m; }
  private put(m: THREE.Material, order: number, w: number, h: number, x: number, y: number) { const q = quad(m, order); q.scale.set(w, h, 1); q.position.set(x, y, 0); this.group.add(q); }
  /** Has the picture of the hole at hand before it is needed. */
  ready(n: number) { if (STAGES[n]?.exits?.some(e => e.how === 'down')) this.hole ??= texture('art/hole.webp').catch(e => { this.hole = null; throw e; }); return this.hole; }
  private build(n: number, time: number) {
    this.n = n; this.from = time;
    for (const e of STAGES[n].exits!) {
      if (e.how === 'down') void this.ready(n)?.then(t => { if (this.n === n) this.put(this.make(HOLE, t), 30, 92, 41, e.x, ground(e.z)); }, () => {});
      if (e.how === 'up') { this.put(this.make(DOOR), 20, 31, 58, e.x, 71); this.put(this.make(BEAM), 21, 74, 78, e.x, 4); }
      const to = STAGES.find(s => s.id === e.to), tag = document.createElement('div'); tag.className = e.how; tag.innerHTML = `<i></i>${to ? `<b>${to.title}</b>` : ''}<span></span>`; this.box.append(tag); this.tags.push(tag);
    }
  }
  update(m: Match, time: number, cam: { x: number; y: number; w: number; h: number }) {
    const s = m.stage; if (!s?.open) { if (this.n >= 0) this.clear(); return; }
    if (this.n !== s.n) this.build(s.n, time);
    const k = Math.min(1, (time - this.from) / 0.45), ease = 1 - (1 - k) ** 3; for (const q of this.mats) { q.uniforms.uT.value = ease; q.uniforms.uTime.value = time; }
    const up = m.fighters.filter(f => f.team === 0 && !f.summon && f.hp > 0), gone = s.way >= 0;
    STAGES[s.n].exits!.forEach((e, i) => {
      const tag = this.tags[i], x = e.how === 'on' ? e.x - 34 : e.x, y = e.how === 'up' ? 34 : ground(e.z) + (e.how === 'down' ? 52 : 40), px = ((x - cam.x) / cam.w + 0.5) * innerWidth, py = (0.5 - (y - cam.y) / cam.h) * innerHeight, edge = Math.min(90, innerWidth * 0.09);
      const X = Math.max(edge, Math.min(innerWidth - edge, px)); tag.style.transform = `translate(${X.toFixed(1)}px,${py.toFixed(1)}px)`; tag.classList.toggle('off', X !== px); tag.hidden = gone;
      const here = up.filter(f => exitAt(s.n, f) === i).length, text = up.length > 1 && here ? `${here} of ${up.length}` : ''; const c = tag.querySelector('span')!; if (c.textContent !== text) c.textContent = text; tag.classList.toggle('here', here > 0);
    });
    document.querySelector<HTMLElement>('#veil')!.style.opacity = gone ? String(Math.max(0, Math.min(1, (m.tick - m.overAt - 12) / 16))) : '0';
  }
}
