// Looks for cheap tricks that beat the computer: one player who only ever does one thing, for every thing there is, and how the computer fights meanwhile. LEVEL=3 WHO=kries,cod1eh ME=darthnox OUT=/tmp/cheese.txt
import { it } from 'vitest'; import { writeFileSync } from 'fs';
import { CHARACTERS } from '../src/sim/moves'; import { createMatch, step } from '../src/sim/sim'; import { doing, reeling } from '../src/sim/brain'; import { drive } from '../src/sim/master'; import { Btn } from '../src/sim/types';
it('cheese', () => {
  const LV = Number(process.env.LEVEL ?? 3), who = process.env.WHO?.split(',') ?? ['kries', 'cod1eh', 'sjo'], ME = process.env.ME?.split(',') ?? ['darthnox'], N = Number(process.env.N ?? 6); let o = '';
  const st: Record<string, { open: number; big: number; dmg: number[]; atk: number; hit: number; mv: Record<string, number>; block: number; felt: number; still: number; ticks: number }> = {};
  for (const me of ME) for (const w of who) {
    const res: [string, number][] = [], S = (st[w] ??= { open: 0, big: 0, dmg: [], atk: 0, hit: 0, mv: {}, block: 0, felt: 0, still: 0, ticks: 0 }), sp = Object.keys(CHARACTERS[me].specials);
    const toks = ['A', 'jA', 'rA', 'dA', ...sp], plans: { tok: string; at: number; side: boolean; then: string }[] = []; for (const tok of toks) for (const at of tok === 'A' ? [70] : [90, 150, 230]) for (const side of [false, true]) for (const then of ['A', 'guard']) plans.push({ tok, at, side, then });
    for (const p of plans) { let win = 0; for (let s = 0; s < N; s++) {
      const m = createMatch([{ char: me, team: 0, cpu: false }, { char: w, team: 1, cpu: true }], s * 613 + 11); m.level = LV; let d = doing(''), on = false, wait = 0, peak = 0, pm = '', pt = 0, pl = false;
      while (m.winner === -1 && m.tick < 3600) { const [a, b] = m.fighters, dx = b.x - a.x, dz = b.z - a.z, ax = Math.abs(dx), az = Math.abs(dz), to = dx > 0 ? Btn.right : Btn.left; let btn = 0;
        if (reeling(a) || a.state === 'lie') { on = false; btn = Btn.defend; } else if (on) { btn = drive(a, b, d); if (d.began || d.k < 0) { on = false; wait = 8; } }
        else if (a.state === 'move') btn = a.landed ? (m.tick % 3 ? 0 : Btn.attack) : 0; else if (a.state === 'air' || a.state === 'dash') btn = m.tick % 2 ? 0 : Btn.attack;
        else if (reeling(b) && ax < 90) btn = m.tick % 3 ? 0 : Btn.attack; else if (b.state === 'lie' || b.state === 'getup') btn = ax < 90 ? (dx > 0 ? Btn.left : Btn.right) : 0;
        else if (wait-- > 0 && p.then === 'guard' || (p.then === 'guard' && b.state === 'move' && b.t > 6 && ax < 150)) btn = Btn.defend | (dx * a.face < 0 ? to : 0);
        else if (ax <= p.at && (p.side ? az > 16 && az < 40 && false || az < 12 : az < 14)) { d = doing(p.tok); on = true; btn = drive(a, b, d); }
        else if (p.side && ax < p.at + 90 && ax > p.at) btn = to | (Math.floor(m.tick / 14) % 2 ? Btn.up : Btn.down); else btn = (ax > p.at ? to : 0) | (az > 9 ? (dz > 0 ? Btn.down : Btn.up) : 0);
        step(m, { 1: btn }); const f = m.fighters[1], v = m.fighters[0]; if (!f) break; S.ticks++; if (f.state === 'idle' && v.state !== 'lie' && v.state !== 'getup') S.still++;
        const now = f.state === 'move' ? f.move : ''; if (now && (now !== pm || f.t < pt)) { S.atk++; pl = false; if (!v.combo) S.mv[now] = (S.mv[now] ?? 0) + 1; } if (f.landed && now && !pl) { S.hit++; pl = true; } pm = now; pt = f.t;
        for (const e of m.events) if (e.who === f.id) { if (e.kind === 'block') S.block++; if (e.kind === 'hit' || e.kind === 'knock') S.felt++; }
        if (v.combo) peak = Math.max(peak, v.combo); else if (peak) { S.open++; S.dmg.push(peak); if (peak >= 100) S.big++; peak = 0; } }
      if (m.winner === 0) win++; } res.push([`${p.tok}@${p.at}${p.side ? ' weaving' : ''} ${p.then}`, win / N]); }
    res.sort((a, b) => b[1] - a[1]); o += `${me} against ${w}: loses on average ${(100 * res.reduce((a, r) => a + r[1], 0) / res.length).toFixed(0)}% of the time; best tricks: ${res.slice(0, 6).map(r => `${r[0]} ${Math.round(r[1] * 100)}%`).join(', ')}\n`;
  }
  for (const [w, S] of Object.entries(st)) { S.dmg.sort((a, b) => a - b); const sum = Object.values(S.mv).reduce((a, b) => a + b, 0); o += `${w}: ${S.open} openings, median ${S.dmg[S.dmg.length >> 1]}, over 100: ${Math.round(100 * S.big / S.open)}%; attacks that hit ${Math.round(100 * S.hit / S.atk)}%; blocks ${Math.round(100 * S.block / (S.block + S.felt))}% of blows; stands still ${Math.round(100 * S.still / S.ticks)}%; opens with ${Object.entries(S.mv).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k} ${Math.round(100 * n / sum)}%`).join(', ')}\n`; }
  writeFileSync(process.env.OUT ?? '/tmp/cheese.txt', o);
}, 3000000);
