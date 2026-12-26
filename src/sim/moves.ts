// Every attack is data. Times are ticks (30 a second), distances world units, forward is +x.

export interface Hit {
  from: number; to: number;
  box: [number, number, number, number]; // x from, x to, y from, y to (relative to the feet, facing right)
  z?: number;                            // depth reach, default 16
  dmg: number;
  stagger: number;
  push: number;
  lift?: number;                         // > 0 knocks the victim into the air
  every?: number;                        // may hit the same victim again after this many ticks
  stop?: number;                         // hit-stop ticks
  stun?: number;                         // the victim reels this many ticks longer than usual
  lifts?: number;                         // picks up whoever lies on the floor, once per fall, this high
  unblockable?: boolean;
  float?: number;                        // landing it in the air holds the attacker up
  behind?: boolean;                      // sends him flying over the attacker's head to the other side
  chill?: number;                        // slows whoever it hits for this many ticks
  spike?: number;                        // drives the victim down instead of away
}

export interface Move {
  ticks: number;
  mp?: number;
  hits: Hit[];
  drive?: { from: number; to: number; vx: number }[];
  leap?: { at: number; vy: number; vx: number; on?: boolean }; // on: from where he is, also in mid-air
  shots?: ShotSpec[];
  charge?: { at: number; levels: [number, number]; jump?: boolean; boost?: number; blast?: number }; // holding attack stops the move here; ticks for level 2 and 3; jump: held with jump instead; boost: how much harder the blow gets
  shatters?: [number, number];            // breaks everything that flies at him
  leaves?: number;                        // tick at which a shadow stays behind
  swap?: number;                          // tick at which fighter and shadow trade places
  sounds?: [number, 'mach' | 'dig' | 'pull' | 'draw' | 'click' | 'whistle' | 'fire' | 'throw' | 'roar' | 'slam'][];
  jump?: { move: string; from: number };  // pressing jump goes on into this
  most?: number;                          // catches the same victim at most this often in one combo
  grab?: { from: number; to: number; box: [number, number, number, number]; z?: number; then: string }; // catches through a block
  carry?: 'swing' | 'drop' | 'lift' | 'mount' | 'hug' | 'pin' | 'hip' | 'over' | 'leg';               // what happens to the one in his grip
  release?: { at: number; dmg: number; vx: number; vy: number; back?: boolean };
  pounds?: { at: number[]; dmg: number };  // blows on the one he sits on
  slam?: { dmg: number; vy: number };     // landing drives the one in his grip into the ground
  reel?: number;                          // pulls the one on the rope in, units a tick
  plunge?: { at: number; vy: number; vx: number };
  teleport?: number;                      // tick at which he appears behind the nearest foe
  heal?: { at: number; hp: number };
  summon?: { at: number; hp: number; ticks: number };
  raises?: { at: number; x: number };     // an earth pillar comes up this far in front of him
  shields?: { at: number; ticks: number; shots: number }; // an earth shield that swallows this many shots
  needs?: number;                         // only with this share of his health or less
  becomes?: { at: number; char: string; move: string }; // another fighter from here on
  lands?: ShotSpec;                       // comes out where he lands
  invuln?: [number, number];
  slips?: [number, number];               // everything that is shot or thrown passes through him
  lane?: number;                          // can be steered up and down while it lasts
  cash?: number;                          // bundles of money that fall when it hits
  switches?: number;                      // tick at which the element changes: fire, ice, lightning
  bubble?: { at: number; ticks: number }; // time runs slower for enemies and their shots around the caster
  warp?: { at: number; far: number; alone: number }; // to the nearest friend within `far`, or without one this far away from the enemy; brings the gift of the element
  cashout?: { at: number; base: number; each: number }; // turns the money he carries into health
  steer?: number;                         // can be moved while it lasts
  parry?: [number, number];
  next?: { move: string; from: number; pays?: boolean };  // pressing attack chains into this
  up?: { move: string; from: number };    // attack with up held goes on into this
  turns?: number;                         // tick at which he turns round
  settles?: number;                       // walking out of it is not possible before this tick, also when it hit
  once?: { push: number; lift: number };  // in one combo it throws up a single time; after that it only sends away like this
  chase?: { move: string; from: number; jump?: boolean }; // jump: only with jump; after a hit, attack or jump follows the victim into the air
  ball?: 'near' | 'far';                  // plays a ball that is still about: the one at his feet, or whichever, which comes back to him first
  faces?: boolean;                        // turns to the nearest foe after trading places
  cancel?: { input: string; from: number; to: number }[];
  air?: boolean;                          // ends when it lands
  swing?: number[];                       // ticks with a swish
}

export interface ShotSpec {
  at: number; kind: string; x: number; y: number;
  echo?: boolean;                         // the shadow does it too
  seek?: number;                          // opens on the nearest foe ahead within this distance
  levels?: boolean;                       // kind + 1, 2 or 3 by charge
  vz?: number; vx?: number; vy?: number; back?: boolean; // other than the shot's own speed
  nth?: number;                           // one of a swarm, counted from 0: how many come depends on the number of enemies, and each looks for another one
  styled?: boolean;                       // kind + 0, 1 or 2 by element
  third?: string;                         // every third one is this instead
}

export interface ShotKind {
  vx: number; life: number; dmg: number; stagger: number; push: number; lift: number;
  box: [number, number, number, number]; z: number; pierce: boolean; every: number;
  stop?: number;                          // stands still from this tick
  from?: number;                          // harmless before this tick
  last?: { at: number; dmg: number; push: number; lift: number }; // closing cut
  vy?: number; g?: number;                // flies in an arc and is gone when it lands
  homing?: number;                        // steers toward the nearest foe (or, when it heals, the ally who needs it most)
  heal?: number; slow?: boolean;
  lifts?: number;                         // picks up whoever lies on the floor, once per fall, this high
  ice?: number;                           // whoever it hits standing is frozen this many ticks
  follow?: boolean;                       // stays with its owner and ends with his move
  grow?: number;                          // reaches full length after this many ticks
  hook?: boolean;                         // catches: the owner reels the victim in
  drops?: string;                         // on a hit this falls on the victim
  ends?: string;                          // harms nobody; at the end of its life, or under the first enemy it reaches, this appears
  bounces?: number;                       // comes up off the floor again this often
  bends?: number;                         // a curve: goes out to one side and comes back, this much a tick
  rests?: string;                         // when its time is up it does not vanish but goes on as this
  rolls?: boolean;                        // stays on the floor when it is done bouncing, and comes back from the ends of the street
  rebound?: string;                       // what springs off whoever it hits
  creeps?: boolean;                       // walks after the nearest foe, and only its time ends it
  cash?: number;                          // bundles of money that fall out of it
  clash?: boolean;                        // two of these break each other
  burn?: number;                          // this share of the damage comes again, bit by bit: he burns, or the current runs through him
  most?: number;                          // bursts on whoever was already hit by it this often in the same combo
  chain?: string;                         // from whoever it hits this leaps over to the nearest other enemy
  ahead?: boolean;                        // always pushes the way it was sent, also when it stands still
  times?: number;                         // hits the same victim at most this often
  sheds?: { every: number; from: number; kind: string }; // small ones fly out of it to all sides
  jolt?: number;                          // whoever it hits standing cannot move for this many ticks
  chill?: number;                         // slows whoever it hits for this many ticks
  costs?: number;                         // energy it takes to send one off; without it nothing comes out
  pays?: number;                          // energy for the owner when it lands
  totem?: { every: number; from: number; kind: string; seek?: number; x?: number }; // stands there and sends these out; two blows break it
}

export interface Character {
  name: string;
  hp: number; mp: number;
  walk: number; walkZ: number; run: number; runZ: number;
  jumpV: number; jumpVx: number; jumpVz: number; dashV: number; dashVx: number;
  boss?: boolean;                         // more health and a better head, but every blow stops him like anybody else
  grit?: number;                          // this much damage does not stop a move of his; whole again after a while without being hit
  form?: string;                          // what this fighter turns into another one for: not chosen in the menu
  grunt?: boolean;                        // an enemy of stage mode, not a hero
  far?: { move: string; gap: number };    // attack with nobody closer than this
  magazine?: number;                      // free shots before each one costs MP
  range?: [number, number];               // the distance the computer likes to keep
  tall?: number;                          // height of the body that can be hit, default 78
  step?: number;                          // speed of the roll; his roll is a flicker that leaves a shadow
  styles?: string[];                      // elements to switch between; shown next to the name
  eager?: number;                         // how often the computer uses the plain attack from afar
  combo?: number;                         // damage of one combo that counts in full, default 120; after that every blow does less and less
  cash?: number;                          // picks up money, at most this much: each piece makes him 1% larger and faster and his blows 1.5% harder
  armor: number;                          // damage taken multiplier
  moves: Record<string, Move>;
  specials: Record<string, string>;       // input -> move
}

