import { CHARACTERS, Move, SHOTS } from './sim/moves';

/** What the choice of fighters shows, 1 to 100. Worked out from the same numbers the fight uses, so it stays true when those change. */
export interface Stats { power: number; vitality: number; speed: number; range: number }

const shotOf = (kind: string, c: string) => SHOTS[kind] ?? SHOTS[kind + '1'] ?? SHOTS[kind + (CHARACTERS[c].styles ? '0' : '2')];
/** Everything one move does to one victim who takes all of it. Nothing is charged: a move that can be held counts at its quickest. */
function harm(id: string, v: Move): number {
  const all = CHARACTERS[id].moves; let d = 0;
  if (v.lane) d = v.hits.reduce((a, h) => a + h.dmg, 0) / v.hits.length; // a charge hits once, somewhere on its way
  else for (const h of v.hits) d += h.dmg * (h.every ? Math.min(5, 1 + Math.floor((h.to - h.from) / h.every)) : 1);
  const kinds = new Map<string, number>(); for (const s of v.shots ?? []) kinds.set(s.kind, (kinds.get(s.kind) ?? 0) + 1);
  for (const [k, n] of kinds) { const s = shotOf(k, id); if (!s) continue; const e = SHOTS[s.ends ?? s.totem?.kind ?? ''] ?? s; d += (e.dmg * (e.every < 20 ? Math.min(6, 1 + (e.life - (e.from ?? 0)) / e.every) : 1) + (e.last?.dmg ?? 0)) * (1 + (e.burn ?? 0)) * Math.min(3, 1 + (n - 1) * 0.5) * (s.totem ? Math.ceil((s.life - s.totem.from) / s.totem.every) : 1); }
  if (v.pounds) d += v.pounds.dmg * v.pounds.at.length; if (v.release) d += v.release.dmg; if (v.slam) d += v.slam.dmg;
  if (v.grab) d += harm(id, all[v.grab.then]);
  return d;
}
/** How far away somebody can stand and still be hit. */
function reach(id: string, v: Move): number {
  let r = 0; for (const h of v.hits) r = Math.max(r, h.box[1] + (v.drive ?? []).reduce((a, q) => a + (q.from <= h.to ? q.vx * (Math.min(q.to, h.to) - q.from + 1) * 0.6 : 0), 0));
  for (const s of v.shots ?? []) { const k = shotOf(s.kind, id); if (k && !k.heal) r = Math.max(r, s.x + k.box[1] + Math.abs(k.vx) * Math.min(k.stop ?? 99, k.life) + (k.totem?.seek ?? 0), s.seek ?? 0); }
  if (v.grab) r = Math.max(r, v.grab.box[1] + (v.drive ?? []).reduce((a, q) => a + q.vx * (q.to - q.from + 1) * 0.6, 0));
  return Math.min(520, r);
}
export const raw = (id: string) => {
  const c = CHARACTERS[id], m = c.moves, plain: Move[] = []; for (let q: Move | undefined = m.slash1; q && !plain.includes(q); q = q.next && m[q.next.move]) plain.push(q);
  const string = plain.reduce((a, v) => a + harm(id, v), 0), specials = Object.values(c.specials).map(n => m[n]).filter((v, i, a) => a.indexOf(v) === i), best = specials.map(v => harm(id, v)).filter(d => d > 0), // all that hurt, not only the biggest
     far = specials.map(v => reach(id, v)).sort((a, b) => b - a).slice(0, 2);
  return { power: string * 0.24 + (best.reduce((a, b) => a + b, 0) / best.length) * 0.85 + Math.max(harm(id, m.runSlash), harm(id, m.dashSlash)) * 0.3, vitality: c.hp / c.armor + (c.grit ?? 0) * 3, /* his armour comes back several times in a fight */  speed: c.walk * 6 + c.run * 4 + (c.step ?? 9) * 1.2 - plain[0].ticks * 0.6, range: Math.max(reach(id, plain[0]), c.far ? reach(id, m[c.far.move]) : 0) * 0.5 + (far.reduce((a, b) => a + b, 0) / Math.max(1, far.length)) * 0.5 };
};
const SCALE: Record<keyof Stats, [number, number, number, number]> = { power: [70, 58, 107, 94], vitality: [400, 42, 840, 99], speed: [50, 38, 106, 96], range: [105, 28, 455, 96] }; // a raw value and what it shows as, twice
export function stats(id: string): Stats {
  const r = raw(id), on = (k: keyof Stats) => { const [a, x, b, y] = SCALE[k]; return Math.max(1, Math.min(100, Math.round(x + ((r[k] - a) / (b - a)) * (y - x)))); };
  return { power: on('power'), vitality: on('vitality'), speed: on('speed'), range: on('range') };
}
