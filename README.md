# DoD Fighter 2 (rebuild)

Browser brawler with a depth lane, 3D toon graphics, 1v1 to 3v3. A separate project from the OpenLF2 mod
(Kries-Dev/DoDFighter); nothing from Little Fighter 2 is used here.

`npm install`, `npm run dev`, `npm test`, `npm run build` (one self-contained `dist/index.html`).

- `src/sim/`: the match. Plain data, 30 ticks a second, own random numbers, no graphics. Same inputs give the same
  match, and it can be copied and replayed: that is what rollback online play needs (tests cover it).
  `moves.ts` holds every attack as data; numbers start from the mod's DarthNox. `ai.ts` plays by pressing buttons.
- `src/view/`: three.js. Reads the match, never changes it. `poses.ts` maps states and moves to animation clips.
  `cues.ts` says which recording belongs to which move, `audio.ts` plays them (tones made in code fill in where one is missing).
  Recordings: `tools/mix_sfx.py` layers CC0 sounds from github.com/Robj1925/free-sfx-library (Kenney, Warfork, Ben Burnes, rubberduck, Wyzowl and others) into `public/sfx`.
  The menu sounds (`public/sfx/ui_*.wav`: move, confirm, back) are Kries's own files, 2026-12-25; `Sound.ui` plays them.
  Pixabay picks are listed in `tools/sfx.json`; if downloaded, `python3 tools/import_sfx.py FOLDER` puts them in instead.
- `tools/`: `poses.html` (clips as contact sheets), `shoot.mjs`, `play.mjs` (photographs the real game move by move;
  needs `npm run dev` and Chrome). `#test` in the address gives `window.dod` for stepping by hand.

## Fighter model pipeline
AutoSprite `generate_character_3d_model` (50 credits, ~18 min) from the 2D base image, then
`generate_character_3d_animations` (5 each, ~5 min). DarthNox: character `cmwbyt2s9008lsxrgic7ttmeq`, 16 clips.
Download `riggedModelUrl`, then gltf-transform: resize 1024, webp 90, weld, simplify `--ratio 0.14 --error 0.004`,
resample, prune: 24 MB becomes 2.3 MB (`src/assets/darthnox.glb`). The model comes without a weapon; the rapier is
built in `src/view/fighter.ts` and sits in the right hand bone. Hips are pinned in x/z: the match moves fighters.

## Not there yet
Items, stage mode. Speed on real machines is unmeasured.

## Art direction (2026-12-23)
The user finds the chibi 3D version fluid but not good looking: fighters too large, not sleek. Wanted: a hand-drawn
modern arcade brawler look (ink lines, painted streets, tall slim fighters, smaller on screen) with Little Fighter
combat. Concepts in `art/concept/`: AutoSprite characters DarthNox Street A `cmy08wkfe00488opjgwzg7krw`, Street B
`cmy08wx7o0008ymx0wld14amy`; fighters at 27% of the screen height in the mock-up. Waiting for his choice.

## The hand-drawn version (2026-12-23, evening)
Replaces the 3D look. Chosen by Kries: DarthNox "B", painted rainy street, close to a modern hand-drawn brawler.
- `art/source/` holds the originals (AutoSprite clips, street panels). The bakers read them from `raw/b` and `raw/fx` (same names; `raw/` is not in git, copy them there first).
- `tools/bake_fighter.py`, `bake_stage.py`, `bake_fx.py` upscale (Real-ESRGAN animevideo v3, expected in /home/claude/esr), trim, anchor at the feet and pack into `src/assets/hd/`.
- `src/view/clips.ts` says which drawing shows at which tick. `atlas.ts` = sprite shader (light from the lamps, outline light, red coat for team 2, reflections). `street.ts` = everything that moves in the street. `fx.ts` = wave, impacts, sparks, splashes, cracks.
- Wall bounce: a falling fighter that reaches the stage edge at speed 6+ sticks 9 ticks (`state 'wall'`), then flies back 5.5/9. Max 2 per juggle, damage drops 9% per air hit, free after 12.
- `node tools/play.mjs OUT 1920x1080 moves|wall|menu` photographs the real game.
- Window shadows are real walk clips (`tools/bake_folk.py`), laundry in the washers is drawn in the street shader.
- The art is in `public/art/` as separate files next to the page (fetched at start, with a loading bar); `index.html` holds only code.

## Kries (2026-12-23)
AutoSprite "Kries Street B" `cmy0h5fkf0014cwqq8408dmxu`, poses "Guard HD" `cmy0h6jnr005uxx6suzso5icx`, "Blade guard" `cmy0hd0bc002il241x38pbwon` (start sword attacks from this one), "Lying" `cmy0hco1t001bl2413gjdj92h`. Originals in `art/source/kries` (the bakers read `raw/k`).
Bake: `tools/bake_fighter.py kries`, `tools/bake_fx.py kfx`. Moves follow the mod: fists, sword finisher, Draw Cut (D>A), Void Surge (D^A, hold), Severed Space (DvA), Shadow Rush (D>J), Phantom Flurry (DvJ), Swap (DJA). `Fighter.shadow` is plain data, 75 ticks; moves with `echo` are repeated by it.
New fighter: character in `sim/moves.ts`, clips in the baker, drawings in `view/clips.ts`, card in `menu.ts`, colours for team 2 in `view/atlas.ts` (uSwap).
Balance check, 200 computer fights: Kries 58%, DarthNox 42%.