export const SHOTS: Record<string, ShotKind> = {
  crescent: { vx: 14, life: 20, dmg: 36, stagger: 70, push: 13, lift: 7, box: [-30, 30, 0, 82], z: 20, pierce: false, every: 99, clash: true },
  // Kries
  cut: { vx: 13, life: 36, stop: 10, dmg: 9, stagger: 9, push: 1, lift: 0, box: [-34, 34, 6, 80], z: 18, pierce: true, every: 7 },
  burst1: { lifts: 16, vx: 0, life: 20, dmg: 40, stagger: 90, push: 9, lift: 10, box: [-56, 56, 0, 90], z: 30, pierce: true, every: 99 },
  burst2: { lifts: 17, vx: 0, life: 22, dmg: 54, stagger: 90, push: 12, lift: 11, box: [-88, 88, 0, 130], z: 44, pierce: true, every: 99 },
  burst3: { lifts: 18, vx: 0, life: 24, dmg: 78, stagger: 90, push: 16, lift: 12, box: [-130, 130, 0, 170], z: 54, pierce: true, every: 99 },
  sphere: { vx: 0, life: 34, from: 3, dmg: 7, stagger: 5, push: 0, lift: 0, box: [-52, 52, 0, 104], z: 28, pierce: true, every: 3, last: { at: 27, dmg: 30, push: 14, lift: 9 } },
  cross: { vx: 0, life: 16, dmg: 32, stagger: 90, push: 16, lift: 8, box: [-56, 56, 0, 100], z: 22, pierce: true, every: 99 },
  dagger: { vx: 15, life: 19, dmg: 9, stagger: 14, push: 3, lift: 0, box: [-26, 22, 38, 62], z: 14, pierce: false, every: 99, clash: true },
  rift: { vx: 0, life: 26, from: 8, dmg: 34, stagger: 90, push: 13, lift: 9, box: [-135, 135, 0, 84], z: 22, pierce: true, every: 99 },
  // Mathilde
  pole: { vx: 0, life: 17, follow: true, grow: 6, dmg: 32, stagger: 30, push: 5, lift: 0, box: [26, 206, 26, 66], z: 14, pierce: true, every: 99 },
  staff: { vx: 10, life: 58, homing: 2.1, dmg: 40, stagger: 90, push: 11, lift: 8, box: [-30, 30, 14, 74], z: 18, pierce: false, every: 99, clash: true },
  tornado: { vx: 4.5, life: 40, dmg: 36, stagger: 90, push: 1.5, lift: 19, box: [-42, 42, 0, 125], z: 26, pierce: true, every: 99 },
  // Cod1eh
  star: { vx: 21, life: 13, dmg: 8, stagger: 12, push: 2, lift: 0, box: [-14, 14, 42, 64], z: 14, pierce: false, every: 99 },
  kunai: { vx: 15, vy: 4, g: 0.55, life: 60, dmg: 30, stagger: 90, push: 8, lift: 7, box: [-20, 20, 0, 24], z: 14, pierce: false, every: 99 },
  smoke: { vx: 0, life: 100, slow: true, dmg: 0, stagger: 0, push: 0, lift: 0, box: [-78, 78, 0, 90], z: 44, pierce: true, every: 99 },
  rope: { vx: 0, life: 13, follow: true, grow: 8, hook: true, dmg: 18, stagger: 10, push: 0, lift: 0, box: [16, 220, 36, 62], z: 16, pierce: false, every: 99 },
  // J4Jc3
  bolt: { lifts: 15, vx: 0, life: 24, from: 5, dmg: 48, stagger: 90, push: 5, lift: 15, box: [-51, 51, 0, 187], z: 36, pierce: true, every: 99 },
  flame: { vx: 0, life: 27, follow: true, grow: 5, dmg: 6, stagger: 12, push: 2, lift: 0, burn: 1.2, box: [20, 170, 4, 84], z: 24, pierce: true, every: 5, last: { at: 23, dmg: 10, push: 2, lift: 4 } }, // sets them ablaze instead of blowing them away
  quake: { vx: 0, life: 12, dmg: 22, stagger: 90, push: 8, lift: 9, box: [-55, 55, 0, 14], z: 25, pierce: true, every: 99 },
  // runs slowly, so that there is time to hold somebody in his way
  guard: { vx: 8, life: 125, dmg: 48, stagger: 90, push: 6, lift: 13, box: [-30, 40, 0, 90], z: 24, pierce: true, every: 99 },
  // EVS Hunter
  gilt: { vx: 19, life: 20, dmg: 15, stagger: 26, push: 6, lift: 0, box: [-24, 24, 48, 66], z: 12, pierce: false, every: 99, clash: true }, // the hunters of KeeN: gold feathers
  arrow: { vx: 17, life: 20, dmg: 15, stagger: 26, push: 5, lift: 0, box: [-24, 24, 48, 66], z: 12, pierce: false, every: 99, clash: true },
  // Ironhide
  edge: { vx: 10, life: 34, dmg: 34, stagger: 90, push: 11, lift: 7, box: [-26, 26, 0, 70], z: 16, pierce: true, every: 99, clash: true },
  roar: { vx: 0, life: 10, dmg: 16, stagger: 90, push: 15, lift: 6, box: [-85, 85, 0, 110], z: 40, pierce: true, every: 99 },
  // the titan of KeeN: his ball. tee: it lies ready at his foot, loose: it springs off somebody's face
  tee: { vx: 0, life: 40, follow: true, dmg: 0, stagger: 0, push: 0, lift: 0, box: [0, 1, -60, -59], z: 0, pierce: true, every: 99 },
  loose: { vx: 4.5, vy: 10, g: 0.8, bounces: 4, rolls: true, life: 170, dmg: 0, stagger: 0, push: 0, lift: 0, box: [0, 1, -60, -59], z: 0, pierce: true, every: 99 },
  freekick: { vx: 22, life: 22, dmg: 32, stagger: 36, push: 8, lift: 0, rebound: 'loose', rests: 'loose', box: [-24, 20, 44, 84], z: 14, pierce: false, every: 99, clash: true },
  banana: { vx: 16, life: 36, bends: 0.62, dmg: 28, stagger: 90, push: 8, lift: 7, rebound: 'loose', rests: 'loose', box: [-22, 22, 34, 78], z: 15, pierce: false, every: 99, clash: true },
  smashball: { vx: 15, vy: -7, g: 0.95, bounces: 2, life: 50, dmg: 25, stagger: 90, push: 10, lift: 8, rebound: 'loose', rests: 'loose', box: [-22, 22, -14, 34], z: 15, pierce: false, every: 99 },
  // the bosses after him: ice, fire, violet light, bullets and knives
  iceball: { vx: 15, life: 32, ice: 40, dmg: 24, stagger: 24, push: 3, lift: 0, box: [-26, 26, 26, 78], z: 16, pierce: false, every: 99, clash: true },
  frostpuff: { vx: 0, life: 9, dmg: 0, stagger: 0, push: 0, lift: 0, box: [0, 1, -60, -59], z: 0, pierce: true, every: 99 }, // only a picture: the frost off his palms
  icicle: { vx: 0, life: 22, dmg: 34, stagger: 90, push: 4, lift: 12, box: [-30, 30, 0, 84], z: 22, pierce: true, every: 99 },
  bigicicle: { vx: 0, life: 28, dmg: 46, stagger: 90, push: 11, lift: 13, box: [-46, 46, 0, 130], z: 28, pierce: true, every: 99 },
  fireball: { vx: 16, life: 30, dmg: 34, stagger: 70, push: 11, lift: 6, box: [-28, 28, 26, 78], z: 16, pierce: false, every: 99, clash: true },
  violet: { vx: 16, life: 30, dmg: 32, stagger: 70, push: 11, lift: 6, box: [-28, 28, 26, 78], z: 16, pierce: false, every: 99, clash: true },
  ray: { vx: 0, life: 34, follow: true, grow: 4, dmg: 11, stagger: 9, push: 4, lift: 0, box: [40, 330, 22, 92], z: 22, pierce: true, every: 4, last: { at: 30, dmg: 34, push: 18, lift: 9 } },
  slug: { vx: 30, life: 13, dmg: 11, stagger: 13, push: 3, lift: 0, box: [-24, 24, 46, 70], z: 13, pierce: false, every: 99 },
  knife: { vx: 20.5, life: 21, dmg: 19, stagger: 24, push: 5, lift: 0, box: [-22, 22, 42, 68], z: 14, pierce: false, every: 99, clash: true },
  // Jeth
  carrot: { vx: 15, life: 23, dmg: 24, stagger: 24, push: 5, lift: 0, box: [-24, 24, 42, 66], z: 14, pierce: false, every: 99, clash: true },
  bigcarrot: { vx: 14, life: 27, dmg: 48, stagger: 90, push: 13, lift: 8, box: [-40, 40, 30, 80], z: 18, pierce: false, every: 99 },
  soil: { vx: 13, life: 17, ends: 'vine', dmg: 0, stagger: 0, push: 0, lift: 0, box: [-12, 12, 0, 20], z: 16, pierce: true, every: 99 },
  vine: { vx: 0, life: 28, from: 3, dmg: 46, stagger: 90, push: 3, lift: 15, box: [-36, 44, 0, 150], z: 22, pierce: true, every: 99 },
  bug: { vx: 2.6, life: 95, ends: 'boom', creeps: true, dmg: 0, stagger: 0, push: 0, lift: 0, box: [-20, 20, 0, 30], z: 16, pierce: true, every: 99 },
  boom: { vx: 0, life: 14, dmg: 62, stagger: 90, push: 14, lift: 10, box: [-84, 84, 0, 130], z: 42, pierce: true, every: 99 },
  // CraggHack
  tremor: { vx: 0, life: 10, dmg: 36, stagger: 90, push: 8, lift: 11, box: [-84, 84, 0, 14], z: 34, pierce: true, every: 99 },
  spire: { vx: 0, life: 6, dmg: 28, stagger: 90, push: 7, lift: 12, box: [-32, 32, 0, 90], z: 22, pierce: true, every: 99 },
  rubble: { vx: 0, life: 12, dmg: 36, stagger: 90, push: 13, lift: 9, box: [-78, 78, 0, 110], z: 34, pierce: true, every: 99 },
  plates: { vx: 0, life: 22, dmg: 50, stagger: 90, push: 18, lift: 10, box: [-125, 125, 0, 130], z: 46, pierce: true, every: 99 },
  // Cragg EX
  spike: { vx: 0, life: 20, dmg: 10, stagger: 5, push: 14, ahead: true, times: 1, lift: 0, box: [-34, 28, 0, 74], z: 20, pierce: true, every: 8 },
  spikeup: { vx: 0, life: 20, dmg: 18, stagger: 90, ahead: true, push: 3, lift: 12, box: [-60, 34, 0, 84], z: 22, pierce: true, every: 99 },
  crater: { vx: 0, lifts: 12, life: 12, dmg: 42, stagger: 90, push: 12, lift: 10, box: [-88, 88, 0, 30], z: 36, pierce: true, every: 99 },
  boulder: { vx: 14, vy: 4.5, g: 0.75, life: 60, times: 2, dmg: 49, stagger: 90, push: 13, lift: 8, box: [-34, 34, -6, 48], z: 22, pierce: true, every: 5 },
  // BriefKees
  case: { vx: 14, life: 12, dmg: 34, stagger: 90, push: 10, lift: 8, box: [-22, 22, 18, 66], z: 17, pierce: false, every: 99, cash: 3 },
  crash1: { vx: 0, life: 10, dmg: 42, stagger: 90, push: 8, lift: 10, box: [-55, 58, 0, 60], z: 22, pierce: true, every: 99, cash: 2 },
  crash2: { vx: 0, life: 11, dmg: 62, stagger: 90, push: 9, lift: 12, box: [-70, 74, 0, 74], z: 27, pierce: true, every: 99, cash: 3 },
  crash3: { vx: 0, life: 12, dmg: 90, stagger: 90, push: 11, lift: 15, box: [-84, 94, 0, 90], z: 32, pierce: true, every: 99, cash: 4 },
  // IamKaos: 0 fire, 1 ice, 2 lightning
  kblast0: { vx: 12, life: 17, dmg: 23, stagger: 28, push: 8, lift: 0, burn: 0.2, box: [-20, 20, 34, 74], z: 16, pierce: false, every: 99, clash: true, costs: 9 },
  kblast1: { vx: 12, life: 17, dmg: 23, stagger: 28, push: 8, lift: 0, chill: 50, box: [-20, 20, 34, 74], z: 16, pierce: false, every: 99, clash: true, costs: 9 },
  kblast2: { vx: 15, life: 14, dmg: 23, stagger: 28, push: 8, lift: 0, burn: 0.25, box: [-20, 20, 34, 74], z: 16, pierce: false, every: 99, clash: true, costs: 9 },
  kdrop0: { vx: 10, vy: -6, g: 0.02, life: 40, dmg: 21, stagger: 90, push: 8, lift: 6, burn: 0.2, box: [-20, 20, -10, 30], z: 16, pierce: false, every: 99, clash: true, costs: 9 },
  kdrop1: { vx: 10, vy: -6, g: 0.02, life: 40, dmg: 21, stagger: 90, push: 8, lift: 6, chill: 50, box: [-20, 20, -10, 30], z: 16, pierce: false, every: 99, clash: true, costs: 9 },
  kdrop2: { vx: 10, vy: -6, g: 0.02, life: 40, dmg: 21, stagger: 90, push: 8, lift: 6, burn: 0.25, box: [-20, 20, -10, 30], z: 16, pierce: false, every: 99, clash: true, costs: 9 },
  kball0: { vx: 14, life: 32, dmg: 40, stagger: 90, push: 11, lift: 7, burn: 0.5, box: [-30, 30, 24, 82], z: 17, pierce: false, every: 99, clash: true },
  kball1: { vx: 12, life: 37, dmg: 42, stagger: 24, push: 2, lift: 0, ice: 44, most: 2, box: [-30, 30, 24, 82], z: 17, pierce: false, every: 99, clash: true },
  kball2: { vx: 19, life: 24, dmg: 42, stagger: 24, push: 2, lift: 0, burn: 0.5, jolt: 26, chain: 'karc', box: [-30, 30, 24, 82], z: 17, pierce: false, every: 99, clash: true },
  karc: { vx: 0, life: 12, from: 3, dmg: 28, stagger: 24, push: 2, lift: 0, burn: 0.5, jolt: 18, box: [-24, 24, 0, 110], z: 20, pierce: true, every: 99 },
  kroot: { vx: 0, life: 8, dmg: 26, stagger: 90, push: 1, lift: 13, box: [-36, 36, 0, 84], z: 22, pierce: true, every: 99 },
  kmini: { vx: 11, life: 20, from: 5, dmg: 9, stagger: 6, push: 2, lift: 0, chill: 30, box: [-14, 14, 24, 56], z: 13, pierce: false, every: 99 },
  kdisc0: { vx: 14, stop: 14, life: 84, dmg: 6, stagger: 3, push: 0.6, lift: 0, burn: 0.4, box: [-44, 44, 14, 66], z: 19, pierce: true, every: 5, last: { at: 80, dmg: 36, push: 10, lift: 7 } },
  kdisc1: { vx: 14, stop: 14, life: 84, dmg: 16, stagger: 9, push: 1, lift: 0, chill: 60, box: [-44, 44, 14, 66], z: 19, pierce: true, every: 16, sheds: { every: 9, from: 16, kind: 'kmini' }, last: { at: 80, dmg: 24, push: 10, lift: 7 } },
  kdisc2: { vx: 14, stop: 14, life: 84, dmg: 12, stagger: 8, push: 1, lift: 0, burn: 0.3, box: [-66, 66, 2, 80], z: 28, pierce: true, every: 13, last: { at: 80, dmg: 20, push: 10, lift: 7 } },
  ktotem0: { vx: 0, life: 177, from: 14, dmg: 12, stagger: 9, push: 5, lift: 0, burn: 0.4, box: [6, 126, 0, 84], z: 20, pierce: true, every: 13, last: { at: 167, dmg: 16, push: 10, lift: 6 } },
  ktotem1: { vx: 0, life: 177, dmg: 0, stagger: 0, push: 0, lift: 0, box: [-14, 14, 0, 84], z: 16, pierce: true, every: 99, totem: { every: 200, from: 14, kind: 'kwhirl', x: 26 } },
  ktotem2: { vx: 0, life: 177, dmg: 0, stagger: 0, push: 0, lift: 0, box: [-14, 14, 0, 84], z: 16, pierce: true, every: 99, totem: { every: 32, from: 16, kind: 'kzap', seek: 240 } },
  kwhirl: { vx: 3, life: 144, from: 5, dmg: 30, stagger: 90, push: 1.2, lift: 11, chill: 70, box: [-34, 34, 0, 110], z: 24, pierce: true, every: 30 },
  kzap: { vx: 0, life: 18, from: 7, dmg: 30, stagger: 24, push: 2, lift: 0, burn: 0.3, jolt: 12, box: [-26, 26, 0, 200], z: 20, pierce: true, every: 99 },
  // Godschalk
  bullet: { vx: 42, life: 7, dmg: 13, stagger: 10, push: 2, lift: 0, box: [-24, 24, 46, 68], z: 13, pierce: false, every: 99 },
  beam: { vx: 0, life: 27, follow: true, grow: 3, dmg: 9, stagger: 9, push: 4, lift: 0, box: [44, 250, 40, 74], z: 17, pierce: true, every: 4, last: { at: 23, dmg: 26, push: 17, lift: 8 } },
  skull: { vx: 9, life: 66, homing: 2.4, dmg: 28, stagger: 90, push: 10, lift: 8, box: [-26, 26, 20, 74], z: 18, pierce: false, every: 99, clash: true },
  angel: { vx: 7, life: 130, homing: 3, heal: 45, dmg: 0, stagger: 0, push: 0, lift: 0, box: [-24, 24, 0, 90], z: 20, pierce: false, every: 99 },
  coin: { vx: 11, vy: 6, g: 1, life: 70, dmg: 8, stagger: 20, push: 1, lift: 0, box: [-14, 14, -4, 24], z: 18, pierce: false, every: 99, drops: 'safe' },
  safe: { vx: 0, vy: 0, g: 1.9, life: 60, dmg: 45, stagger: 90, push: 6, lift: 9, box: [-38, 38, 0, 76], z: 26, pierce: true, every: 99 },
};

const darthnox: Character = {
  name: 'DarthNox',
  hp: 500, mp: 500,
  walk: 6, walkZ: 3, run: 10.5, runZ: 1.8,
  jumpV: 16.3, jumpVx: 9, jumpVz: 3.5, dashV: 11, dashVx: 17,
  armor: 0.98,
  // Timed to the drawn clips (src/view/clips.ts). A push of 13 or more sends a victim into the wall from a good distance.
  moves: {
    slash1: { ticks: 14, swing: [3], next: { move: 'slash2', from: 6 },
      drive: [{ from: 2, to: 5, vx: 4 }],
      hits: [{ from: 4, to: 7, box: [0, 80, 4, 86], dmg: 30, stagger: 22, push: 4, stop: 4 }] },
    slash2: { ticks: 14, swing: [3], next: { move: 'slash3', from: 6 },
      drive: [{ from: 2, to: 5, vx: 4 }],
      hits: [{ from: 4, to: 7, box: [0, 80, 14, 100], dmg: 30, stagger: 16, push: 3, stop: 4 }] },
    slash3: { ticks: 24, swing: [5],
      drive: [{ from: 3, to: 7, vx: 7 }],
      hits: [{ from: 6, to: 10, box: [0, 88, 0, 100], dmg: 46, stagger: 80, push: 15, lift: 8, stop: 10 }] },
    runSlash: { ticks: 20, swing: [2], drive: [{ from: 0, to: 8, vx: 11 }],
      hits: [{ from: 3, to: 8, box: [4, 88, 0, 80], dmg: 55, stagger: 80, push: 16, lift: 8, stop: 9 }] },
    airSlash: { ticks: 18, air: true, swing: [3],
      hits: [{ from: 3, to: 9, box: [0, 78, -14, 92], dmg: 40, stagger: 40, push: 5, stop: 4 }] },
    dashSlash: { ticks: 22, air: true, swing: [3],
      hits: [{ from: 3, to: 12, box: [0, 84, -10, 92], dmg: 65, stagger: 80, push: 17, lift: 8, stop: 10 }] },
    // D > A
    crescent: { ticks: 26, mp: 60, swing: [6], shots: [{ at: 8, kind: 'crescent', x: 50, y: 0 }],
      hits: [{ from: 7, to: 10, box: [0, 74, 10, 76], dmg: 30, stagger: 70, push: 9, lift: 7, stop: 4 }] },
    // D > J
    lunge: { ticks: 24, mp: 75, swing: [4], invuln: [4, 14], drive: [{ from: 4, to: 15, vx: 16 }],
      cancel: [{ input: 'DUA', from: 8, to: 20 }],
      hits: [{ from: 4, to: 14, box: [0, 84, 8, 78], z: 22, dmg: 12, stagger: 26, push: 9, every: 3, stop: 2 },
             { from: 15, to: 17, box: [0, 92, 8, 78], z: 22, dmg: 26, stagger: 90, push: 17, lift: 8, stop: 10 }] },
    // D ^ A
    rising: { ticks: 30, mp: 100, swing: [4], invuln: [1, 9], leap: { at: 4, vy: 15, vx: 3 }, air: true,
      hits: [{ from: 3, to: 8, box: [-10, 78, -6, 120], z: 20, dmg: 45, stagger: 90, push: 4, lift: 15, stop: 8 },
             { from: 10, to: 14, box: [-10, 78, -6, 120], z: 20, dmg: 20, stagger: 90, push: 4, lift: 9, every: 6, stop: 3 }] },
    // D v A
    cyclone: { ticks: 36, mp: 75, swing: [5, 11, 17, 22],
      hits: [{ from: 6, to: 21, box: [-76, 80, 0, 84], z: 24, dmg: 11, stagger: 12, push: 1, every: 5, stop: 2 },
             { from: 22, to: 25, box: [-76, 86, 0, 84], z: 24, dmg: 32, stagger: 90, push: 15, lift: 9, stop: 10 }] },
    // D J A
    parry: { ticks: 30, mp: 100, parry: [2, 25], hits: [] },
    counter: { ticks: 26, swing: [2], invuln: [0, 25], drive: [{ from: 1, to: 4, vx: 14 }],
      hits: [{ from: 3, to: 8, box: [0, 100, 0, 90], z: 26, dmg: 75, stagger: 90, push: 18, lift: 9, stop: 12, unblockable: true }] },
  },
  specials: { DFA: 'crescent', DFJ: 'lunge', DUA: 'rising', DDA: 'cyclone', DJA: 'parry' },
};

