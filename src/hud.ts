import { CHARACTERS } from './sim/moves';
import type { Fighter, Match } from './sim/types';
import { bossHp, STAGES } from './sim/stage';
import { FACES } from './faces';

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CELLS = 5;
interface Bar { id: number; el: HTMLElement; hp: HTMLElement; red: HTMLElement; ghost: HTMLElement; cells: HTMLElement[]; ammo: HTMLElement | null; trail: number; wait: number; last: number; full: number }

/** Life bars shaped like the reaper's scythe: portrait in front, blade towards the middle, five cells of energy under it. */
export class Hud {
  private bars: Bar[] = []; private target = 0; private bosses: number[] = []; private since = -99; private wave = -1;
  private who: (f: Fighter) => string = () => ''; private stage = false;

  private make(f: Fighter, small: boolean, full = CHARACTERS[f.char].hp): Bar {
    const c = CHARACTERS[f.char], el = document.createElement('div'); el.className = 'bar' + (small ? ' small' : '');
    el.innerHTML = `<div class="face"><i style="background-image:url(${FACES[f.char]})"></i></div><div class="body"><p class="n"><strong>${c.name}</strong><em>${esc(this.who(f))}</em>${c.cash ? '<span class="cash" hidden></span>' : ''}${c.styles ? '<span class="el"></span>' : ''}<span class="gift" hidden></span></p><div class="hp"><div><i class="g"></i><i class="r"></i><i class="h"></i><u></u></div></div><div class="mp">${'<s><i></i></s>'.repeat(CELLS)}${c.magazine ? '<span class="ammo"></span>' : ''}</div></div>`;
    const q = (s: string) => el.querySelector<HTMLElement>(s)!;
    return { id: f.id, el, hp: q('.h'), red: q('.r'), ghost: q('.g'), cells: [...el.querySelectorAll<HTMLElement>('.mp s')], ammo: el.querySelector('.ammo'), trail: f.hp / full, wait: 0, last: f.hp, full };
  }
  /** mine: fighters played on this device; those get the large bar of their side. */
  build(m: Match, mine: number[], who: (f: Fighter) => string) {
    this.who = who; this.bars = []; this.target = 0; this.bosses = []; this.since = -99; this.wave = -1; this.stage = !!m.stage;
    $('#left').replaceChildren(); $('#right').replaceChildren(); $('#wave').hidden = !m.stage; $('#go').hidden = true;
    for (const team of m.stage ? [0] : [0, 1]) {
      const all = m.fighters.filter(f => f.team === team && !f.summon), first = all.find(f => mine.includes(f.id)) ?? all[0];
      for (const f of all.sort((a, b) => +(b === first) - +(a === first))) { const b = this.make(f, f !== first && !(m.stage && mine.includes(f.id))); this.bars.push(b); $(team ? '#right' : '#left').append(b.el); }
    }
  }
  /** Stage: the enemy who was in the last blow gets the bar on the right. */
  blow(m: Match, id: number, time: number) {
    if (!this.stage) return; const f = m.fighters.find(o => o.id === id); if (!f || f.team === 0 || this.bosses.includes(f.id)) return;
    this.since = time; if (this.target === id) return;
    this.bars = this.bars.filter(b => b.id !== this.target); this.target = id; const b = this.make(f, !!this.bosses.length); b.trail = 1; $('#right').replaceChildren(...this.bars.filter(o => this.bosses.includes(o.id)).map(o => o.el), b.el); this.bars.push(b);
  }
  /** A boss has his own bar on top for the whole fight; when several come, they share the place. */
  enter(m: Match, f: Fighter) {
    this.bars = this.bars.filter(b => b.id !== f.id && b.id !== this.target && (!this.bosses.includes(b.id) || m.fighters.some(o => o.id === b.id && o.hp > 0))); this.target = 0; this.bosses = [...this.bosses.filter(id => this.bars.some(b => b.id === id)), f.id];
    const b = this.make(f, false, bossHp(m, f.char)); this.bars.push(b); const all = this.bars.filter(o => this.bosses.includes(o.id)); for (const o of all) { o.el.classList.toggle('pair', all.length === 2); o.el.classList.toggle('pack', all.length > 2); } $('#right').replaceChildren(...all.map(o => o.el));
  }
  /** He has become somebody else: new face, new name. */
  turn(f: Fighter) { const b = this.bars.find(o => o.id === f.id); if (!b) return; b.el.querySelector<HTMLElement>('.face i')!.style.backgroundImage = `url(${FACES[f.char]})`; b.el.querySelector('.n strong')!.textContent = CHARACTERS[f.char].name; }
  draw(m: Match, time: number, dt: number) {
    for (const b of this.bars) {
      const f = m.fighters.find(o => o.id === b.id), c = f && CHARACTERS[f.char]; if (b.id === this.target) b.el.classList.toggle('away', time - this.since > 3.5); if (!f || !c) continue;
      if (f.hp < b.last) { b.wait = 0.45; b.el.classList.remove('hurt'); void b.el.offsetWidth; b.el.classList.add('hurt'); } b.last = f.hp;
      const k = Math.max(0, f.hp / b.full); b.wait -= dt; if (b.trail < k) b.trail = k; else if (b.wait <= 0) b.trail = Math.max(k, b.trail - dt * Math.max(0.35, (b.trail - k) * 3));
      b.hp.style.transform = `scaleX(${k})`; b.red.style.transform = `scaleX(${Math.max(0, f.redHp / b.full)})`; b.ghost.style.transform = `scaleX(${b.trail})`;
      const e = (f.mp / Math.max(1, c.mp)) * CELLS; b.cells.forEach((s, i) => { const v = Math.max(0, Math.min(1, e - i)); (s.firstChild as HTMLElement).style.transform = `scaleX(${v})`; s.classList.toggle('full', v >= 1); });
      b.el.classList.toggle('low', k > 0 && k < 0.3); b.el.classList.toggle('gone', f.hp <= 0); b.el.classList.toggle('charged', e >= CELLS - 0.01);
      if (c.cash) { const q = b.el.querySelector<HTMLElement>('.cash')!, n = String(f.cash); if (q.dataset.n !== n) { q.dataset.n = n; q.hidden = !f.cash; q.textContent = `+${n}%`; q.classList.remove('up'); void q.offsetWidth; q.classList.add('up'); } }
      if (c.styles) { const q = b.el.querySelector<HTMLElement>('.el')!; if (q.dataset.n !== String(f.style)) { q.dataset.n = String(f.style); q.textContent = c.styles[f.style]; } }
      const g = b.el.querySelector<HTMLElement>('.gift')!, gift = f.rage > 1 ? '3' : f.giftT > 0 ? `${f.gift}` : ''; if ((g.dataset.n ?? '') !== gift) { g.dataset.n = gift; g.hidden = !gift; g.textContent = gift ? ['+10% damage', '-10% hurt', 'Shock', 'Rage'][+gift] : ''; }
      if (b.ammo && b.ammo.dataset.n !== String(f.ammo)) { b.ammo.dataset.n = String(f.ammo); b.ammo.innerHTML = '<b></b>'.repeat(f.ammo) + '<s></s>'.repeat(c.magazine! - f.ammo); }
    }
    const s = m.stage; if (!s) return; $('#go').hidden = !s.go || m.winner !== -1;
    if (s.wave !== this.wave) { this.wave = s.wave; $('#wave').innerHTML = `Stage ${STAGES[s.n].name}<b>Wave ${s.wave + 1}<i>/${STAGES[s.n].waves.length}</i></b>`; }
  }
}
