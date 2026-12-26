// The whole match is plain data: it can be copied, compared, sent and replayed.
// World units follow Little-Fighter scale: a fighter is ~80 tall, 30 ticks a second.
// x runs left-right, y up, z toward the camera (the depth lane).

export const TICK_RATE = 30;

export const Btn = { left: 1, right: 2, up: 4, down: 8, attack: 16, jump: 32, defend: 64 } as const;

export type FighterState =
  | 'idle' | 'walk' | 'run' | 'skid' | 'squat' | 'air' | 'dash' | 'land'
  | 'defend' | 'roll' | 'hurt' | 'fall' | 'wall' | 'held' | 'dizzy' | 'lie' | 'getup' | 'move' | 'dead';

export interface Fighter {
  id: number;
  char: string;
  team: number;
  cpu: boolean;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  face: 1 | -1;
  state: FighterState;
  t: number;              // ticks in this state
  move: string;           // move name while state is 'move'
  hits: Record<number, number>; // victim id * 8 + hit number -> move tick it may land again
  hp: number;
  redHp: number;          // how far health can recover
  mp: number;
  guard: number;          // guard damage; breaks above 45
  stagger: number;        // builds with hits; knocks down above 60
  wall: number;           // wall bounces since last standing
  juggle: number;         // hits taken in the air since last standing
  invuln: number;
  freeze: number;         // hit-stop ticks
  buttons: number;        // held last tick
  taps: number[];         // recent fresh presses: button * 1000000 + tick
  buffer: number;         // tick until which a buffered attack stays valid; the next four do the same for jump, defend and a special
  jumpBuf: number; defBuf: number; want: string; wantUntil: number;
  landed: boolean;        // the current move has hit somebody
  hurtSide: 0 | 1;
  charge: number;         // ticks a held special has been charged
  iced: number;                          // frozen: how long the ice holds
  shadow: { x: number; z: number; face: 1 | -1; t: number } | null; // Kries leaves one behind; it copies some specials
  grit: number; gritT: number;            // damage his armour has swallowed, and ticks until it is whole again
  shield: number; shieldLeft: number; // earth shield: ticks it still stands, and shots it can still swallow
  tally: number;          // carrots pulled so far
  slow: number;           // ticks left in smoke: walks and runs at half speed
  hold: number;           // id of the fighter in this one's grip, 0 = nobody
  ammo: number; reload: number; // reload: ticks without doing anything
  shot: number; shotUntil: number; // bullets taken in this exchange, and the tick when that is forgotten
  summon: number;         // 0 = a real fighter, else ticks this helper still stays
  cash: number; cashT: number;            // money he has picked up, and ticks until it starts to run out
  combo: number; room: number;            // damage taken since he last stood free, and how much of it counts in full
  style: number;                          // the element in use: 0 fire, 1 ice, 2 lightning
  gift: number; giftT: number;            // what an element gives him, and how many ticks more: 0 hits harder, 1 is hurt less, 2 his hits run through the victim
  ache: number; acheBy: number; acheIs: number; // damage that is still coming bit by bit, how much at a time, and of which element
  bubble: number;                         // ticks left of the time bubble round him
  jolt: number;                           // held by a current, not by ice
  rep: Record<string, number>;            // how often a limited move has hit him in this combo
  rage: number;                           // a chief below half his health: 1 it is about to break out, 2 it has
  picked: number;                         // already lifted off the floor since he last stood
  ai: { until: number; buttons: number; calm: boolean; seen: number; seenT: number; at: number; plan: number; cover: boolean; tok: string; k: number; was: string; wt: number; part: number; best: string; last: string; top: number; path: string; fresh: boolean; saw: string; sawT: number; alarm: string; habits: Record<string, number> }; // calm: the computer is catching its breath
}

export interface Shot {
  id: number;
  kind: string;
  owner: number;
  team: number;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  by: string;             // move that fired it
  off: number;            // distance from the owner, for shots that stay with him
  face: 1 | -1;
  t: number;
  hits: Record<number, number>;
  power: number;          // the shadow's copies are weaker
  dead: boolean;
  done: boolean;          // the closing cut has landed
  aim?: number;           // id of the fighter it goes for first
  hops?: number;          // how often it has come up off the floor
  drag?: number;          // slowed down by a time bubble: the share of its speed it still has
}

// Things that happened this tick, for the view and the sound. Never read by the simulation.
export interface GameEvent {
  kind: 'kick' | 'swing' | 'hit' | 'block' | 'break' | 'knock' | 'thud' | 'jump' | 'land' | 'cast' | 'parry' | 'ko' | 'step' | 'nomp' | 'wall' | 'draw' | 'burst' | 'click' | 'swap' | 'tear' | 'gun' | 'dry' | 'frozen' | 'thaw' | 'frost' | 'bolt' | 'fire' | 'beam' | 'slam' | 'heal' | 'throw' | 'whirl' | 'rope' | 'smoke' | 'coin' | 'whistle' | 'grab' | 'mach' | 'dig' | 'pull' | 'vine' | 'boom' | 'rise' | 'rock' | 'crumble' | 'absorb' | 'shed' | 'roar' | 'rage' | 'cash' | 'spill' | 'jolt' | 'burn' | 'element' | 'gift' | 'bubble' | 'warp' | 'topple' | 'spit';
  x: number; y: number; z: number;
  face: number; power: number; who: number;
  with?: string; // what did it: 'kries:slash3' for a blow, 'skull' for a shot
}

/** A pillar of earth in the street: it stops walkers and shots, and a flying victim bounces off it. */
export interface Pillar { id: number; owner: number; team: number; x: number; z: number; face: 1 | -1; hp: number; t: number }

/** Practice: nobody can be beaten, and one fighter is the dummy. */
export interface Practice {
  dummy: number; does: 'stand' | 'block' | 'jump' | 'fight'; energy: boolean; // energy: never runs out
  last: number; total: number; hits: number; best: number; over: boolean;     // damage done to the dummy; over: it has recovered, the next hit starts a new count
}

/** A bundle of money on the floor; only fighters with pockets for it can pick it up. */
export interface Money { id: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number }

export interface Match {
  level?: number;         // how good the computer is: 0 Beginner, 1 Normal, 2 Hard, 3 Insane
  practice?: Practice;
  stage?: import('./stage').Stage;
  tick: number;
  rng: number;
  nextId: number;
  width: number;
  depth: number;
  fighters: Fighter[];
  shots: Shot[];
  pillars: Pillar[];
  money: Money[];
  winner: number;         // team, -1 while fighting, -2 draw
  overAt: number;
  events: GameEvent[];
}