// Fists and boots; the katana only leaves its scabbard for sword moves. His shadow repeats the big ones.
const kries: Character = {
  name: 'Kries',
  hp: 500, mp: 500,
  walk: 6.4, walkZ: 3.1, run: 10, runZ: 2, step: 15,
  jumpV: 16.3, jumpVx: 9.5, jumpVz: 3.5, dashV: 11, dashVx: 18,
  armor: 1,
  combo: 150,
  moves: {
    // jab, straight, knee, cut, finisher; up + attack in between launches
    slash1: { ticks: 11, swing: [2], next: { move: 'slash2', from: 5 }, up: { move: 'launch', from: 5 }, drive: [{ from: 1, to: 3, vx: 4 }],
      hits: [{ from: 3, to: 5, box: [0, 64, 34, 78], dmg: 15, stagger: 12, push: 3, stop: 3 }] },
    slash2: { ticks: 13, swing: [2], next: { move: 'slash3', from: 6 }, up: { move: 'launch', from: 6 }, drive: [{ from: 1, to: 4, vx: 5 }],
      hits: [{ from: 3, to: 6, box: [0, 68, 34, 78], dmg: 17, stagger: 12, push: 2, stop: 3 }] },
    slash3: { ticks: 15, swing: [2], next: { move: 'slash4', from: 7 }, up: { move: 'launch', from: 7 }, drive: [{ from: 1, to: 4, vx: 6 }],
      hits: [{ from: 4, to: 7, box: [0, 62, 24, 70], dmg: 19, stagger: 12, push: 2, stop: 4 }] },
    slash4: { ticks: 15, swing: [3], sounds: [[1, 'draw']], next: { move: 'slash5', from: 7 }, up: { move: 'launch', from: 7 }, drive: [{ from: 2, to: 5, vx: 5 }],
      hits: [{ from: 3, to: 6, box: [0, 84, 0, 104], dmg: 16, stagger: 8, push: 2, stop: 4 }] },
    slash5: { ticks: 28, swing: [4], sounds: [[24, 'click']], drive: [{ from: 2, to: 6, vx: 6 }],
      hits: [{ from: 5, to: 9, box: [0, 92, 0, 104], dmg: 36, stagger: 90, push: 15, lift: 8, stop: 10 }] },
    launch: { ticks: 27, swing: [4], drive: [{ from: 1, to: 4, vx: 5 }], chase: { move: 'chase', from: 7 },
      hits: [{ from: 5, to: 9, box: [-10, 62, 10, 130], dmg: 22, stagger: 90, push: 3, lift: 16, stop: 6 }] },
    chase: { ticks: 60, air: true, leap: { at: 1, vy: 14, vx: 4 }, next: { move: 'air1', from: 4 }, hits: [] },
    air1: { ticks: 16, air: true, swing: [1], next: { move: 'air2', from: 5 }, hits: [{ from: 2, to: 6, box: [-16, 72, -30, 100], z: 22, dmg: 14, stagger: 90, push: 4, lift: 8, stop: 4, float: 6 }] },
    air2: { ticks: 16, air: true, swing: [1], next: { move: 'air3', from: 5 }, hits: [{ from: 2, to: 6, box: [-16, 72, -30, 100], z: 22, dmg: 14, stagger: 90, push: 4, lift: 8, stop: 4, float: 7 }] },
    air3: { ticks: 30, air: true, swing: [3], hits: [{ from: 4, to: 10, box: [-16, 76, -40, 100], z: 22, dmg: 32, stagger: 90, push: 7, lift: 1, spike: 15, stop: 10 }] },
    // his own kick, drawn by him over Firzen's: turn, leap, and the leg stays out
    runSlash: { ticks: 25, swing: [5], drive: [{ from: 0, to: 6, vx: 13 }, { from: 7, to: 14, vx: 10 }],
      hits: [{ from: 7, to: 14, box: [0, 78, 22, 78], dmg: 54, stagger: 90, push: 19, lift: 7, stop: 11 }] },
    airSlash: { ticks: 20, air: true, swing: [3],
      hits: [{ from: 4, to: 10, box: [-10, 70, 6, 84], dmg: 42, stagger: 62, push: 11, lift: 7, stop: 5 }] },
    dashSlash: { ticks: 22, air: true, swing: [3],
      hits: [{ from: 4, to: 12, box: [-10, 72, 0, 84], dmg: 60, stagger: 90, push: 17, lift: 8, stop: 10 }] },
    // D > A: Draw Cut
    drawcut: { ticks: 30, mp: 50, swing: [6], sounds: [[4, 'draw'], [27, 'click']], shots: [{ at: 7, kind: 'cut', x: 44, y: 0 }],
      hits: [{ from: 6, to: 8, box: [0, 86, 10, 80], dmg: 26, stagger: 14, push: 2, stop: 4 }] },
    // D ^ J or D ^ A: Void Surge, hold the last button to charge; lifts whoever lies on the floor
    surge: { ticks: 34, mp: 75, sounds: [[2, 'draw'], [31, 'click']], charge: { at: 9, levels: [14, 32] },
      shots: [{ at: 11, kind: 'burst', x: 26, y: 0, levels: true, echo: true }], hits: [] },
    // D v A: Severed Space
    severed: { ticks: 40, mp: 150, swing: [6], sounds: [[5, 'draw'], [26, 'click']],
      shots: [{ at: 27, kind: 'sphere', x: 150, y: 0, seek: 450, echo: true }],
      hits: [{ from: 6, to: 8, box: [0, 84, 10, 84], dmg: 18, stagger: 25, push: 4, stop: 4 }] },
    // D > J: Shadow Rush
    rush: { ticks: 34, mp: 75, leaves: 3, swing: [5, 10], sounds: [[4, 'draw'], [31, 'click']], invuln: [4, 15], drive: [{ from: 4, to: 14, vx: 24 }, { from: 15, to: 20, vx: 0 }],
      shots: [{ at: 18, kind: 'rift', x: -125, y: 0 }],
      hits: [{ from: 4, to: 15, box: [-20, 84, 0, 80], z: 24, dmg: 24, stagger: 26, push: 1, stop: 1 }] },
    // D v J: Phantom Flurry
    flurry: { ticks: 40, mp: 100, swing: [4, 9, 14, 20], sounds: [[2, 'draw'], [37, 'click']], drive: [{ from: 3, to: 21, vx: 4.5 }],
      shots: [{ at: 21, kind: 'cross', x: 58, y: 0, echo: true }],
      hits: [{ from: 4, to: 6, box: [0, 86, 0, 92], dmg: 15, stagger: 12, push: 4, stop: 3 },
             { from: 9, to: 11, box: [0, 86, 0, 92], dmg: 15, stagger: 12, push: 4, stop: 3 },
             { from: 14, to: 16, box: [0, 86, 0, 92], dmg: 15, stagger: 12, push: 4, stop: 3 }] },
    // D J A: Swap with the shadow
    swap: { ticks: 16, mp: 25, swap: 4, faces: true, invuln: [0, 11], next: { move: 'slash3', from: 7 }, hits: [] },
  },
  specials: { DFA: 'drawcut', DUJ: 'surge', DUA: 'surge', DDA: 'severed', DFJ: 'rush', DDJ: 'flurry', DJA: 'swap' },
};

// Jester with a bo staff: the fastest, fragile, lives in the air.
const vault: Move = { ticks: 60, mp: 20, air: true, swing: [1], leap: { at: 1, vy: 14, vx: 9 }, next: { move: 'launcher', from: 4 }, cancel: [{ input: 'DDA', from: 3, to: 40 }, { input: 'DJA', from: 3, to: 40 }], hits: [] };
const launcher: Move = { ticks: 20, air: true, swing: [2], leap: { at: 1, vy: 5, vx: 4 }, jump: { move: 'vault2', from: 8 },
  hits: [{ from: 3, to: 9, box: [-14, 88, -34, 90], z: 20, dmg: 26, stagger: 90, push: 4, lift: 13, stop: 5 }] };
const mathilde: Character = {
  name: 'Mathilde',
  hp: 500, mp: 500,
  walk: 7, walkZ: 3.4, run: 13.5, runZ: 2.3, step: 13, tall: 66,
  jumpV: 17, jumpVx: 10, jumpVz: 3.8, dashV: 11, dashVx: 21,
  armor: 1.08,
  moves: {
    slash1: { ticks: 11, swing: [2], next: { move: 'slash2', from: 5 }, drive: [{ from: 1, to: 3, vx: 4 }],
      hits: [{ from: 3, to: 5, box: [0, 76, 12, 75], dmg: 28, stagger: 20, push: 3, stop: 3 }] },
    slash2: { ticks: 11, swing: [2], next: { move: 'slash3', from: 5 }, drive: [{ from: 1, to: 3, vx: 4 }],
      hits: [{ from: 3, to: 5, box: [0, 85, 24, 60], dmg: 28, stagger: 16, push: 3, stop: 3 }] },
    // two kicks: the first keeps him where he is, the second one, with her after-images, sends him up in front of her
    slash3: { ticks: 20, swing: [4], next: { move: 'slash4', from: 8 }, drive: [{ from: 2, to: 6, vx: 5 }],
      hits: [{ from: 5, to: 9, box: [0, 75, 0, 88], dmg: 28, stagger: 12, push: 2, stun: 5, stop: 6 }] },
    slash4: { ticks: 30, settles: 28, once: { push: 16, lift: 6 }, swing: [3], drive: [{ from: 1, to: 5, vx: 5 }], cancel: ['DFJ', 'DDA', 'DFA', 'DJA', 'DUA'].map(input => ({ input, from: 12, to: 30 })), // a special goes on, attack alone comes too late
      hits: [{ from: 5, to: 9, box: [0, 72, 0, 110], dmg: 32, stagger: 90, push: 3, lift: 14, stop: 8 }] },
    runSlash: { ticks: 22, swing: [2], drive: [{ from: 0, to: 9, vx: 13 }],
      hits: [{ from: 3, to: 10, box: [0, 88, 17, 63], dmg: 54, stagger: 90, push: 17, lift: 7, stop: 9 }] },
    airSlash: { ticks: 18, air: true, swing: [3], hits: [{ from: 3, to: 10, box: [-14, 71, -12, 82], dmg: 40, stagger: 44, push: 5, stop: 4 }] },
    dashSlash: { ticks: 20, air: true, swing: [3], hits: [{ from: 3, to: 12, box: [-8, 75, -8, 82], dmg: 52, stagger: 90, push: 17, lift: 8, stop: 9 }] },
    // D > A, then jump, then attack, then jump ...
    extend: { ticks: 30, mp: 50, swing: [5], shots: [{ at: 6, kind: 'pole', x: 0, y: 0 }], jump: { move: 'vault', from: 9 }, hits: [] },
    vault, launcher, vault2: { ...vault, next: { move: 'launcher2', from: 4 } }, launcher2: { ...launcher, jump: undefined },
    // D v A
    whirl: { ticks: 46, mp: 60, swing: [4, 10, 16, 22, 28, 34], drive: [{ from: 3, to: 34, vx: 3.2 }], jump: { move: 'vault', from: 37 },
      hits: [{ from: 4, to: 33, box: [-17, 75, 0, 80], z: 20, dmg: 11, stagger: 7, push: 2, every: 4, stop: 1 },
             { from: 35, to: 39, box: [-8, 78, 0, 94], z: 22, dmg: 34, stagger: 90, push: 5, lift: 14, stop: 9 }] },
    toss: { ticks: 26, mp: 120, swing: [7], shots: [{ at: 9, kind: 'staff', x: 40, y: 0 }], hits: [] },
    twister: { ticks: 34, mp: 160, swing: [4, 10, 16], shots: [{ at: 14, kind: 'tornado', x: 52, y: 0 }], hits: [] },
    double: { ticks: 34, mp: 250, swing: [4, 12], summon: { at: 20, hp: 50, ticks: 420 }, hits: [] },
    // D > J: over backwards with one leg out, up and forward; also under whoever lies there, once per fall
    flipkick: { ticks: 60, mp: 50, air: true, swing: [5, 11], invuln: [2, 8], leap: { at: 4, vy: 12.5, vx: 6.5 },
      hits: [{ from: 5, to: 9, box: [-8, 62, -4, 92], z: 18, dmg: 26, stagger: 90, push: 5, lift: 14, lifts: 14, stop: 6 },
             { from: 11, to: 16, box: [-12, 62, -10, 92], z: 18, dmg: 26, stagger: 90, push: 11, lift: 8, stop: 7 }] },
    // D J A
    dive: { ticks: 60, mp: 40, air: true, swing: [8], leap: { at: 2, vy: 15, vx: 6 }, plunge: { at: 9, vy: -13, vx: 14 },
      hits: [{ from: 9, to: 60, box: [0, 63, -29, 48], z: 18, dmg: 50, stagger: 90, push: 13, lift: 8, stop: 8 }] },
  },
  specials: { DFJ: 'flipkick', DFA: 'extend', DUA: 'toss', DDA: 'whirl', DUJ: 'twister', DDJ: 'double', DJA: 'dive' },
};