## Menus
`src/menu.ts`: modes, fighter choice, controls. Keys can be changed for both players (`src/view/input.ts`), are remembered in the browser and shown as printed on the keyboard (AZERTY too, in browsers that tell). Touch: button size and side.

## Mathilde, Cod1eh, J4Jc3, Godschalk (2026-12-23, night)
AutoSprite characters: Mathilde `cmy0jv9r6000x130v2isnjc5o`, Cod1eh `cmy0ju097005vjtdbyw2s8okr`, J4Jc3 `cmy0k9nhp009gjtdb5t1cxh7v` (the short one; "J4Jc3 Street" is an obsolete giant), Godschalk `cmy0jume4000e130v1zp8p56m`. Each has the poses "Guard HD" and "Lying".
J4Jc3 is about 71% of a normal height on purpose (Kries asked for it): `SIZE` in the baker, `tall: 58` in `moves.ts`.
- Originals in `art/source/{m,c,j,g}` as webp; the bakers read png from `raw/{m,c,j,g}`, convert first. `bake_fighter.py NAME [proof.png]` keeps upscaled frames in `raw/cache`, so a second run is fast. `find_loop.py` finds a clean stride, `make_portrait.py` the menu card.
- Mathilde since 2026-12-25 (his wishes): 15% smaller (`SIZE` .85, `tall: 66`), third hit is a spinning kick and the jump attack a flying kick, both without drawn swooshes, new Flip kick on D>J (clips `heel`, `airkick`, `flip`).
- Second playtest round of 2026-12-25 (evening): Mathilde's third hit keeps the enemy in place and a second kick with after-images (`slash4`, clip `high`) sends him up; from tick 12 a special goes on, attack alone comes too late on purpose; the flip kick picks up from the floor once per fall (`Hit.lifts`). SJO's turn punch glows while he winds up and does up to three times the damage (`boost: 2`) and 2.6 times the push (`blast`). BriefKees's takeover lets shots through (`slips`) and costs 130; the computer knows his combos (`ai.ts`). IamKaos's disc costs 250, each plain shot 9 (`costs`).
- Title font: `tools/fix_font.py` gives UnifrakturCook (SIL Open Font License) a modern k and another name; the old German k looked cut off to him.
- Third round of 2026-12-25: Mathilde's `slash4` launches once per combo (`once`) and has to finish before she can walk (`settles`): walking after him while mashing A relaunched four times for 210 to 220. CraggHack walks and runs 5% slower (not EX), BriefKees 2% faster.
- Effects: `bake_fx.py mfx` (Mathilde, J4Jc3) and `gfx` (Cod1eh, Godschalk).
- New in the engine: grabs (`hold`, `carry`, `reel`, state `held`, `dizzy`), helpers (`summon`), seeking and falling shots, smoke that slows, magazine, heals.
- `main.ts` `gather()` loads only the fighters of the match, at the size the screen needs, and frees the rest.
- Balance, 40 computer fights per pair: all between 44% and 57%; median fight 51 s. Pictures: `node tools/play.mjs OUT 1280x720 hero:NAME | pair:NAME | all`.

## SJO (2026-12-24)

Boxer and wrestler after Kries's brief (Steve Fox's build, Dudley's dress, Balrog's and Craig Marduk's moves). AutoSprite "SJO Street" `cmy1b22wy00g65ncbvvgr9z05`, poses "Guard HD" `cmy1b2bo3002q748npssn4d2b`, "Lying low" `cmy1b47w3004x748no0xmh50q`; originals in `art/source/s`, baker reads `raw/s`. He wears white, so his guard drawing stands on grey, the baker darkens the cream, and his card comes from `make_portrait_white.py`.
D>A Mach Punch (100 MP, `shatters` breaks everything that flies), DvA Tiger Knee (80 each, attack repeats it once: two per flight, his wish), D^A throw into the air (short reach, his wish), D>J takedown with `pounds`, DvJ Turn Punch (hold jump), DJA slip and flurry. The first three and DJA are his brief; costs of the others, D>J and DvJ are ours.

## Jeth (2026-12-24)