// Ninja: stars from afar, the hidden blade up close, and ways to get behind you.
const cod1eh: Character = {
  name: 'Cod1eh',
  hp: 500, mp: 500,
  walk: 6.2, walkZ: 3.2, run: 12.5, runZ: 2.1, step: 12,
  jumpV: 17, jumpVx: 10, jumpVz: 3.6, dashV: 11, dashVx: 20,
  armor: 1.03, combo: 65, far: { move: 'throw1', gap: 92 }, range: [70, 210],
  moves: {
    slash1: { ticks: 11, swing: [2], next: { move: 'slash2', from: 5 }, drive: [{ from: 1, to: 3, vx: 5 }],
      hits: [{ from: 3, to: 5, box: [0, 74, 28, 74], dmg: 26, stagger: 20, push: 3, stop: 3 }] },
    slash2: { ticks: 11, swing: [2], next: { move: 'slash3', from: 5 }, drive: [{ from: 1, to: 3, vx: 5 }],
      hits: [{ from: 3, to: 5, box: [0, 76, 28, 74], dmg: 28, stagger: 14, push: 3, stop: 3 }] },
    slash3: { ticks: 22, swing: [3], drive: [{ from: 2, to: 5, vx: 5 }],
      hits: [{ from: 4, to: 8, box: [0, 82, 0, 112], dmg: 52, stagger: 90, push: 10, lift: 12, stop: 9 }] },
    throw1: { ticks: 15, sounds: [[3, 'throw']], next: { move: 'throw2', from: 7 }, shots: [{ at: 4, kind: 'star', x: 34, y: 0 }], hits: [] },
    throw2: { ticks: 16, sounds: [[3, 'throw']], next: { move: 'throw1', from: 9 }, shots: [{ at: 4, kind: 'star', x: 34, y: 4 }], hits: [] },
    runSlash: { ticks: 24, swing: [2], drive: [{ from: 0, to: 9, vx: 15 }],
      hits: [{ from: 3, to: 11, box: [0, 92, 14, 66], dmg: 50, stagger: 90, push: 17, lift: 7, stop: 9 }] },
    airSlash: { ticks: 18, air: true, swing: [3], hits: [{ from: 3, to: 9, box: [-6, 80, -14, 92], dmg: 36, stagger: 40, push: 5, stop: 4 }] },
    dashSlash: { ticks: 20, air: true, swing: [3], hits: [{ from: 3, to: 12, box: [-6, 84, -10, 92], dmg: 56, stagger: 90, push: 17, lift: 8, stop: 9 }] },
    fan: { ticks: 26, mp: 60, sounds: [[7, 'throw']], shots: [-2.6, 0, 2.6].map(vz => ({ at: 8, kind: 'kunai', x: 36, y: 46, vz })), hits: [] },
    vanish: { ticks: 60, mp: 100, air: true, invuln: [1, 12], leap: { at: 3, vy: 13, vx: -9 }, shots: [{ at: 2, kind: 'smoke', x: 0, y: 0 }], hits: [] },
    ropethrow: { ticks: 32, mp: 60, sounds: [[5, 'throw']], shots: [{ at: 6, kind: 'rope', x: 0, y: 0 }], hits: [] },
    reel: { ticks: 60, reel: 9, hits: [] },
    behind: { ticks: 36, mp: 110, invuln: [6, 17], teleport: 13, swing: [17],
      hits: [{ from: 18, to: 22, box: [0, 84, 14, 74], z: 22, dmg: 42, stagger: 90, push: 15, lift: 8, stop: 10 }] },
    izuna: { ticks: 24, mp: 130, swing: [3], drive: [{ from: 2, to: 7, vx: 6 }], grab: { from: 4, to: 9, box: [0, 58, 0, 90], z: 16, then: 'izunadrop' }, hits: [] },
    izunadrop: { ticks: 90, air: true, carry: 'drop', leap: { at: 2, vy: 21, vx: 3 }, invuln: [0, 60], slam: { dmg: 66, vy: 10 }, hits: [] },
  },
  specials: { DFA: 'fan', DUJ: 'vanish', DDA: 'ropethrow', DDJ: 'behind', DJA: 'izuna' },
};

// Slow, heavy, takes a beating and gives a worse one.
const hammer: Move = { ticks: 40, swing: [12], next: { move: 'hammer2', from: 22 }, drive: [{ from: 8, to: 14, vx: 4 }],
  shots: [{ at: 15, kind: 'quake', x: 70, y: 0 }], hits: [{ from: 13, to: 17, box: [0, 104, 0, 120], z: 20, dmg: 64, stagger: 90, push: 15, lift: 9, stop: 12 }] };
const j4jc3: Character = {
  name: 'J4Jc3',
  hp: 560, mp: 500,
  walk: 4.4, walkZ: 2.4, run: 8.6, runZ: 1.5, step: 8,
  jumpV: 15, jumpVx: 7, jumpVz: 2.8, dashV: 10, dashVx: 14,
  armor: 0.88, tall: 58,
  moves: {
    // slow and heavy: the third one sends them straight up, and jump goes after them for a kick
    slash1: { ticks: 21, swing: [4], next: { move: 'slash2', from: 10 }, drive: [{ from: 3, to: 7, vx: 4 }],
      hits: [{ from: 6, to: 9, box: [0, 62, 16, 66], dmg: 21, stagger: 22, push: 3, stop: 5, stun: 3 }] },
    slash2: { ticks: 24, swing: [5], next: { move: 'slash3', from: 11 }, drive: [{ from: 3, to: 8, vx: 4 }],
      hits: [{ from: 7, to: 10, box: [0, 64, 16, 68], dmg: 27, stagger: 16, push: 3, stop: 6, stun: 5 }] },
    slash3: { ticks: 34, swing: [8], drive: [{ from: 5, to: 10, vx: 5 }], chase: { move: 'follow', from: 11, jump: true },
      hits: [{ from: 10, to: 15, box: [0, 66, 0, 104], dmg: 46, stagger: 90, push: 1.4, lift: 17, stop: 12 }] },
    follow: { ticks: 60, air: true, leap: { at: 1, vy: 15, vx: 3 }, next: { move: 'airSlash', from: 4 }, hits: [] },
    runSlash: { ticks: 26, swing: [2], drive: [{ from: 0, to: 10, vx: 11 }],
      hits: [{ from: 3, to: 12, box: [0, 66, 8, 66], dmg: 58, stagger: 90, push: 18, lift: 8, stop: 11 }] },
    airSlash: { ticks: 20, air: true, swing: [3], hits: [{ from: 3, to: 11, box: [0, 68, 0, 60], dmg: 48, stagger: 90, push: 12, lift: 10, stop: 8 }] },
    dashSlash: { ticks: 24, air: true, swing: [3], hits: [{ from: 3, to: 14, box: [0, 70, 0, 62], dmg: 66, stagger: 90, push: 19, lift: 9, stop: 11 }] },
    headbutt: { ticks: 32, mp: 75, swing: [4], invuln: [3, 8], drive: [{ from: 4, to: 14, vx: 15 }],
      hits: [{ from: 4, to: 15, box: [0, 66, 8, 66], z: 20, dmg: 54, stagger: 90, push: 18, lift: 9, stop: 11 }] },
    thunder: { ticks: 34, mp: 100, shots: [{ at: 13, kind: 'bolt', x: 102, y: 0 }], hits: [] },
    grab: { ticks: 28, mp: 75, swing: [3], drive: [{ from: 2, to: 8, vx: 6 }], grab: { from: 4, to: 10, box: [0, 72, 0, 150], z: 20, then: 'giantswing' }, hits: [] },
    giantswing: { ticks: 52, carry: 'swing', swing: [6, 14, 21, 28, 34], invuln: [0, 40], release: { at: 38, dmg: 46, vx: 23, vy: 9 },
      hits: [{ from: 6, to: 38, box: [-80, 80, 0, 90], z: 26, dmg: 21, stagger: 90, push: 12, lift: 8, stop: 2 }] },
    fire: { ticks: 50, mp: 100, sounds: [[12, 'fire']], shots: [{ at: 13, kind: 'flame', x: 0, y: 0 }], hits: [] },
    hammer: { ...hammer, mp: 100 }, hammer2: { ...hammer, next: { move: 'hammer3', from: 22 } }, hammer3: { ...hammer, next: undefined },
    guard: { ticks: 34, mp: 150, sounds: [[6, 'whistle']], shots: [{ at: 14, kind: 'guard', x: -300, y: 0 }], hits: [] },
  },
  specials: { DFA: 'headbutt', DDA: 'thunder', DUA: 'grab', DFJ: 'fire', DDJ: 'hammer', DJA: 'guard' },
};

// Tuxedo, gold chains and a pistol: keeps his distance and keeps his friends alive.
const godschalk: Character = {
  name: 'Godschalk',
  hp: 500, mp: 500,
  walk: 5.6, walkZ: 3, run: 10.5, runZ: 1.8, step: 10,
  jumpV: 16.3, jumpVx: 9, jumpVz: 3.4, dashV: 11, dashVx: 17,
  armor: 0.94, far: { move: 'shoot', gap: 78 }, magazine: 5, range: [120, 270],
  moves: {
    shoot: { ticks: 14, next: { move: 'shoot', from: 7 }, shots: [{ at: 2, kind: 'bullet', x: 62, y: 0 }], hits: [] },
    slash1: { ticks: 11, swing: [2], next: { move: 'slash2', from: 5 }, drive: [{ from: 1, to: 3, vx: 4 }],
      hits: [{ from: 3, to: 5, box: [0, 58, 28, 78], dmg: 24, stagger: 20, push: 3, stop: 3 }] },
    slash2: { ticks: 12, swing: [2], next: { move: 'slash3', from: 6 }, drive: [{ from: 1, to: 4, vx: 4 }],
      hits: [{ from: 3, to: 6, box: [0, 70, 30, 78], dmg: 28, stagger: 14, push: 3, stop: 4 }] },
    slash3: { ticks: 22, swing: [5], drive: [{ from: 3, to: 7, vx: 5 }],
      hits: [{ from: 6, to: 10, box: [0, 74, 0, 104], dmg: 50, stagger: 90, push: 15, lift: 8, stop: 9 }] },
    runSlash: { ticks: 27, swing: [2], drive: [{ from: 0, to: 14, vx: 12 }], // a slide along the ground
      hits: [{ from: 4, to: 15, box: [0, 74, 0, 34], dmg: 48, stagger: 90, push: 17, lift: 8, stop: 9 }] },
    airSlash: { ticks: 20, air: true, swing: [3], hits: [{ from: 3, to: 11, box: [0, 78, 0, 74], dmg: 38, stagger: 62, push: 11, lift: 7, stop: 5 }] },
    dashSlash: { ticks: 22, air: true, swing: [3], hits: [{ from: 3, to: 13, box: [0, 80, 0, 76], dmg: 54, stagger: 90, push: 17, lift: 8, stop: 9 }] },
    laser: { ticks: 59, mp: 170, shots: [{ at: 24, kind: 'beam', x: 0, y: 0 }], hits: [] },
    chasers: { ticks: 32, mp: 200, shots: [0, 1, 2, 3, 4, 5].map(nth => ({ at: 5 + nth * 3, kind: 'skull', x: 30, y: 26, vz: nth % 2 ? 3 : -3, nth })), hits: [] },
    // D > J: over the hip and flat on the ground
    hipgrab: { ticks: 26, mp: 70, swing: [3], drive: [{ from: 2, to: 7, vx: 5 }], grab: { from: 4, to: 9, box: [0, 50, 0, 85], z: 16, then: 'hipthrow' }, hits: [] },
    hipthrow: { ticks: 38, carry: 'hip', invuln: [0, 18], swing: [8], sounds: [[17, 'slam']], release: { at: 17, dmg: 62, vx: 7, vy: 8 }, hits: [] },
    milk: { ticks: 46, mp: 150, heal: { at: 28, hp: 90 }, hits: [] },
    angels: { ticks: 38, mp: 240, shots: [10, 15, 20].map((at, i) => ({ at, kind: 'angel', x: [-20, 20, 0][i], y: 40, vz: [-3, 3, 0][i] })), hits: [] },
    coin: { ticks: 26, mp: 60, shots: [{ at: 7, kind: 'coin', x: 30, y: 52 }], hits: [] },
    spin: { ticks: 36, mp: 150, swing: [6, 14, 22], shots: [7, 14, 21].flatMap(at => [false, true].flatMap(back => [-4, 0, 4].map(vz => ({ at, kind: 'bullet', x: 44, y: 0, vz, back })))), hits: [] },
  },
  specials: { DFA: 'laser', DUA: 'chasers', DFJ: 'hipgrab', DDA: 'milk', DUJ: 'angels', DDJ: 'coin', DJA: 'spin' },
};

// Gentleman boxer who also wrestles: no shots at all, but he breaks other people's and his grabs keep a combo going.
const sjo: Character = {
  name: 'SJO',
  hp: 540, mp: 500,
  walk: 6.2, walkZ: 3.1, run: 11.4, runZ: 1.9, step: 12,
  jumpV: 16.3, jumpVx: 9, jumpVz: 3.4, dashV: 11, dashVx: 18,
  armor: 0.98, combo: 90,
  moves: {
    // jab, cross, body hook, uppercut
    slash1: { ticks: 10, swing: [2], next: { move: 'slash2', from: 5 }, drive: [{ from: 1, to: 3, vx: 4 }],
      hits: [{ from: 3, to: 5, box: [0, 72, 40, 78], dmg: 19, stagger: 12, push: 3, stop: 3 }] },
    slash2: { ticks: 13, swing: [2], next: { move: 'slash3', from: 6 }, drive: [{ from: 1, to: 4, vx: 5 }],
      hits: [{ from: 3, to: 6, box: [0, 78, 40, 78], dmg: 23, stagger: 12, push: 2, stop: 4 }] },
    slash3: { ticks: 15, swing: [3], next: { move: 'slash4', from: 7 }, drive: [{ from: 2, to: 4, vx: 5 }],
      hits: [{ from: 4, to: 7, box: [0, 66, 16, 64], dmg: 25, stagger: 14, push: 2, stop: 5 }] },
    slash4: { ticks: 26, swing: [4], drive: [{ from: 2, to: 6, vx: 5 }],
      hits: [{ from: 5, to: 9, box: [0, 66, 10, 118], dmg: 39, stagger: 90, push: 4, lift: 14, stop: 9 }] },
    runSlash: { ticks: 24, swing: [2], drive: [{ from: 0, to: 10, vx: 13 }],
      hits: [{ from: 3, to: 11, box: [0, 62, 8, 76], dmg: 57, stagger: 90, push: 17, lift: 7, stop: 10 }] },
    airSlash: { ticks: 20, air: true, swing: [3],
      hits: [{ from: 4, to: 10, box: [0, 74, -10, 84], dmg: 44, stagger: 60, push: 9, lift: 6, stop: 5 }] },
    dashSlash: { ticks: 22, air: true, swing: [3],
      hits: [{ from: 4, to: 12, box: [0, 76, -10, 84], dmg: 62, stagger: 90, push: 17, lift: 8, stop: 10 }] },
    // D > A: Mach Punch
    mach: { ticks: 36, mp: 100, sounds: [[6, 'mach']], drive: [{ from: 6, to: 14, vx: 23 }, { from: 15, to: 18, vx: 5 }], shatters: [4, 18],
      hits: [{ from: 6, to: 16, box: [0, 88, 24, 84], z: 18, dmg: 62, stagger: 90, push: 18, lift: 7, stop: 11 }] },
    // D v A: Tiger Knee, attack again for another one
    // the hit box is his knee and body, not the air around him
    tiger: { ticks: 60, mp: 80, air: true, swing: [3], invuln: [1, 5], leap: { at: 3, vy: 12.5, vx: 7.5, on: true }, next: { move: 'tiger2', from: 11, pays: true },
      hits: [{ from: 3, to: 15, box: [-8, 30, -4, 98], z: 14, dmg: 43, stagger: 90, push: 4.5, lift: 13.5, stop: 6 }] },
    tiger2: { ticks: 60, mp: 80, air: true, swing: [3], invuln: [1, 5], leap: { at: 3, vy: 12.5, vx: 5, on: true },
      hits: [{ from: 3, to: 15, box: [-8, 30, -4, 98], z: 14, dmg: 43, stagger: 90, push: 6, lift: 12, stop: 8 }] },
    // D ^ A: straight up with him, and then whatever you like
    heave: { ticks: 26, mp: 70, swing: [3], drive: [{ from: 2, to: 6, vx: 3 }], grab: { from: 4, to: 8, box: [0, 40, 0, 90], z: 13, then: 'heaveup' }, hits: [] },
    heaveup: { ticks: 30, carry: 'lift', invuln: [0, 14], swing: [11], release: { at: 14, dmg: 37, vx: 1.5, vy: 16 },
      cancel: ['DDA', 'DFA', 'DDJ', 'DJA'].map(input => ({ input, from: 15, to: 30 })), hits: [] },
    // D > J: takedown, then fists; leaves him on the floor, nothing follows
    takedown: { ticks: 30, mp: 90, swing: [3], drive: [{ from: 3, to: 13, vx: 13 }], grab: { from: 4, to: 14, box: [0, 52, 0, 70], z: 16, then: 'pound' }, hits: [] },
    pound: { ticks: 45, carry: 'mount', invuln: [0, 8], swing: [8, 14, 20, 26, 34], pounds: { at: [9, 15, 21, 27], dmg: 14 }, release: { at: 35, dmg: 30, vx: 4, vy: 5 }, hits: [] },
    // D v J: Turn Punch, hold jump to wind up
    turn: { ticks: 42, mp: 90, swing: [16], charge: { at: 11, levels: [18, 40], jump: true, boost: 2, blast: 1.6 }, drive: [{ from: 13, to: 19, vx: 11 }],
      hits: [{ from: 17, to: 22, box: [0, 88, 20, 92], z: 20, dmg: 55, stagger: 90, push: 20, lift: 8, stop: 13 }] },
    // D J A: slips every blow, then answers
    sway: { ticks: 48, mp: 80, invuln: [1, 17], swing: [15, 19, 23, 27, 32], drive: [{ from: 1, to: 6, vx: -4 }, { from: 13, to: 32, vx: 5 }],
      hits: [...[16, 20, 24, 28].map(from => ({ from, to: from + 2, box: [0, 78, 34, 80] as [number, number, number, number], z: 20, dmg: 12, stagger: 11, push: 3, stop: 2 })),
        { from: 33, to: 36, box: [0, 84, 24, 84], z: 20, dmg: 33, stagger: 90, push: 16, lift: 8, stop: 9 }] },
  },
  specials: { DFA: 'mach', DDA: 'tiger', DUA: 'heave', DFJ: 'takedown', DDJ: 'turn', DJA: 'sway' },
};

// Tall wandering gardener. The shovel reaches far and is slow; the garden does the rest.
const jeth: Character = {
  name: 'Jeth',
  hp: 500, mp: 500,
  walk: 5.7, walkZ: 2.9, run: 10.2, runZ: 1.8, tall: 88,
  jumpV: 16.3, jumpVx: 9, jumpVz: 3.4, dashV: 11, dashVx: 17,
  armor: 0.9,
  moves: {
    slash1: { ticks: 14, swing: [2], next: { move: 'slash2', from: 6 }, drive: [{ from: 2, to: 4, vx: 3 }],
      hits: [{ from: 3, to: 6, box: [0, 98, 26, 78], z: 17, dmg: 27, stagger: 20, push: 4, stop: 4 }] },
    slash2: { ticks: 15, swing: [3], next: { move: 'slash3', from: 7 }, drive: [{ from: 2, to: 5, vx: 4 }],
      hits: [{ from: 4, to: 7, box: [0, 92, 30, 96], z: 17, dmg: 30, stagger: 16, push: 2, stop: 4 }] },
    slash3: { ticks: 27, swing: [5], drive: [{ from: 3, to: 7, vx: 6 }],
      hits: [{ from: 7, to: 10, box: [0, 92, 0, 112], z: 18, dmg: 48, stagger: 90, push: 12, lift: 9, stop: 10 }] },
    // ploughs him up
    runSlash: { ticks: 26, swing: [2], drive: [{ from: 0, to: 11, vx: 11.5 }],
      hits: [{ from: 3, to: 12, box: [0, 86, 0, 56], dmg: 46, stagger: 90, push: 8, lift: 12, stop: 8 }] },
    airSlash: { ticks: 21, air: true, swing: [3],
      hits: [{ from: 4, to: 10, box: [0, 88, -14, 92], dmg: 42, stagger: 50, push: 7, stop: 5 }] },
    dashSlash: { ticks: 23, air: true, swing: [3],
      hits: [{ from: 4, to: 12, box: [0, 90, -14, 92], dmg: 60, stagger: 90, push: 16, lift: 8, stop: 10 }] },
    // D > A: out of the ground and gone
    carrot: { ticks: 26, mp: 40, sounds: [[6, 'pull']], swing: [13], shots: [{ at: 14, kind: 'carrot', third: 'bigcarrot', x: 44, y: 0 }], hits: [] },
    // D > J: a line of soil, and a vine at the end of it
    furrow: { ticks: 28, mp: 90, sounds: [[9, 'dig']], shots: [{ at: 11, kind: 'soil', x: 46, y: 0 }],
      hits: [{ from: 7, to: 10, box: [10, 64, 0, 70], dmg: 14, stagger: 24, push: 2, stop: 3 }] },
    // D ^ A
    scoop: { ticks: 32, mp: 70, swing: [6], invuln: [2, 7], drive: [{ from: 4, to: 8, vx: 5 }],
      hits: [{ from: 7, to: 12, box: [-14, 88, 0, 132], z: 19, dmg: 44, stagger: 90, push: 4, lift: 16, stop: 9 }] },
    // D v A
    lariat: { ticks: 46, mp: 80, swing: [5, 12, 19, 26, 32], slips: [2, 38], steer: 4,
      hits: [{ from: 6, to: 30, box: [-84, 84, 24, 92], z: 24, dmg: 11, stagger: 12, push: 1, every: 7, stop: 2 },
             { from: 32, to: 36, box: [-86, 88, 20, 92], z: 24, dmg: 30, stagger: 90, push: 15, lift: 9, stop: 10 }] },
    // D v J
    friend: { ticks: 27, mp: 110, sounds: [[12, 'whistle']], shots: [{ at: 14, kind: 'bug', x: 36, y: 0 }], hits: [] },
  },
  specials: { DFA: 'carrot', DFJ: 'furrow', DUA: 'scoop', DDA: 'lariat', DDJ: 'friend' },
};

// A quarryman in a mining suit. The slowest and the hardest to bring down; the ground fights with him.
const cragg: Character = {
  name: 'CraggHack',
  hp: 650, mp: 500, grit: 39,
  walk: 4.46, walkZ: 2.38, run: 8.36, runZ: 1.42, step: 9, tall: 94,
  jumpV: 15, jumpVx: 7.5, jumpVz: 2.9, dashV: 10, dashVx: 15,
  armor: 0.9,
  moves: {
    // slow to start and slow to end the string, but whoever is hit stays in it, and he is free again in time to go on
    slash1: { ticks: 18, swing: [6], next: { move: 'slash2', from: 10 }, drive: [{ from: 4, to: 8, vx: 5 }],
      hits: [{ from: 7, to: 10, box: [0, 80, 34, 88], dmg: 24, stagger: 22, push: 4, stun: 3, stop: 4 }] },
    slash2: { ticks: 16, swing: [4], next: { move: 'slash3', from: 7 }, drive: [{ from: 3, to: 6, vx: 5 }],
      hits: [{ from: 5, to: 8, box: [0, 82, 34, 88], dmg: 27, stagger: 16, push: 3, stun: 7, stop: 4 }] },
    slash3: { ticks: 21, swing: [9], drive: [{ from: 6, to: 11, vx: 5 }],
      hits: [{ from: 11, to: 14, box: [0, 84, 0, 120], z: 20, dmg: 49, stagger: 90, push: 5, lift: 13, stop: 7 }] },
    runSlash: { ticks: 30, swing: [4], drive: [{ from: 0, to: 11, vx: 11 }],
      hits: [{ from: 5, to: 12, box: [0, 92, 20, 84], dmg: 54, stagger: 90, push: 17, lift: 8, stop: 11 }] },
    // belly first
    airSlash: { ticks: 30, air: true, swing: [3],
      hits: [{ from: 4, to: 24, box: [-34, 50, -10, 60], z: 20, dmg: 46, stagger: 90, push: 8, lift: 7, stop: 8 }] },
    dashSlash: { ticks: 32, air: true, swing: [3],
      hits: [{ from: 4, to: 26, box: [-34, 52, -10, 60], z: 20, dmg: 62, stagger: 90, push: 16, lift: 8, stop: 11 }] },
    // D v A
    stomp: { ticks: 32, mp: 70, swing: [9], shots: [{ at: 13, kind: 'tremor', x: 8, y: 0 }], hits: [] },
    // D ^ A
    hornup: { ticks: 21, mp: 70, swing: [11], invuln: [6, 13], drive: [{ from: 8, to: 13, vx: 6 }],
      hits: [{ from: 12, to: 16, box: [-10, 84, 0, 142], z: 20, dmg: 41, stagger: 90, push: 4, lift: 17, stop: 6 }] },
    // D > A: not far, but whoever stands in the way goes into the wall
    ram: { ticks: 40, mp: 90, swing: [8], drive: [{ from: 8, to: 13, vx: 13 }],
      hits: [{ from: 9, to: 16, box: [0, 92, 10, 90], z: 20, dmg: 60, stagger: 90, push: 23, lift: 8, stop: 13 }] },
    // D ^ J: up with him, and down on top of him
    skygrab: { ticks: 32, most: 2, mp: 110, swing: [4], drive: [{ from: 3, to: 9, vx: 7 }], grab: { from: 5, to: 11, box: [0, 60, 0, 95], z: 17, then: 'skydrop' }, hits: [] },
    skydrop: { ticks: 90, air: true, carry: 'hug', leap: { at: 7, vy: 20, vx: 4 }, invuln: [0, 70], slam: { dmg: 80, vy: 9 }, hits: [] },
    // D v J
    pillar: { ticks: 30, mp: 80, sounds: [[5, 'dig']], raises: { at: 11, x: 135 }, hits: [] },
    // D > J
    shield: { ticks: 26, mp: 70, sounds: [[4, 'dig']], shields: { at: 9, ticks: 150, shots: 4 },
      hits: [{ from: 9, to: 12, box: [0, 72, 0, 90], dmg: 14, stagger: 30, push: 9, stop: 4 }] },
    // D J A, with half his health or less
    shed: { ticks: 40, needs: 0.5, invuln: [0, 40], sounds: [[2, 'roar']], shots: [{ at: 23, kind: 'plates', x: 0, y: 0 }], becomes: { at: 24, char: 'craggex', move: 'awake' }, hits: [] },
  },
  specials: { DFA: 'ram', DDA: 'stomp', DUA: 'hornup', DUJ: 'skygrab', DDJ: 'pillar', DFJ: 'shield', DJA: 'shed' },
};

// The same man without the suit: fast, furious, and nothing left that softens a blow.
const craggex: Character = {
  name: 'Cragg EX', form: 'cragg',
  hp: 650, mp: 500,
  walk: 6.5, walkZ: 3.3, run: 12.5, runZ: 2.1, step: 13, tall: 84,
  jumpV: 17, jumpVx: 10, jumpVz: 3.7, dashV: 11, dashVx: 19,
  armor: 1.04,
  moves: {
    awake: { ticks: 30, invuln: [0, 26], sounds: [[3, 'roar']], hits: [] },
    slash1: { ticks: 11, swing: [2], next: { move: 'slash2', from: 5 }, drive: [{ from: 1, to: 3, vx: 5 }],
      hits: [{ from: 3, to: 5, box: [0, 76, 34, 80], dmg: 29, stagger: 16, push: 3, stop: 3 }] },
    slash2: { ticks: 12, swing: [2], next: { move: 'slash3', from: 6 }, drive: [{ from: 1, to: 4, vx: 5 }],
      hits: [{ from: 3, to: 6, box: [0, 80, 34, 80], dmg: 31, stagger: 13, push: 3, stop: 3 }] },
    slash3: { ticks: 15, swing: [2], next: { move: 'slash4', from: 8 }, drive: [{ from: 2, to: 5, vx: 5 }],
      hits: [{ from: 4, to: 7, box: [0, 76, 30, 86], dmg: 34, stagger: 12, push: 3, stop: 4 }] },
    slash4: { ticks: 25, swing: [5], drive: [{ from: 4, to: 8, vx: 6 }],
      hits: [{ from: 6, to: 10, box: [0, 72, 20, 92], dmg: 58, stagger: 90, push: 15, lift: 8, stop: 11 }] },
    runSlash: { ticks: 25, swing: [3], drive: [{ from: 0, to: 10, vx: 14 }],
      hits: [{ from: 4, to: 11, box: [0, 84, 20, 84], dmg: 65, stagger: 90, push: 18, lift: 8, stop: 10 }] },
    airSlash: { ticks: 20, air: true, swing: [3],
      hits: [{ from: 3, to: 11, box: [-8, 72, -14, 80], dmg: 50, stagger: 60, push: 8, lift: 6, stop: 5 }] },
    dashSlash: { ticks: 22, air: true, swing: [3],
      hits: [{ from: 3, to: 13, box: [-8, 76, -14, 80], dmg: 72, stagger: 90, push: 17, lift: 8, stop: 10 }] },
    // D > A: head down, straight through
    rush: { ticks: 36, mp: 80, swing: [4, 10, 16], drive: [{ from: 3, to: 18, vx: 15 }],
      hits: [{ from: 4, to: 15, box: [0, 80, 10, 86], z: 20, dmg: 16, stagger: 14, push: 13, every: 4, stop: 2 },
             { from: 17, to: 21, box: [0, 92, 10, 86], z: 20, dmg: 45, stagger: 90, push: 20, lift: 8, stop: 11 }] },
    // D v A: a crack runs away from his fist and takes the victim along
    fault: { ticks: 32, mp: 80, swing: [7], shots: [...[0, 1, 2, 3, 4, 5].map(i => ({ at: 11 + i * 3, kind: 'spike', x: 52 + i * 30, y: 0 })), { at: 29, kind: 'spikeup', x: 236, y: 0 }], hits: [] },
    // D ^ A
    landslide: { ticks: 40, mp: 80, air: true, next: { move: 'leggrab', from: 10 }, swing: [5], invuln: [2, 9], leap: { at: 6, vy: 14.5, vx: 4 },
      hits: [{ from: 5, to: 9, box: [-8, 74, -6, 124], z: 20, dmg: 45, stagger: 90, push: 4, lift: 16, stop: 7 },
             { from: 12, to: 16, box: [-10, 78, -6, 124], z: 20, dmg: 30, stagger: 90, push: 6, lift: 9, stop: 5 }] },
    // attack on the way up: by the leg, and down with him
    leggrab: { ticks: 40, air: true, most: 1, swing: [1], grab: { from: 1, to: 9, box: [-24, 74, -40, 120], z: 20, then: 'legslam' }, hits: [] },
    legslam: { ticks: 60, air: true, carry: 'leg', invuln: [0, 30], swing: [6], leap: { at: 1, vy: 7, vx: 2, on: true }, plunge: { at: 11, vy: -19, vx: 3 }, slam: { dmg: 56, vy: 9 }, hits: [] },
    // D > J: also under whoever lies there
    meteor: { ticks: 60, mp: 90, air: true, swing: [12], leap: { at: 3, vy: 16, vx: 7 }, plunge: { at: 13, vy: -17, vx: 11 }, lands: { at: 0, kind: 'crater', x: 14, y: 0 },
      hits: [{ from: 13, to: 60, box: [0, 58, -20, 60], z: 18, dmg: 32, stagger: 90, push: 5, lift: 5, stop: 4 }] },
    // D v J: tears a piece out of the street
    boulder: { ticks: 38, mp: 90, sounds: [[6, 'dig']], swing: [19], shots: [{ at: 21, kind: 'boulder', x: 34, y: 78 }], hits: [] },
    // D ^ J: over his head and onto the street behind him
    suplex: { ticks: 28, mp: 100, swing: [3], drive: [{ from: 2, to: 8, vx: 7 }], grab: { from: 4, to: 10, box: [0, 56, 0, 90], z: 17, then: 'suplexed' }, hits: [] },
    suplexed: { ticks: 40, carry: 'over', invuln: [0, 22], swing: [9], sounds: [[18, 'slam']], release: { at: 18, dmg: 85, vx: 8, vy: 9, back: true }, hits: [] },
  },
  specials: { DFA: 'rush', DDA: 'fault', DUA: 'landslide', DFJ: 'meteor', DDJ: 'boulder', DUJ: 'suplex' },
};