Tall hobo gardener, rasta style, shovel; Kries's brief. AutoSprite "Jeth" `cmy1f86d000m042147cqy0d7k`, poses "Guard HD" `cmy1f8d80005x8vc10xn8bqw1`, "Lying low" `cmy1f9v42000ekiuoyhnfebqr`; originals in `art/source/t`, bakers read `raw/t` (`bake_fighter.py jeth`, `bake_fx.py jfx`). `tools/fetch_clips.py` downloads finished clips.
D>A carrot (`third`: every third is a giant with double damage), D>J furrow (`soil` `ends` in `vine`, under the first enemy or after 220 units), D^A shovel uppercut, DvA lariat (`slips`: shots pass through him; `steer`), DvJ caterpillar (`creeps`, goes off after 3.5 s). No D J A: he gave five.

## CraggHack and Cragg EX (2026-12-24)

Quarryman in a mining suit with a drill for a horn; moves after Kries's brief, the look is our own (his picture was of somebody else's character, so nothing was taken from it). Two fighters in `CHARACTERS`: `cragg` and `craggex` (`form: 'cragg'`, not in the menu; `becomes` turns one into the other, `gather()` loads both). AutoSprite "Cragg Horn" `cmy1iwpdq01p48vc19cgxhidy` (guard `cmy1iww2s01py8vc11lpoqaz8`, lying `cmy1iy3d0000ehwr2hdhmxs0o`) and "Cragg EX" `cmy1i4wen00ia139swj8foxa5` (guard `cmy1i52wy001ple4z6hpdjsl2`, lying `cmy1i631000mt139samuxupbr`); originals in `art/source/ch` and `cx`, bakers read `raw/ch`, `raw/cx`, `raw/cr` (`bake_fighter.py cragg|craggex` at 6.3 px a unit to save memory, `bake_fx.py cfx`).
650 health, armor .9. DvA shockwave (only who stands on the ground), D^A horn upper, D>A horn ram (short, wall), D^J sky slam (`carry: 'hug'`), DvJ pillar (`Match.pillars`: 20 hp, 10 s, two at most; blocks walkers and enemy shots, a flying victim bounces off and it always bursts (2026-12-25), `rubble` hurts the owner's enemies when it breaks), D>J shield (`absorbs()`: four shots from the front, 5.5 s, 10 MP back for each), DJA `needs: 0.5` sheds the armor (always allowed in practice). String and horn 15% weaker since the evening of 2026-12-25; the armour counts in the Vitality shown (`stats.ts`). Armour (`grit`, his wish, 2026-12-25): while CraggHack does a move of his own, 39 damage (6% of his health) does not stop him; whole again after 180 ticks without being hit; grabs go through; Cragg EX has none, but all his damage is 25% higher. EX's moves are ours: rush, fault line, landslide, meteor (`lands`), boulder. After his playtest (2026-12-25, evening): CraggHack's string is a true combo (`stun` on the first two hits, short end) and leads into the horn; the horn starts later and ends sooner; the pillar comes up 135 ahead. EX: D^J is a suplex now (`carry: 'over'`, `release.back`), the crack carries the victim along (seven small hits, same total), the boulder hits twice at 75% (`times`), the meteor picks up from the floor once per fall (`lifts` on `crater`), attack during the landslide grabs the leg and slams him down (`leggrab`, `legslam`, once per combo).

## BriefKees (2026-12-24)

Huge businessman on thin legs, briefcase as weapon; the look is Kries's own sheet (`art/source/bk/sheet.webp`), and the base drawing is cut straight from it (`tools/cut_briefkees.py`, portrait `tools/make_briefkees_portrait.py`). AutoSprite "BriefKees" `cmy24rica00k5hdgyc6f8ev5v`, poses "Guard HD" `cmy24rmg900kdhdgyjo4budvp`, "Guard small" `cmy25br6301jvebot26virswz` (wide swings), "Run" `cmy2570ri015phdgycg40ptup`, "Lying low" `cmy24ul3600r8hdgy3bztm1nh`; bakers `bake_fighter.py briefkees`, `bake_money.py` (page `vfx`: case, bundle, note).
Money (`Match.money`, `spill()`, `cash()` in `sim.ts`): falls out of the thrown case and on heavy hits with it; only he picks it up. Each bundle: 1% larger (`sizeOf`, his wish), 1% faster, 1.5% harder; at most 20; runs out nine seconds after the last one.
D>A case (short range, knocks down), D^A overhead smash (`behind`), DvA grab and stamp (`carry: 'pin'`) are his brief. After his playtest (2026-12-25): 20% smaller, 10% less damage; the third plain hit is a launcher straight up, jump follows (`chase.jump`, `follow`, `air1`, `air2`); stamp and overhead smash send them up high enough to go on. After his second playtest (2026-12-25, afternoon): the string is 10% weaker and ends in a straight punch that sends away (clip `straight`); jump now follows the overhead smash, which throws up once per combo (`once`); the stamp also once per combo (`most`); the deadline does a quarter more and is 20% wider; rings round big fighters are as big as they are (`BULK` in `fx.ts`). Ours, with Mundo and Sion in mind: D>J Hostile takeover (harder the longer he runs, `lane`), D^J Deadline (hold jump), DvJ Payday (`cashout`: money into health), DJA You're fired (shout, throws them away, breaks shots).

## IamKaos (2026-12-25)

Trans sorceress with staff and orb, moves after Kries's brief. An invented character; the look is our own drawing. Flag colours in sash, lining, ribbon and orb, light stubble (his wishes); the baker makes the light blue and pink stronger so that they survive the street light. AutoSprite "IamKaos stubble" `cmy2h2yoe006su30esniuzpcl`, poses "Guard" `cmy2h3420007bu30ef9isqg8l`, "Guard small" `cmy2h34wu007du30ejo16zznf`, "Lying low" `cmy2h5yfd006flrd3qu2tm3qm`, "Lying small" `cmy2h5z9q006jlrd3zdmobkdx`; originals in `art/source/ka`, bakers `bake_fighter.py iamkaos`, `bake_kaos.py` (page `efx`).
`Fighter.style` 0 fire, 1 ice, 2 lightning (`styled` shots: kind + number). `KAOS` in `sim.ts` holds the bubble and the gifts. Slow blast (plain attack), D>A ball, DvA totem (one at a time, two blows break it), D^A disc that stays, DvJ time bubble (7 s; enemies lose two ticks of five, their shots fly at 40%, she and friends inside take 25% less), D^J jump to a friend with a gift for both (10 s), DJA next element. Ours: without a friend D^J jumps away from the enemy; staff blow from a run. After his playtest (2026-12-25, evening): plain attack and jump attack 40% faster, damage and energy per shot lowered so that the damage per second stays (23 instead of 32; without that she won 86%), own sounds (`spit`); her lightning ball leaps to one more enemy (`chain`, `karc`); a totem hits and throws up where it comes out (`kroot`), stands 50% longer, one of each element at a time; the disc cuts three times as often for 150% in fire, throws small discs in ice (`sheds`, `kmini`, 10% of its damage each), is 50% larger in lightning. No D>J: he gave none. `ache` is damage that comes bit by bit and never beats anybody by itself.

## Choice of fighters and move list (2026-12-25)

His wish: hover or select shows Power, Vitality, Speed and Range (1 to 100, `src/stats.ts`, worked out from the fight's own numbers) and the fighter as he stands in the game (`tools/bake_idle.py`, run it after a new bake). On a touch screen the first tap shows, the second tap or Choose picks. Move list, flavour line and hint are in the pause menu now.

## Combos (2026-12-25)

Kries likes long combos, but they must be hard to do and need walls. `wear()` in `sim.ts`: the first 120 damage of a combo count in full (`Character.combo`: Kries 150, SJO 90, Cod1eh 65), then every blow does less, down to a quarter; a wall bounce gives 45 back. `tools/combos.test.ts` searches the best combos the rules allow (copy it to `test/` to run it).
After his playtest: SJO's takedown (D>J) ends on the floor and nothing follows. Cod1eh: kunai twice the damage and they knock down (60 energy), stars cost 12 energy, only make him flinch, the third knocks down and nobody who falls is hit by one; the rope stuns only as the first hit; the izuna drop bounces him up again, so a combo can go on (his wish, after a try without). SJO does 10% more damage since then, everywhere.

Kries is neutral in health (his wish, 2026-12-25): 500 health, normal damage taken; in return he runs slower (10, was 12). Mathilde is the fragile one (8% more damage taken).

`most` (his wish, 2026-12-25): IamKaos's ice ball and CraggHack's D^J work at most twice on the same victim in one combo; a third ice ball bursts, a third grab misses.

## Stage mode

Stage 1-1, Fortress Gate: six waves of EVS Fanboys and EVS Hunters over 2400 units. Rules in `src/sim/stage.ts`, picture in `src/view/fort.ts` (baked by `tools/bake_fort.py`). Alone, two on one keyboard, or in an online room (the host picks Fight or Stage 1). More players bring more enemies; a fallen friend stays down until the next part (1-1 to 1-2), and when the last one falls it is game over: again from 1-1. `tools/evs_text.py` turns the letters EVS round for enemies who face left. The last wave brings the boss Ironhide (`tools/bake_fighter.py ironhide`, AutoSprite `cmy14y8gw00gawcrejdqmqyr2`): he is stopped by blows like everybody else, and his health grows with the number of players. Drumsticks give health, oranges energy, for heroes only.

Stages 1-2 Barracks Yard, 1-3 Cell Block, 1-4 Barracks and 1-5 Throne Hall (2026-12-24) follow the mod: ordinary enemies get tougher (`tough`), each stage ends with its chief (Urrbot, DSS, BenniWr), and in the hall Eisomarto comes early and all five come at the end (`share` cuts their health, at most heroes + 1 of them at once, a beaten one leaves meat). Stage 1 is one road: it always starts at 1-1 and the next part begins by itself; after a defeat it starts again at 1-1 (`again()` in `main.ts`), his wish. Bot results per part (evening of 2026-12-24): 1-1 to 1-4 alone 33 to 8%, in pairs 89 to 47%; the hall in pairs 47%, three heroes 42%.

Bandits and hunters lie and get up faster and are open again sooner (`plain()` in `sim.ts`); hit sparks are about a third smaller than before, both his wish (2026-12-24, night).

## The computer's head (2026-12-24)
Kries's rule: no cheating. No boss has armor against being hit (only a bigger health bar), ice freezes them too, and they may end a landed string in a special like heroes. `src/sim/ai.ts` presses the same buttons as a player. `Head` holds the skill: it sees a blow or shot only `react` ticks after it starts (`danger`), decides once per blow whether to guard, step aside or answer, guards when toe to toe (`wary`) and when getting up, takes openings (`isOpen`), and goes on with a string only when it lands. About 30% of first blows are blocked. Bandits are clearly worse. Tests in `test/head.test.ts`.
Kries's Void Surge (D^J or D^A, hold to charge) has `lifts`: it picks up whoever lies on the floor, once per fall (`picked`), and he is free at once to go on.

## The computer thinks ahead (2026-12-26, his wish: "unbelievably easy to win")
Heroes and chiefs (not bandits, hunters or helpers) have a `mind` in `src/sim/ai.ts`: `src/sim/brain.ts` tries out what he could do (attack, run in, jump in, every special, steps, guard) in a copy of the fight, about a second ahead, against somebody who stands, guards or hits back (`trial`), and does what turns out best. Still no cheating: same buttons, same rules, and it sees a blow or shot only `react` ticks after it starts. The thinking is spread over three ticks (`ponder`), so no tick takes long. When a blow has landed it goes on with a combo from `src/sim/book.ts` (made by `tools/make_book.py` from what `tools/combos.test.ts` finds), but only with what the copy says cannot be escaped. From afar the old `HABITS` still decide. Everything is part of the match state, so rollback and replays hold.
Measured with `tools/duel.test.ts` against five simple human habits and the old computer: 81 to 89% won (before: 28 to 51%), 96% against the old one. IamKaos (14 to 55%) and Ironhide (45 to 73%) are the weakest in the computer's hands. Stage mode with computer heroes, alone / three, won of 11: 1-1 9/11, 1-2 6/10, 1-3 2/9, 1-4 1/11, hall 0/0, 2-1 7/9.

## Levels: Beginner, Normal, Hard, Insane (2026-12-26, evening, his wish: "god tier")
He stomped the look-ahead computer above: jumping in with a kick from afar beat it every single time, it opened with single specials, and hardly combined. That one is now Beginner (level 0). `src/sim/master.ts` is the other three, `Match.level` says which, `LEVELS` how they differ: reaction (6, 4, 2 ticks), how many steps of a combo it looks ahead, slips and pauses; never health or damage. It weighs its plans against what the other one may do now and mixes them so that it cannot be read (`choose`), counts his habits (`watch`), values a blow by the combo it opens (`worthOf`, `src/sim/book.ts`), looks for the way on after every blow that lands (`route`), saves energy for combos, guards, steps aside, waits for whoever is on the floor. Chosen in stage mode, with the place, and by the host of a room (`dod-skill-1`, Normal at first, his wish); ranked matches keep level 0, because the referee replays them without a level. Bandits and hunters stay as they were.
Test it with `tools/duel.test.ts` (every fighter against scripted players and older levels) and above all `tools/cheese.test.ts`, which tries every single trick again and again: on Beginner jumping in from afar wins 100%, on Hard and Insane any trick wins 0 to 4% on average. Won by Normal / Hard / Insane: against an experienced script 83 / 95 / 96%, against Beginner 49 / 74 / 79%. On Insane a combo that starts with a plain A does 144 to 222 damage (middle value). Weakest in its hands: IamKaos.

## Places
`src/view/scenes.ts` holds every place except the street and the Fortress Gate as a list of lights, flags, hanging lamps, air and extras; `tools/bake_places.py` makes the pictures from `art/source/places`. For fights: Rainy Street, Arctic, Mine, Sky Garden Café, chosen after the fighters or by the host. Stage places are redrawn after Kries's own paintings in the mod. New place: pictures, an entry in `LOOKS`, its id in `ARENAS` or `STAGES`, a menu picture in `src/assets/ui`.

## Harder chiefs (2026-12-25, evening, his wish)
He found stage mode too easy, the last fight above all. Chiefs have 720 to 900 health (were 480 to 600), get energy twice as fast and use more specials. At half health they rage once (`src/sim/rage.ts`, `Fighter.rage`): a roar that throws everybody near back, full energy, 20% harder blows; every blow still stops them. In the hall all five walk in together (`together`), each with 500 health like a hero (`health`), and all of them go for you at once, at full strength (his wish: no holding back). Every extra player brings clearly more Fanboys and Hunters, also in the hall. Bots, 1/2/3 heroes, won of 44: 1-1 14/23/32, 1-2 2/9/17, 1-3 2/19/25, 1-4 1/11/18, hall 0/0/0 (three bots last about a minute against the five).

## Stage mode in ink (2026-12-25, night, his wish)
He found the stage places blurry; now all five are ink drawings like the Rainy Street, daylight kept where his paintings have it, doors and beds at the size of the fighters. How: his paintings (`art/stages` in the mod's repo) and our older pictures cut into squares (`art/source/ink/in`), uploaded to AutoSprite as "characters" and redrawn with `generate_pose` (3 credits each, prompt: "full game stage background, not a character. Redraw the whole scene edge to edge with exactly the same composition ... bold black ink outlines ... Full bleed"), pieces in `art/source/ink/pieces`, sewn together by `tools/stitch_ink.py`, baked by `tools/bake_places.py lamps cells barr hall yard` and `tools/bake_fort.py`. Lamps and flags were left out of the drawings because the game moves them; `room()` prints where they belong (`LOOKS` in `src/view/scenes.ts`). A picture that comes back grey: ask again and name the colours.
## Stage 2, the KeeN clan

2-1 Lost Village (`village`): his picture (`art/source/keen/lost_village.png`) in the middle, both ends drawn on (`art/source/ink/village.webp`), baked with `tools/bake_places.py village`, which also makes the khaki banner with his K (`keenflag.webp`). Music is a stand-in (`urban_jungle.mp3`).
`STAGES` holds both stages in a row; the first figure of a name says which stage (`actOf`, `startOf`, `ACTS`). A road goes on by itself only within a stage; Enter after 1-5 leads to 2-1.
Enemies (sources `art/source/kb kh kt kw`, baker tables KBAN KHUNT KTHAI KBEAR): `keenban` KeeN Bandit (three-hit string, elbow charge), `keenhunt` KeeN Hunter (quicker shot, three gold arrows on one knee, shot kind `gilt`), `keenthai` KeeN Kickboxer (flying knee, flying kick), `keenbear` KeeN Brawler (slide kick, a throw that a guard does not stop). 
**Ways out** (from stage 2 on, his wish; stage 1 stays one road): `exits` of a level in `STAGES`, each `up` (a door), `down` (a hole in the floor) or `on` (past the right end), with `to` = id of the next level, empty while that is not built. After the last wave they open (`ways` in `src/sim/stage.ts`); every hero still standing has to be in the same one or nothing happens, without a time limit; the computer follows the players. `onward` says where a cleared level leads, `src/view/ways.ts` draws hole, door light, arrows and the fade.
Stage 2 is only in the menu and the online room once stage 1 is beaten (`acts` in `src/menu.ts`: profile stats `far`, or `dod-far-1` in the browser). In the private copy five taps on the title of the stage page open everything; not on the public pages.
Boss of 2-1: `keentitan`, shown as NeymarMD, the player name of a KeeN clan member like all names in the game, so it stays (Kries's idea: half titan, half footballer; he pummels with the stone arm and kicks trick shots at faces). Own design in KeeN colours, not a likeness of a real player. Sources `art/source/ti`, baker table KTITAN, ball `tfx`. D>A straight shot at face height, D>J flicks it up, turns and bends it (`bends`), D^J overhead kick, the ball bounces along the floor (`bounces`), D^A uppercut, DvA grabs through a guard and pummels on the floor. `tee` is the ball before he meets it, `loose` the one that springs off a face (`rebound`), both harmless.
Computer heroes win 2-1 3, 12 and 11 times of 44 with one, two and three heroes.

NEXT, stage 2: forest, against the KeeN clan, gold K in a ring (`art/source/keen/keen_logo.png`). He brings five pictures and will tell about the bosses. Forest samples in `art/concept/ink`.

## The chiefs of stage 1 (2026-12-24)
Redrawn from Kries's own mod sprites, moves after the mod's LF2 types. Urrbot: ice ball that freezes (`ice`, state `dizzy` with `iced`), row of icicles, uppercut. DSS: fire ball, somersault kick with a second one, three kicks and a punch. BenniWr: violet ball, palm dash, flurry, rising fist, long ray for 250 energy. Eisomarto: bullets, bullet storm, two dagger cuts, three knives, rising spin kick. AutoSprite ids: Urrbot `cmy1r6g0i002ol6dektukj4ol`, DSS `cmy1r6h5o0030l6dec0plv12m`, BenniWr `cmy1r6i4v003bl6deeqxq5uw5`, Eisomarto `cmy1r6j23000wqi4s5fvmdpma`; originals in `art/source/{u,d,w,o}`, their shots in `art/source/fx_bosses.webp` (`bake_fx.py bfx`). Enemies never roll: they have no drawings for it.

**Reworked 2026-12-26 (his wish).** Every chief has a string of plain blows of his own at normal speed that is a true combo, launchers that can be followed with jump or attack (`chase`), and starters in `src/combos.ts`. Ironhide: tank (860 health, swing, punch, chop). Urrbot: ice (jab, sweep, frost palms that slow, `chill`), a much quicker D^A. DSS: quick and strong kicks. BenniWr: fastest feet, four blows. Eisomarto: poke, dagger, point-blank shot. Their shots start about 15% earlier and fly faster, not Ironhide's. NeymarMD: a ball that has bounced stays about seven seconds (`loose`, at most three); attack next to it kicks it on at the nearest enemy (`again`), DvJ calls it back and kicks it from anywhere (`recall`), without a ball it is a plain kick; every kick on is 15% softer. D^J is a real overhead kick with three balls: near, middle, far. Hit boxes were cut to the drawings, also Sjo's knee (`tools/reach.test.ts` compares them).

## Feel and balance

- Buttons pressed a little early still count (`EARLY` in `src/sim/sim.ts`), also during hit-stop. A plain blow that lands can go straight into any special; its end can be left by walking, jumping or blocking.
- A mix of Streets of Rage and Little Fighter: energy hardly comes back by waiting, but every plain blow that lands gives some. Shots fly less far, areas hurt less the more people are in them, and a blow knocks small shots out of the air (`SWAT`).
- Kries's run kick follows his own six drawings over Firzen's sheet; it has to be on the same model as his other moves (an earlier redraw had another head and coat). A new shadow throws two void daggers.
- Kries is the combo fighter: five plain hits (jab, straight, knee, cut, finisher), up + attack in between launches, attack follows into the air for three more, and D J A after a hit trades places with the shadow and goes on with the knee. Blows on the ground stop in front of an opponent instead of walking through him.

## Look

Black, bone and blood. Menu in `src/menu.ts`, life bars in `src/hud.ts`, all styling in `src/style.css`. Fonts (OFL): UnifrakturCook, Anton, Barlow Condensed.

"Boss Appears" (`music/boss_appears.mp3`) starts when Ironhide walks in; "SFA MAX" (`music/sfa_max.mp3`) plays on the title screen.

## Practice
Menu > Practice. `practice(m, does, energy)` in `sim.ts` marks a match: no one drops below 1 health and everybody refills on recovery; the dummy stands, blocks, jumps or fights. `Match.practice` also counts last hit, combo and best combo. On screen: move list left, damage right; settings in the pause menu.

## Music
By place: Arctic "Artic Rhymes", mine "Gold Rush" (the liked one), café "Miyako ZRT - Panema", stages 1-2 to 1-5 the mod's own tracks, "Boss 1" for the chiefs in the hall and "Boss Appears" for the others. All Kries's own Suno songs, his choice.

`public/music/urban_jungle.mp3` is Kries's own track "Urban Jungle" (Suno, from the mod's Sunset Rooftop stage), looped whole. Songs start as soon as their first 20 seconds are in and the whole song takes over at the same spot; the title song is fetched while the game loads, so it plays right at the first tap. A browser allows no sound before a click or key press, so the page opens with a title screen ("Press any key", `Menu.title`) unless it is allowed already. Its on/off is in Controls and remembered.

## Godschalk after his first playtest (2026-12-23)
A bullets: the second in a row knocks down; at most 2 bullets hit one fighter until he is back up (`Fighter.shot`). Beam starts at tick 24 and reaches 300 (was 11 and 640). Skulls at 25 and 34 (was 11 and 16). Reload after 240 ticks (8 s) without attacking, jumping, blocking or being hit. J4Jc3's hammer shock: 55 to each side (was 110).
Since 2026-12-25, his wishes: skulls leave at once (tick 5, the beam keeps its delay) and grow with the enemies, `swarm()`: 2, then 3 against two, 4 against three, at most 6; each looks for another enemy first (`Shot.aim`). Run attack is a slide (clip `slide`), D>J a judo hip throw (`carry: 'hip'`, clip `hip`, goes through a block).

## Online (2026-12-24)
Friends meet through a 4-character room code or the link `#room-CODE`, up to 6 players, the computer fills empty places. No server of our own: browsers connect to each other (WebRTC), introduced by the free public PeerJS server; the host's browser passes buttons on.
- `src/net/rollback.ts`: rollback (own buttons 1 tick late, at most 10 ticks of guessing, then waiting). Works because `src/sim` is deterministic: keep it that way (no Math.random, no clock). Checksums every 60 ticks; a match that drifts is replaced by the host's.
- `src/net/room.ts`: lobby, start, leaving (the computer takes over), speed matching between host and guests. `__BUILD__` = last commit touching `src/sim` or `src/net`; different builds can't play together, so commit before building.
- The Claude artifact can't open connections, so online play needs its own https page (GitHub Pages of this repo, branch `gh-pages`: https://kries-dev.github.io/DoDFighterVS/). `tools/deploy.sh` puts the current commit there; it is what friends play, so only when Kries says so.
- `tools/nettest.mjs N [delay]` plays a real match between N browsers. Start `npx peerjs --host 127.0.0.1 --port 9123 --path /` and serve `dist` on 127.0.0.1:5302 first.

## Accounts and profiles

`src/account/`: `record.ts` counts what one player does in a fight (tested in `test/record.test.ts`), `account.ts` talks to Firebase (project `dod-fighter`: login by email with a confirmed address or Google; Firestore for names and profiles), `pages.ts` draws the pages. Without an account the numbers stay in the browser and go along when somebody makes one. `users/{uid}` holds name, date and stats; `names/{name}` keeps every name unique. Changing a name (Profile, Change name) keeps stats and rating and frees the old one; the referee reads the new one from the profile (`PUT /ladder/me`). The rules are `firebase/firestore.rules` and have to be pasted in the Firebase console after a change. Practice and two players on one keyboard are not counted. These numbers come from the player's own browser: **the ladder may never use them**, only what our own server has played itself. To test: `firebase emulators:start --project dod-fighter` in `firebase/`, then `npm run dev` and open `/?emu`.

## The server

`server/install.sh` puts the game on https://fighter.thedodclan.com from the Oracle server (Caddy, with its own certificate), next to the mod's relay, and looks every two minutes for a newer version on branch `live`. `tools/live.sh CLONE` builds the current commit and puts it there; every version stays in that branch. **Once the address is in use, that is what players get: only when Kries says so.** The script also makes a read-only key (`/etc/dod-web/key.pub`) that has to be added to the repository as a deploy key before it becomes private.

## Ranked

Two ratings (his decision): 1 vs 1, and Team games for 2 vs 2 and 3 vs 3 together. `server/referee/` runs on the server beside the page (service `dod-referee`, Caddy passes `/ladder/*` on): `main.ts` checks the login with Google's own certificates, keeps the queues and starts the tables; `table.ts` is one match; `ladder.ts` ratings and matchmaking; `firebase.ts` logins, names and the optional copy of the ladder in Firestore (only with a service key that Kries puts in `/etc/dod-web/firebase.json` himself).
The browsers send nothing but buttons. The first word counts, everybody gets the buttons as the server has them, and the match that decides is played on the server. Leaving, 8 seconds of silence or holding everybody up for 25 seconds in all is a loss. After ten matches a day against the same person nothing is won or lost. Every match is kept as a tape (seed and buttons, the last 1000) in `/var/lib/dod-referee/matches`. What it cannot stop: somebody else or a program pressing the buttons, and two people arranging results.
In a browser the referee is a host who does not play (`Room.rank`). A new version of the referee waits until running matches are over. Tests: `test/referee.test.ts`; by hand: emulators, `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 FIRESTORE_EMULATOR_HOST=127.0.0.1:8088 DATA=/tmp/x node dist/server/referee.mjs` and the page with `/?emu&ref=8100`.

## Starter combos

`src/combos.ts` holds three easy combos for every fighter (`STARTERS`) and `Coach`, which lights up each step that lands in practice. They also stand in the move list. `test/starters.test.ts` performs them all from three distances: a balance change that breaks one fails the test. The full guide (easy, medium, hard, insane) is his doc "DoD Fighter combos", made with `tools/combos.test.ts` (PLAIN, STEPS, RUNS, EASY, WALL say how hard they may be).

**J4Jc3 (his changes, 2026-12-25):** string slower and 20% weaker, the third blow launches straight up and jump follows it (`chase` to `follow`, then the jump kick); giant swing 20% weaker; the bodyguard runs at about half speed, as a set-up; fire breath burns (`burn`) instead of blowing away. His lightning reaches 15% less far, is 15% smaller all round, and picks up whoever lies on the floor, once per fall, without giving the combo new room (Void Surge does). Win rate between computers went from 52 to 42%. IamKaos having few real combos is his design choice: she is the mage with range and utility.

## Arctic, Mine and Sky Garden Cafe in ink (2026-12-26, his wish)
Style of the Rainy Street, lots of movement. Drawings: `art/concept/arenas` (pieces redrawn by AutoSprite, sewn by `tools/stitch_arenas.py`; the fishing hole in the middle of the ice was painted out by hand afterwards, so do not sew the arctic again without that), baked by `tools/bake_arenas.py`, which also makes `*mask.webp` (red: flickering light, green: swing, blue: aurora, stones, clouds) and the loose things. What moves: `src/view/alive.ts`. Fountain, lift shaft and balloon sky are clean plates (`pieces/pl*.webp`) with the moving part drawn over them.
## Admin page
Main menu, Admin (`src/admin.ts`): any character on both sides in any place, practice, any wave of any stage, a switch for "cannot lose". Offline only, nothing counts for stats or unlocks. On the public pages it shows only for accounts in `ADMINS` (Firebase uid; the first is the account "Kries"); in the private copy it is always there, because accounts do not work inside Claude. The code of the page is public, so this keeps the menu tidy; it is not a secret.
## Computer allies in stage mode
Stage page, Computer allies: none to three, chosen after the players' own fighters. Not in online rooms yet.