// The enemies of stage 1. Purple bandana, black EVS shirt, white trousers: Bandit and Hunter of the mod.
const thug = { jumpV: 16, jumpVx: 7, jumpVz: 3, dashV: 10, dashVx: 14, armor: 1, specials: {}, mp: 100, grunt: true };
const evsfan: Character = {
  ...thug, name: 'EVS Fanboy', hp: 100, walk: 3.6, walkZ: 2, run: 8.4, runZ: 1.4,
  moves: {
    slash1: { ticks: 18, swing: [4], next: { move: 'slash2', from: 9 }, drive: [{ from: 3, to: 5, vx: 3 }], hits: [{ from: 5, to: 7, box: [0, 62, 40, 78], dmg: 10, stagger: 16, push: 3, stop: 3 }] },
    slash2: { ticks: 20, swing: [5], next: { move: 'slash3', from: 11 }, drive: [{ from: 3, to: 6, vx: 4 }], hits: [{ from: 6, to: 8, box: [0, 66, 40, 78], dmg: 12, stagger: 18, push: 4, stop: 4 }] },
    slash3: { ticks: 36, swing: [13], drive: [{ from: 10, to: 16, vx: 7 }], hits: [{ from: 14, to: 18, box: [0, 74, 34, 82], dmg: 22, stagger: 90, push: 14, lift: 7, stop: 8 }] },
    runSlash: { ticks: 32, swing: [7], drive: [{ from: 0, to: 11, vx: 9 }], hits: [{ from: 8, to: 12, box: [0, 74, 34, 82], dmg: 20, stagger: 90, push: 14, lift: 7, stop: 8 }] },
    airSlash: { ticks: 22, air: true, swing: [5], hits: [{ from: 6, to: 13, box: [0, 70, 0, 70], dmg: 19, stagger: 50, push: 9, lift: 6, stop: 5 }] },
    dashSlash: { ticks: 24, air: true, swing: [5], hits: [{ from: 6, to: 14, box: [0, 72, 0, 70], dmg: 24, stagger: 90, push: 13, lift: 7, stop: 7 }] },
  },
};
const evshunt: Character = {
  ...thug, name: 'EVS Hunter', hp: 85, walk: 3.8, walkZ: 2.2, run: 9, runZ: 1.4, far: { move: 'shoot', gap: 70 }, range: [150, 270],
  moves: {
    shoot: { ticks: 46, shots: [{ at: 28, kind: 'arrow', x: 46, y: 0 }], hits: [] },
    slash1: { ticks: 26, swing: [6], drive: [{ from: 5, to: 8, vx: 3 }], hits: [{ from: 8, to: 12, box: [0, 74, 36, 80], dmg: 14, stagger: 40, push: 9, stop: 4 }] },
    runSlash: { ticks: 26, swing: [5], drive: [{ from: 0, to: 8, vx: 9 }], hits: [{ from: 7, to: 12, box: [0, 76, 30, 80], dmg: 21, stagger: 90, push: 12, lift: 7, stop: 7 }] },
    airSlash: { ticks: 20, air: true, swing: [3], hits: [{ from: 4, to: 12, box: [0, 74, 0, 70], dmg: 18, stagger: 50, push: 9, lift: 6, stop: 5 }] },
    dashSlash: { ticks: 22, air: true, swing: [3], hits: [{ from: 4, to: 13, box: [0, 74, 0, 70], dmg: 21, stagger: 90, push: 12, lift: 7, stop: 7 }] },
  },
};

// The boss of 1-1: beard, purple EVS shirt and a sword as long as he is tall.
const ironhide: Character = { // the wall: slow, heavy, and every blow counts. Takes less than anybody else
  ...thug, name: 'Ironhide', boss: true, hp: 860, mp: 300, walk: 3.5, walkZ: 2.2, run: 8.6, runZ: 1.5, tall: 90, armor: 0.82,
  moves: {
    slash1: { ticks: 24, swing: [5], next: { move: 'slash2', from: 11 }, drive: [{ from: 3, to: 8, vx: 5 }], hits: [{ from: 6, to: 9, box: [-10, 84, 20, 90], z: 20, dmg: 23, stagger: 26, push: 3, stop: 6 }] },
    slash2: { ticks: 26, swing: [4], next: { move: 'slash3', from: 10 }, drive: [{ from: 2, to: 8, vx: 8 }], hits: [{ from: 5, to: 9, box: [0, 62, 14, 84], z: 19, dmg: 22, stagger: 28, push: 2, stun: 5, stop: 7 }] }, // a bare fist from the shoulder
    slash3: { ticks: 36, swing: [7], sounds: [[9, 'slam']], drive: [{ from: 4, to: 8, vx: 6 }], hits: [{ from: 8, to: 13, box: [0, 84, 0, 120], z: 20, dmg: 42, stagger: 90, push: 15, lift: 9, stop: 13 }] },
    follow: { ticks: 60, air: true, leap: { at: 1, vy: 14, vx: 3 }, next: { move: 'air1', from: 4 }, hits: [] },
    air1: { ticks: 30, air: true, swing: [3], hits: [{ from: 5, to: 11, box: [-6, 76, -30, 104], z: 22, dmg: 36, stagger: 90, push: 5, lift: 1, spike: 17, stop: 12 }] }, // splits him down to the street
    runSlash: { ticks: 38, swing: [9], drive: [{ from: 0, to: 16, vx: 12 }], hits: [{ from: 5, to: 17, box: [-28, 84, 40, 90], z: 16, dmg: 34, stagger: 90, push: 16, lift: 7, stop: 9 }] },
    airSlash: { ticks: 24, air: true, swing: [5], hits: [{ from: 6, to: 14, box: [0, 76, -10, 80], dmg: 31, stagger: 90, push: 11, lift: 7, stop: 7 }] },
    dashSlash: { ticks: 24, air: true, swing: [5], hits: [{ from: 6, to: 14, box: [0, 76, -10, 80], dmg: 34, stagger: 90, push: 13, lift: 7, stop: 7 }] },
    waves: { ticks: 56, mp: 70, swing: [27], sounds: [[10, 'draw']], shots: [{ at: 30, kind: 'edge', x: 70, y: 0, vz: -2.7 }, { at: 30, kind: 'edge', x: 70, y: 0, vz: 2.7 }], hits: [{ from: 28, to: 32, box: [0, 66, 0, 120], z: 20, dmg: 37, stagger: 90, push: 13, lift: 8, stop: 9 }] },
    rise: { ticks: 34, mp: 50, swing: [8], once: { push: 13, lift: 7 }, chase: { move: 'follow', from: 13, jump: true }, drive: [{ from: 5, to: 9, vx: 5 }], hits: [{ from: 9, to: 14, box: [-10, 72, 0, 160], z: 20, dmg: 34, stagger: 90, push: 2.6, lift: 17, stop: 10 }] },
    charge: { ticks: 48, mp: 60, swing: [17], drive: [{ from: 16, to: 26, vx: 17 }], hits: [{ from: 17, to: 27, box: [0, 84, 40, 90], z: 18, dmg: 39, stagger: 90, push: 18, lift: 8, stop: 11 }] },
    roar: { ticks: 44, mp: 90, invuln: [0, 22], shots: [{ at: 18, kind: 'roar', x: 0, y: 0 }], hits: [] },
  },
  specials: { DFA: 'waves', DUA: 'rise', DFJ: 'charge', DDA: 'roar' },
};

// The other four chiefs. Each has his own string, a launcher, and something for whoever is up in the air (jump after the launcher lands).
const chief = { ...thug, boss: true };
const lunges = (k: number): Record<string, Move> => ({
  runSlash: { ticks: 30, swing: [5], drive: [{ from: 0, to: 12, vx: 12 }], hits: [{ from: 4, to: 13, box: [-24, 77, 26, 96], z: 17, dmg: 31 * k, stagger: 90, push: 16, lift: 7, stop: 9 }] },
  airSlash: { ticks: 24, air: true, swing: [3], hits: [{ from: 4, to: 13, box: [0, 60, -6, 74], dmg: 27 * k, stagger: 90, push: 11, lift: 7, stop: 7 }] },
  dashSlash: { ticks: 24, air: true, swing: [3], hits: [{ from: 4, to: 14, box: [0, 60, -6, 74], dmg: 31 * k, stagger: 90, push: 14, lift: 7, stop: 7 }] },
  follow: { ticks: 60, air: true, leap: { at: 1, vy: 15, vx: 3 }, next: { move: 'air1', from: 4 }, hits: [] },
  air1: { ticks: 22, air: true, swing: [1], next: { move: 'air2', from: 7 }, hits: [{ from: 3, to: 8, box: [-10, 60, -28, 100], z: 22, dmg: 19 * k, stagger: 90, push: 3, lift: 9, stop: 5, float: 7.5 }] },
  air2: { ticks: 32, air: true, swing: [3], hits: [{ from: 5, to: 11, box: [-10, 52, -36, 96], z: 22, dmg: 30 * k, stagger: 90, push: 7, lift: 1, spike: 15, stop: 10 }] },
});
// 1-2: the ice specialist. The third blow is frost: whoever takes it is slow for a while, and slow people do not get away from the icicles.
const urrbot: Character = {
  ...chief, walk: 4, walkZ: 2.4, run: 9.4, runZ: 1.7, name: 'Urrbot', hp: 760, mp: 340,
  moves: {
    ...lunges(0.95),
    slash1: { ticks: 16, swing: [2], next: { move: 'slash2', from: 7 }, drive: [{ from: 1, to: 5, vx: 4 }], hits: [{ from: 4, to: 6, box: [0, 50, 34, 86], z: 17, dmg: 15, stagger: 18, push: 3, stop: 4 }] },
    slash2: { ticks: 20, swing: [3], next: { move: 'slash3', from: 9 }, drive: [{ from: 2, to: 6, vx: 5 }], hits: [{ from: 5, to: 8, box: [0, 80, 0, 44], z: 18, dmg: 17, stagger: 24, push: 2, stop: 5 }] }, // sweeps his feet
    slash3: { ticks: 28, swing: [5], drive: [{ from: 4, to: 8, vx: 6 }], shots: [{ at: 7, kind: 'frostpuff', x: 62, y: 0 }], hits: [{ from: 7, to: 11, box: [0, 66, 24, 92], z: 19, dmg: 28, stagger: 90, push: 12, lift: 7, chill: 60, stop: 10 }] },
    ball: { ticks: 34, mp: 50, sounds: [[6, 'draw']], swing: [13], shots: [{ at: 14, kind: 'iceball', x: 44, y: 0 }], hits: [] },
    icicles: { ticks: 48, mp: 90, sounds: [[5, 'draw']], swing: [16], hits: [{ from: 17, to: 20, box: [0, 48, 0, 70], z: 20, dmg: 26, stagger: 90, push: 4, lift: 10, stop: 5 }],
      shots: [{ at: 20, kind: 'icicle', x: 74, y: 0 }, { at: 24, kind: 'icicle', x: 126, y: 0 }, { at: 27, kind: 'icicle', x: 178, y: 0 }, { at: 31, kind: 'bigicicle', x: 244, y: 0 }] },
    upper: { ticks: 20, mp: 50, swing: [3], once: { push: 13, lift: 7 }, chase: { move: 'follow', from: 8, jump: true }, drive: [{ from: 2, to: 6, vx: 6 }], hits: [{ from: 5, to: 10, box: [-6, 40, 10, 144], z: 19, dmg: 31, stagger: 90, push: 2.6, lift: 17, stop: 8 }] },
  },
  specials: { DFA: 'ball', DFJ: 'icicles', DUA: 'upper' },
};
// 1-3: quick feet with weight behind them. Knee, high kick, and a back kick that sends people off; a somersault that he can turn into a second one.
const dss: Character = {
  ...chief, walk: 4.8, walkZ: 2.7, run: 10.8, runZ: 1.9, name: 'DSS', hp: 760, mp: 340,
  moves: {
    ...lunges(1.05),
    slash1: { ticks: 16, swing: [2], next: { move: 'slash2', from: 7 }, drive: [{ from: 1, to: 5, vx: 6 }], hits: [{ from: 4, to: 7, box: [0, 50, 24, 80], z: 17, dmg: 17, stagger: 19, push: 2, stop: 5 }] },
    slash2: { ticks: 20, swing: [3], next: { move: 'slash3', from: 9 }, drive: [{ from: 2, to: 6, vx: 5 }], hits: [{ from: 5, to: 8, box: [0, 74, 40, 112], z: 17, dmg: 20, stagger: 24, push: 3, stop: 6 }] },
    slash3: { ticks: 30, swing: [5], drive: [{ from: 4, to: 9, vx: 8 }], hits: [{ from: 8, to: 12, box: [0, 75, 24, 86], z: 18, dmg: 38, stagger: 90, push: 19, lift: 8, stop: 12 }] },
    ball: { ticks: 33, mp: 50, swing: [10], shots: [{ at: 12, kind: 'fireball', x: 48, y: 0 }], hits: [] },
    flip: { ticks: 44, mp: 70, air: true, invuln: [2, 7], swing: [4], leap: { at: 4, vy: 14, vx: 4 }, next: { move: 'flip2', from: 13, pays: true }, chase: { move: 'follow', from: 10, jump: true }, once: { push: 12, lift: 8 }, hits: [{ from: 4, to: 12, box: [-10, 56, -6, 126], z: 20, dmg: 32, stagger: 90, push: 3, lift: 16, stop: 8 }] },
    flip2: { ticks: 40, mp: 50, air: true, swing: [3], leap: { at: 3, vy: 12, vx: 7, on: true }, hits: [{ from: 3, to: 11, box: [-10, 56, -20, 120], z: 20, dmg: 34, stagger: 90, push: 13, lift: 9, stop: 9 }] },
    kicks: { ticks: 46, mp: 90, swing: [4, 9, 14, 25], drive: [{ from: 3, to: 18, vx: 4 }, { from: 24, to: 30, vx: 10 }],
      hits: [{ from: 5, to: 20, box: [0, 72, 10, 100], z: 18, dmg: 15, stagger: 14, push: 2, every: 5, stop: 3 }, { from: 28, to: 32, box: [0, 58, 26, 90], z: 19, dmg: 42, stagger: 90, push: 18, lift: 8, stop: 12 }] },
  },
  specials: { DFA: 'ball', DUA: 'flip', DDA: 'kicks' },
};
// 1-4: the fastest of them. Four blows where the others have three, each of them light; the long ray costs him nearly everything he has.
const benniwr: Character = {
  ...chief, walk: 5.4, walkZ: 3, run: 11.8, runZ: 2, jumpV: 16.5, jumpVx: 8.6, dashVx: 16, name: 'BenniWr', hp: 720, mp: 420,
  moves: {
    ...lunges(0.95),
    slash1: { ticks: 13, swing: [1], next: { move: 'slash2', from: 5 }, drive: [{ from: 0, to: 4, vx: 6 }], hits: [{ from: 3, to: 5, box: [0, 62, 36, 86], z: 17, dmg: 11, stagger: 16, push: 2, stop: 3 }] },
    slash2: { ticks: 14, swing: [1], next: { move: 'slash3', from: 5 }, drive: [{ from: 0, to: 4, vx: 6 }], hits: [{ from: 3, to: 5, box: [0, 70, 34, 86], z: 17, dmg: 12, stagger: 18, push: 2, stop: 3 }] },
    slash3: { ticks: 17, swing: [2], next: { move: 'slash4', from: 7 }, drive: [{ from: 1, to: 5, vx: 7 }], hits: [{ from: 4, to: 6, box: [0, 52, 36, 92], z: 17, dmg: 15, stagger: 22, push: 2, stun: 3, stop: 5 }] }, // elbow
    slash4: { ticks: 27, swing: [4], drive: [{ from: 3, to: 8, vx: 7 }], hits: [{ from: 6, to: 10, box: [0, 76, 36, 108], z: 18, dmg: 28, stagger: 90, push: 14, lift: 9, stop: 9 }] }, // and the wheel kick
    ball: { ticks: 29, mp: 45, swing: [8], shots: [{ at: 10, kind: 'violet', x: 48, y: 0 }], hits: [] },
    palm: { ticks: 30, mp: 60, swing: [6], drive: [{ from: 4, to: 14, vx: 19 }], hits: [{ from: 6, to: 15, box: [0, 60, 24, 90], z: 18, dmg: 34, stagger: 90, push: 17, lift: 8, stop: 10 }] },
    rush: { ticks: 48, mp: 100, swing: [3, 7, 11, 15, 19, 30], drive: [{ from: 2, to: 23, vx: 5 }, { from: 29, to: 35, vx: 10 }],
      hits: [{ from: 4, to: 24, box: [0, 62, 24, 88], z: 18, dmg: 10, stagger: 11, push: 2, every: 3, stop: 2 }, { from: 32, to: 37, box: [0, 66, 20, 92], z: 20, dmg: 40, stagger: 90, push: 19, lift: 9, stop: 13 }] },
    dragon: { ticks: 44, mp: 80, air: true, invuln: [1, 7], swing: [4], leap: { at: 4, vy: 15, vx: 4 }, chase: { move: 'follow', from: 9, jump: true }, once: { push: 12, lift: 8 }, hits: [{ from: 3, to: 12, box: [-10, 38, -6, 132], z: 20, dmg: 34, stagger: 90, push: 3, lift: 16, stop: 8 }] },
    beam: { ticks: 66, mp: 250, sounds: [[6, 'draw'], [15, 'draw']], shots: [{ at: 28, kind: 'ray', x: 0, y: 0 }], hits: [] },
  },
  specials: { DFA: 'ball', DFJ: 'palm', DDA: 'rush', DUJ: 'dragon', DUA: 'beam' },
};
// 1-5: the commander. Bullets from his fingers, knives from his sleeves: poke, cut, and a shot point-blank.
const rain = [17, 21, 24, 28, 31, 35].flatMap((at, i) => [-6, -3, 0, 3, 6].map((vz, k) => ({ at, kind: 'slug', x: 40, y: 0, vz: vz * (i % 2 ? 0.55 : 1), back: k % 2 === i % 2 })));
const eisomarto: Character = {
  ...chief, walk: 4.4, walkZ: 2.6, run: 10, runZ: 1.8, name: 'Eisomarto', hp: 860, mp: 480,
  moves: {
    ...lunges(1),
    slash1: { ticks: 16, swing: [2], next: { move: 'slash2', from: 6 }, drive: [{ from: 1, to: 5, vx: 4 }], hits: [{ from: 4, to: 6, box: [0, 58, 38, 84], z: 16, dmg: 15, stagger: 18, push: 2, stop: 3 }] },
    slash2: { ticks: 20, swing: [3], next: { move: 'slash3', from: 9 }, drive: [{ from: 2, to: 6, vx: 6 }], hits: [{ from: 5, to: 8, box: [0, 82, 26, 90], z: 19, dmg: 21, stagger: 26, push: 3, stop: 6 }] },
    slash3: { ticks: 30, swing: [], drive: [{ from: 2, to: 5, vx: 4 }, { from: 8, to: 12, vx: -4 }], shots: [{ at: 8, kind: 'slug', x: 64, y: 0 }], hits: [{ from: 7, to: 9, box: [0, 58, 34, 84], z: 16, dmg: 26, stagger: 90, push: 18, lift: 7, stop: 9 }] },
    bullets: { ticks: 34, mp: 50, shots: [9, 14, 19].map(at => ({ at, kind: 'slug', x: 56, y: 0 })), hits: [] },
    storm: { ticks: 52, mp: 150, invuln: [0, 12], shots: rain, hits: [] },
    blade: { ticks: 46, mp: 70, sounds: [[4, 'draw']], swing: [9, 22], drive: [{ from: 7, to: 12, vx: 10 }, { from: 20, to: 26, vx: 10 }],
      hits: [{ from: 10, to: 14, box: [0, 78, 20, 90], z: 19, dmg: 26, stagger: 30, push: 3, stop: 6 }, { from: 23, to: 28, box: [0, 85, 0, 130], z: 20, dmg: 40, stagger: 90, push: 13, lift: 11, stop: 11 }] },
    toss: { ticks: 31, mp: 60, swing: [10], shots: [-2.4, 0, 2.4].map(vz => ({ at: 12, kind: 'knife', x: 46, y: 0, vz })), hits: [] },
    rise: { ticks: 44, mp: 70, air: true, invuln: [2, 7], swing: [4, 10], leap: { at: 4, vy: 15, vx: 4 }, chase: { move: 'follow', from: 12, jump: true }, hits: [{ from: 4, to: 13, box: [-30, 60, -6, 126], z: 22, dmg: 17, stagger: 90, push: 3, lift: 14, every: 5, stop: 5 }] },
  },
  specials: { DFA: 'bullets', DUJ: 'storm', DDA: 'blade', DFJ: 'toss', DUA: 'rise' },
};

// A businessman far too big for his legs. The briefcase does the talking, and the money that falls out of it makes him grow.
const briefkees: Character = {
  name: 'BriefKees',
  hp: 640, mp: 500, cash: 20,
  walk: 5.61, walkZ: 2.75, run: 9.59, runZ: 1.63, tall: 74,
  jumpV: 15.4, jumpVx: 8, jumpVz: 3, dashV: 10.5, dashVx: 16,
  armor: 0.9,
  moves: {
    slash1: { ticks: 14, swing: [2], next: { move: 'slash2', from: 6 }, drive: [{ from: 1, to: 4, vx: 4 }],
      hits: [{ from: 3, to: 6, box: [0, 72, 25, 71], dmg: 25, stagger: 21, push: 4, stop: 4 }] },
    slash2: { ticks: 17, swing: [3], next: { move: 'slash3', from: 8 }, drive: [{ from: 2, to: 5, vx: 5 }],
      hits: [{ from: 4, to: 7, box: [0, 76, 18, 71], z: 18, dmg: 30, stagger: 16, push: 2, stop: 5 }] },
    // a straight from the shoulder: away with him
    slash3: { ticks: 30, swing: [6], cash: 1, drive: [{ from: 4, to: 9, vx: 6 }],
      hits: [{ from: 8, to: 12, box: [0, 88, 20, 80], z: 18, dmg: 49, stagger: 90, push: 18, lift: 8, stop: 11 }] },
    follow: { ticks: 60, air: true, leap: { at: 1, vy: 15, vx: 2.6 }, next: { move: 'air1', from: 4 }, hits: [] },
    air1: { ticks: 20, air: true, swing: [1], next: { move: 'air2', from: 7 }, hits: [{ from: 3, to: 7, box: [-13, 74, -29, 104], z: 22, dmg: 22, stagger: 90, push: 3, lift: 9, stop: 5, float: 7 }] },
    air2: { ticks: 34, air: true, swing: [3], cash: 1, hits: [{ from: 5, to: 11, box: [-13, 76, -40, 99], z: 22, dmg: 36, stagger: 90, push: 6, lift: 1, spike: 15, stop: 10 }] },
    runSlash: { ticks: 28, swing: [3], cash: 1, drive: [{ from: 0, to: 10, vx: 11 }],
      hits: [{ from: 4, to: 11, box: [0, 77, 13, 71], dmg: 47, stagger: 90, push: 17, lift: 8, stop: 10 }] },
    airSlash: { ticks: 26, air: true, swing: [3],
      hits: [{ from: 5, to: 13, box: [-5, 69, -13, 72], z: 18, dmg: 38, stagger: 60, push: 7, stop: 6 }] },
    dashSlash: { ticks: 28, air: true, swing: [3], cash: 1,
      hits: [{ from: 5, to: 15, box: [-5, 72, -13, 72], z: 18, dmg: 52, stagger: 90, push: 15, lift: 8, stop: 10 }] },
    // D > A
    throwcase: { ticks: 30, mp: 60, swing: [9], shots: [{ at: 11, kind: 'case', x: 36, y: 0 }], hits: [] },
    // D ^ A: up and over to the other side, and jump goes after him for two blows in the air. Once per combo: the next one only sends him away
    overhead: { ticks: 25, mp: 70, once: { push: 14, lift: 7 }, chase: { move: 'follow', from: 13, jump: true }, swing: [8], cash: 2, invuln: [4, 9], drive: [{ from: 4, to: 8, vx: 4 }],
      hits: [{ from: 9, to: 14, box: [-5, 71, 0, 109], z: 20, dmg: 52, stagger: 90, push: 2.8, lift: 18.5, behind: true, stop: 11 }], turns: 20 },
    // D v A
    sign: { ticks: 28, most: 1, mp: 90, swing: [4], drive: [{ from: 3, to: 9, vx: 6 }], grab: { from: 5, to: 11, box: [0, 50, 0, 80], z: 17, then: 'stamp' }, hits: [] },
    stamp: { ticks: 29, carry: 'pin', cash: 3, invuln: [0, 16], swing: [11], sounds: [[15, 'slam']], pounds: { at: [15], dmg: 50 }, release: { at: 17, dmg: 13, vx: 0.7, vy: 18 },
      cancel: ['DFA', 'DUA', 'DFJ', 'DJA'].map(input => ({ input, from: 20, to: 29 })), hits: [] },
    // D > J: nose first, and harder the longer he runs
    takeover: { ticks: 46, mp: 130, slips: [3, 32], sounds: [[3, 'roar']], lane: 2.6, drive: [{ from: 8, to: 30, vx: 12.5 }],
      hits: [{ from: 9, to: 15, box: [0, 66, 10, 74], z: 20, dmg: 31, stagger: 90, push: 15, lift: 8, stop: 8 }, { from: 16, to: 23, box: [0, 66, 10, 74], z: 20, dmg: 43, stagger: 90, push: 19, lift: 8, stop: 10 }, { from: 24, to: 31, box: [0, 66, 10, 74], z: 20, dmg: 58, stagger: 90, push: 24, lift: 9, stop: 13 }] },
    // D ^ J: hold jump
    deadline: { ticks: 38, mp: 100, charge: { at: 10, levels: [16, 38], jump: true }, swing: [13], shots: [{ at: 17, kind: 'crash', x: 42, y: 0, levels: true }], hits: [] },
    // D v J
    bonus: { ticks: 40, mp: 60, cashout: { at: 16, base: 20, each: 9 }, hits: [] },
    // D J A
    fired: { ticks: 38, mp: 80, cash: 2, sounds: [[11, 'roar']], shatters: [11, 18],
      hits: [{ from: 12, to: 17, box: [0, 94, 5, 87], z: 28, dmg: 22, stagger: 90, push: 21, lift: 7, stop: 8 }] },
  },
  specials: { DFA: 'throwcase', DUA: 'overhead', DDA: 'sign', DFJ: 'takeover', DUJ: 'deadline', DDJ: 'bonus', DJA: 'fired' },
};

// A sorceress with staff and orb: three elements, everything from afar, and hardly anything up close.
const iamkaos: Character = {
  name: 'IamKaos', styles: ['Fire', 'Ice', 'Lightning'],
  hp: 470, mp: 500,
  walk: 5, walkZ: 2.7, run: 9.4, runZ: 1.7, step: 5.6, tall: 80, range: [130, 205], eager: 0.2,
  jumpV: 15.6, jumpVx: 7.4, jumpVz: 3, dashV: 10, dashVx: 14,
  armor: 1,
  moves: {
    // it reaches a good way
    slash1: { ticks: 24, swing: [8], shots: [{ at: 10, kind: 'kblast', x: 46, y: 0, styled: true }], hits: [] },
    // the staff is only there to make room
    runSlash: { ticks: 30, swing: [5], drive: [{ from: 0, to: 9, vx: 9 }],
      hits: [{ from: 7, to: 12, box: [0, 96, 28, 78], dmg: 34, stagger: 90, push: 18, lift: 7, stop: 8 }] },
    airSlash: { ticks: 22, air: true, swing: [4], shots: [{ at: 6, kind: 'kdrop', x: 34, y: 26, styled: true }], hits: [] },
    dashSlash: { ticks: 22, air: true, swing: [4], shots: [{ at: 6, kind: 'kdrop', x: 38, y: 26, styled: true }], hits: [] },
    // D > A
    ball: { ticks: 36, mp: 110, swing: [12], shots: [{ at: 14, kind: 'kball', x: 60, y: 0, styled: true }], hits: [] },
    // D v A
    totem: { ticks: 40, mp: 190, sounds: [[15, 'slam']], shots: [{ at: 16, kind: 'ktotem', x: 52, y: 0, styled: true }, { at: 16, kind: 'kroot', x: 52, y: 0 }], hits: [] },
    // D ^ A
    disc: { ticks: 38, mp: 250, swing: [14], shots: [{ at: 16, kind: 'kdisc', x: 44, y: 0, styled: true }], hits: [] },
    // D v J: seven seconds
    bubble: { ticks: 34, mp: 200, bubble: { at: 13, ticks: 190 }, hits: [] },
    // D ^ J
    warp: { ticks: 26, mp: 130, invuln: [3, 15], warp: { at: 9, far: 700, alone: 190 }, hits: [] },
    // D J A
    turnover: { ticks: 16, mp: 10, switches: 6, hits: [] },
  },
  specials: { DFA: 'ball', DDA: 'totem', DUA: 'disc', DDJ: 'bubble', DUJ: 'warp', DJA: 'turnover' },
};

// Stage 2, the KeeN clan: khaki, yellow, gold and white. Stronger and quicker than the EVS crowd, and every one of them has something extra.
const keenban: Character = { // jab, straight, spinning kick; comes in with the elbow
  ...thug, name: 'KeeN Bandit', hp: 122, walk: 4.3, walkZ: 2.4, run: 9.8, runZ: 1.6,
  moves: {
    slash1: { ticks: 16, swing: [3], next: { move: 'slash2', from: 8 }, drive: [{ from: 2, to: 5, vx: 4 }], hits: [{ from: 4, to: 7, box: [0, 66, 40, 80], dmg: 12, stagger: 17, push: 3, stop: 3 }] },
    slash2: { ticks: 19, swing: [3], next: { move: 'slash3', from: 9 }, drive: [{ from: 2, to: 6, vx: 5 }], hits: [{ from: 4, to: 8, box: [0, 70, 40, 80], dmg: 13, stagger: 19, push: 4, stop: 4 }] },
    slash3: { ticks: 34, swing: [8], drive: [{ from: 6, to: 11, vx: 6 }], hits: [{ from: 10, to: 14, box: [0, 80, 40, 96], z: 17, dmg: 22, stagger: 90, push: 15, lift: 8, stop: 9 }] },
    runSlash: { ticks: 30, swing: [5], drive: [{ from: 0, to: 13, vx: 11 }], hits: [{ from: 6, to: 14, box: [0, 70, 24, 76], dmg: 21, stagger: 90, push: 15, lift: 7, stop: 8 }] },
    airSlash: { ticks: 22, air: true, swing: [4], hits: [{ from: 5, to: 13, box: [0, 76, 0, 76], dmg: 18, stagger: 50, push: 10, lift: 6, stop: 5 }] },
    dashSlash: { ticks: 24, air: true, swing: [4], hits: [{ from: 5, to: 14, box: [0, 76, 0, 76], dmg: 22, stagger: 90, push: 13, lift: 7, stop: 7 }] },
    elbow: { ticks: 38, mp: 30, swing: [12], drive: [{ from: 12, to: 23, vx: 16 }], hits: [{ from: 13, to: 24, box: [0, 70, 20, 78], z: 17, dmg: 26, stagger: 90, push: 17, lift: 8, stop: 9 }] },
  },
  specials: { DFA: 'elbow' },
};
const keenhunt: Character = { // draws quicker, and kneels for three arrows at once
  ...thug, name: 'KeeN Hunter', hp: 104, walk: 4.4, walkZ: 2.5, run: 10, runZ: 1.6, far: { move: 'shoot', gap: 70 }, range: [150, 280],
  moves: {
    shoot: { ticks: 38, shots: [{ at: 22, kind: 'gilt', x: 46, y: 8 }], hits: [] },
    slash1: { ticks: 24, swing: [5], drive: [{ from: 4, to: 7, vx: 4 }], hits: [{ from: 7, to: 11, box: [0, 78, 36, 84], dmg: 15, stagger: 42, push: 10, stop: 4 }] },
    runSlash: { ticks: 25, swing: [4], drive: [{ from: 0, to: 8, vx: 10 }], hits: [{ from: 6, to: 11, box: [0, 80, 30, 84], dmg: 21, stagger: 90, push: 13, lift: 7, stop: 7 }] },
    airSlash: { ticks: 20, air: true, swing: [3], hits: [{ from: 4, to: 12, box: [0, 78, 0, 74], dmg: 17, stagger: 50, push: 9, lift: 6, stop: 5 }] },
    dashSlash: { ticks: 22, air: true, swing: [3], hits: [{ from: 4, to: 13, box: [0, 78, 0, 74], dmg: 21, stagger: 90, push: 12, lift: 7, stop: 7 }] },
    volley: { ticks: 50, mp: 60, sounds: [[8, 'draw']], shots: [-2.4, 0, 2.4].map(vz => ({ at: 30, kind: 'gilt', x: 46, y: -4, vz })), hits: [] },
  },
  specials: { DFJ: 'volley' },
};
const keenthai: Character = { // hands, a high kick, a knee that lifts and a kick that flies
  ...thug, name: 'KeeN Kickboxer', hp: 145, mp: 150, walk: 4.6, walkZ: 2.6, run: 10.2, runZ: 1.7, tall: 80,
  moves: {
    slash1: { ticks: 14, swing: [3], next: { move: 'slash2', from: 7 }, drive: [{ from: 2, to: 5, vx: 4 }], hits: [{ from: 4, to: 6, box: [0, 68, 42, 82], dmg: 11, stagger: 17, push: 3, stop: 3 }] },
    slash2: { ticks: 18, swing: [2], next: { move: 'slash3', from: 8 }, drive: [{ from: 2, to: 6, vx: 5 }], hits: [{ from: 3, to: 7, box: [0, 72, 42, 82], dmg: 14, stagger: 20, push: 4, stop: 4 }] },
    slash3: { ticks: 32, swing: [6], drive: [{ from: 5, to: 9, vx: 5 }], hits: [{ from: 8, to: 13, box: [0, 84, 36, 104], z: 17, dmg: 26, stagger: 90, push: 15, lift: 9, stop: 10 }] },
    runSlash: { ticks: 38, air: true, swing: [4], leap: { at: 3, vy: 10, vx: 11 }, hits: [{ from: 6, to: 18, box: [0, 82, 4, 76], z: 17, dmg: 25, stagger: 90, push: 15, lift: 7, stop: 8 }] },
    airSlash: { ticks: 24, air: true, swing: [3], hits: [{ from: 4, to: 15, box: [0, 82, 0, 76], dmg: 20, stagger: 50, push: 10, lift: 6, stop: 6 }] },
    dashSlash: { ticks: 26, air: true, swing: [3], hits: [{ from: 4, to: 16, box: [0, 82, 0, 76], dmg: 24, stagger: 90, push: 14, lift: 7, stop: 7 }] },
    knee: { ticks: 42, mp: 50, air: true, swing: [6], leap: { at: 7, vy: 14, vx: 5 }, hits: [{ from: 6, to: 15, box: [-6, 62, 0, 118], z: 18, dmg: 28, stagger: 90, push: 4, lift: 13, stop: 8 }] },
    jaguar: { ticks: 46, mp: 60, air: true, swing: [10], leap: { at: 9, vy: 12, vx: 12 }, hits: [{ from: 12, to: 24, box: [0, 86, 0, 80], z: 18, dmg: 31, stagger: 90, push: 18, lift: 8, stop: 10 }] },
  },
  specials: { DUA: 'knee', DFJ: 'jaguar' },
};
const keenbear: Character = { // slides into your feet, and a guard does not help against his hands
  ...thug, name: 'KeeN Brawler', hp: 185, mp: 150, walk: 3.9, walkZ: 2.3, run: 8.4, runZ: 1.5, tall: 86,
  moves: {
    slash1: { ticks: 22, swing: [6], next: { move: 'slash2', from: 12 }, drive: [{ from: 5, to: 9, vx: 5 }], hits: [{ from: 7, to: 10, box: [0, 74, 32, 88], z: 17, dmg: 15, stagger: 24, push: 5, stop: 5 }] },
    slash2: { ticks: 32, swing: [8], drive: [{ from: 7, to: 12, vx: 5 }], hits: [{ from: 10, to: 14, box: [0, 76, 0, 110], z: 18, dmg: 26, stagger: 90, push: 11, lift: 8, stop: 10 }] },
    runSlash: { ticks: 32, swing: [3], drive: [{ from: 0, to: 20, vx: 11.5 }], hits: [{ from: 5, to: 19, box: [0, 84, 0, 34], z: 16, dmg: 21, stagger: 90, push: 5, lift: 7, stop: 6 }] },
    airSlash: { ticks: 24, air: true, swing: [4], hits: [{ from: 5, to: 13, box: [0, 74, -8, 84], dmg: 22, stagger: 60, push: 9, lift: 6, stop: 6 }] },
    dashSlash: { ticks: 26, air: true, swing: [4], hits: [{ from: 5, to: 14, box: [0, 74, -8, 84], dmg: 25, stagger: 90, push: 12, lift: 7, stop: 8 }] },
    slide: { ticks: 36, mp: 40, swing: [6], drive: [{ from: 5, to: 24, vx: 13 }], hits: [{ from: 9, to: 23, box: [0, 84, 0, 34], z: 17, dmg: 23, stagger: 90, push: 5, lift: 7, stop: 7 }] },
    seize: { ticks: 28, mp: 60, swing: [4], drive: [{ from: 3, to: 9, vx: 6 }], grab: { from: 5, to: 11, box: [0, 54, 0, 88], z: 16, then: 'hurl' }, hits: [] },
    hurl: { ticks: 36, carry: 'lift', invuln: [0, 16], swing: [16], release: { at: 17, dmg: 33, vx: 17, vy: 8 }, hits: [] },
  },
  specials: { DFA: 'slide', DDA: 'seize' },
};
// The boss of 2-1: half titan, half footballer. The stone arm for whoever is close, the ball for everybody else.
// His ball stays in play for a while after every shot: with attack he kicks it again when it is at his feet, with D v J he calls it back from anywhere and shoots.
const keentitan: Character = {
  ...thug, name: 'NeymarMD', boss: true, hp: 800, mp: 360, walk: 4.4, walkZ: 2.6, run: 9.8, runZ: 1.8, tall: 90,
  moves: {
    slash1: { ticks: 16, swing: [2], next: { move: 'slash2', from: 7 }, drive: [{ from: 1, to: 5, vx: 5 }], hits: [{ from: 4, to: 6, box: [0, 58, 40, 90], z: 17, dmg: 15, stagger: 19, push: 3, stop: 4 }] },
    slash2: { ticks: 22, swing: [4], next: { move: 'slash3', from: 10 }, drive: [{ from: 3, to: 7, vx: 6 }], hits: [{ from: 6, to: 9, box: [0, 77, 36, 92], z: 18, dmg: 24, stagger: 28, push: 3, stun: 2, stop: 8 }] },
    slash3: { ticks: 34, swing: [6], drive: [{ from: 4, to: 9, vx: 6 }], sounds: [[9, 'slam']], hits: [{ from: 8, to: 12, box: [0, 65, 0, 124], z: 20, dmg: 38, stagger: 90, push: 12, lift: 10, stop: 13 }] },
    follow: { ticks: 60, air: true, leap: { at: 1, vy: 15, vx: 3 }, next: { move: 'air1', from: 4 }, hits: [] },
    air1: { ticks: 22, air: true, swing: [1], next: { move: 'air2', from: 7 }, hits: [{ from: 3, to: 8, box: [-10, 72, -28, 100], z: 22, dmg: 20, stagger: 90, push: 3, lift: 9, stop: 6, float: 7.5 }] },
    air2: { ticks: 32, air: true, swing: [3], hits: [{ from: 5, to: 11, box: [-10, 48, -36, 100], z: 22, dmg: 34, stagger: 90, push: 6, lift: 1, spike: 17, stop: 12 }] },
    runSlash: { ticks: 34, swing: [5], drive: [{ from: 0, to: 14, vx: 12 }], hits: [{ from: 6, to: 15, box: [0, 77, 34, 88], z: 17, dmg: 35, stagger: 90, push: 18, lift: 7, stop: 11 }] },
    airSlash: { ticks: 24, air: true, swing: [3], hits: [{ from: 4, to: 14, box: [0, 72, -6, 80], dmg: 29, stagger: 90, push: 12, lift: 7, stop: 8 }] },
    dashSlash: { ticks: 26, air: true, swing: [3], hits: [{ from: 4, to: 15, box: [0, 72, -6, 80], dmg: 33, stagger: 90, push: 15, lift: 7, stop: 9 }] },
    kick: { ticks: 32, mp: 50, swing: [13], shots: [{ at: 1, kind: 'tee', x: 44, y: 0 }, { at: 14, kind: 'freekick', x: 52, y: 0 }], hits: [] }, // straight at your face
    again: { ticks: 26, ball: 'near', swing: [7], shots: [{ at: 8, kind: 'freekick', x: 48, y: 0 }], hits: [] }, // the ball at his feet, first time
    recall: { ticks: 32, mp: 20, ball: 'far', sounds: [[2, 'whistle']], swing: [13], shots: [{ at: 14, kind: 'freekick', x: 52, y: 0 }], hits: [] },
    // flicks it up, turns round and bends it; the foot itself hits whoever stands right in front of him
    curve: { ticks: 40, mp: 60, swing: [19], shots: [{ at: 4, kind: 'tee', x: 40, y: 0 }, { at: 21, kind: 'banana', x: 50, y: 0, vz: 5.6 }], hits: [{ from: 19, to: 23, box: [0, 78, 20, 96], z: 19, dmg: 26, stagger: 90, push: 13, lift: 8, stop: 9 }] },
    // turns his back on you, goes up, and three balls come down over his head
    bicycle: { ticks: 60, mp: 90, air: true, swing: [13], leap: { at: 5, vy: 15, vx: 1.5 }, shots: [{ at: 2, kind: 'tee', x: 16, y: 0 }, ...[[4, -15, 0], [10, -11, -1], [17, -6, 1]].map(([vx, vy, vz]) => ({ at: 15, kind: 'smashball', x: 34, y: 80, vx, vy, vz }))], hits: [{ from: 13, to: 18, box: [-10, 48, 30, 150], z: 20, dmg: 26, stagger: 90, push: 8, lift: 10, stop: 7 }] },
    upper: { ticks: 34, mp: 50, swing: [6], once: { push: 13, lift: 7 }, chase: { move: 'follow', from: 11, jump: true }, drive: [{ from: 4, to: 9, vx: 6 }], hits: [{ from: 7, to: 13, box: [-6, 60, 10, 154], z: 19, dmg: 33, stagger: 90, push: 2.6, lift: 17.5, stop: 10 }] },
    seize: { ticks: 32, mp: 80, swing: [7], drive: [{ from: 5, to: 11, vx: 7 }], grab: { from: 8, to: 13, box: [0, 44, 0, 92], z: 16, then: 'pummel' }, hits: [] },
    pummel: { ticks: 62, carry: 'pin', invuln: [0, 12], swing: [5, 15, 25, 35, 45], sounds: [[7, 'slam'], [17, 'slam'], [27, 'slam'], [37, 'slam'], [47, 'slam']], pounds: { at: [7, 17, 27, 37], dmg: 13 }, release: { at: 47, dmg: 24, vx: 9, vy: 8 }, hits: [] },
  },
  specials: { DFA: 'kick', DFJ: 'curve', DUJ: 'bicycle', DUA: 'upper', DDA: 'seize', DDJ: 'recall' },
};

export const CHARACTERS: Record<string, Character> = { darthnox, kries, mathilde, cod1eh, j4jc3, godschalk, sjo, jeth, briefkees, iamkaos, cragg, craggex, evsfan, evshunt, ironhide, urrbot, dss, benniwr, eisomarto, keenban, keenhunt, keenthai, keenbear, keentitan };
export const HEROES = Object.keys(CHARACTERS).filter(c => !CHARACTERS[c].grunt && !CHARACTERS[c].form);
