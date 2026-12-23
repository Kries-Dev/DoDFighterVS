"""Makes public/sfx from CC0 recordings (github.com/Robj1925/free-sfx-library, folder given as argument).
Every take is a mix of layers: (file, level, speed, delay in s, longest length in s). Writes src/view/sfx.json."""
import glob, json, os, subprocess, sys
import numpy as np
SR = 44100; here = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); lib = sys.argv[1] + '/sounds/'
L = 'lavender-cc0-sounds/'; I = L + 'kenney_impactsounds/Audio/impact'; W = L + 'warfork-cc0/sounds/weapons/'; P = L + 'warfork-cc0/sounds/players/'
R = L + '80-CC0-RPG-SFX/'; K = L + 'Micro Pack - Kitchen Knives/'; O = L + 'Micro Pack - Organic Wooshes/'; S = L + 'sci-fi-sounds/Audio/'
B = L + '25-CC0-bang-sfx/'; M = L + '100-CC0-wood-metal-SFX/'; F = L + '75-cc0-breaking-falling-hit-sfx/bfh1_'; G = L + 'kenney_rpgaudio/Audio/'
C = L + '100-CC0-SFX/'; D = L + '100-cc0-sfx-2/sfx100v2_'; SL = L + '40-cc0-water-splash-slime-sfx/'; Z = 'sfx-kit/'
def many(n, f): return [f(i) for i in range(n)]
MIX = {
 # blows
 'hit_fist': many(4, lambda i: [(f'{I}Punch_medium_00{i}.ogg', 1, 1.05), (f'{I}Soft_heavy_00{i}.ogg', .5, 1.2), (f'{I}Generic_light_00{i}.ogg', .5, 1.1), (f'{Z}impacts/impact-medium-hard.wav', .35, 1.1)]),
 'hit_heavy': many(4, lambda i: [(f'{I}Punch_heavy_00{i}.ogg', 1, .95), (f'{B}bang_0{[2,4,7,9][i]}.ogg', .35, .8, 0, .25), (f'{Z}impacts/impact-deep-firm.wav', .7, 1), (f'{F}wood_hit_0{i%3+1}.ogg', .35, .9)]),
 'hit_blade': many(3, lambda i: [(f'{W}blade_hitflsh{i+1}.ogg', .8, 1.05, 0, .28), (f'{I}Punch_medium_00{i}.ogg', .7, 1), (f'{R}blade_0{i+1}.ogg', .35, .9), (f'{G}knifeSlice2.ogg', .4, .9+.08*i, .01)]),
 'hit_wood': many(4, lambda i: [(f'{M}wood_hit_0{[4,3,7,8][i]}.ogg', .8, .95), (f'{I}Wood_medium_00{i}.ogg', .8, .9), (f'{I}Punch_medium_00{i}.ogg', .8, 1)]),
 # weapons through the air
 'swish_fist': many(4, lambda i: [(f'{O}Swish {[1,2,4,6][i]}.wav', 1, .85), (f'{Z}whooshes/whoosh-fast-soft.wav', .5, 1.15+.08*i)]),
 'swish_blade': many(3, lambda i: [(f'{Z}whooshes/whoosh-fast-hard.wav', .8, 1+.08*i), (f'{W}blade_strike{i+1}.ogg', .35, 1.15, 0, .3), (f'{O}Classic Swish {i+1}.wav', .6, .9)]),
 'swish_staff': many(3, lambda i: [(f'{Z}whooshes/whoosh-fast-medium.wav', .8, .72+.06*i), (f'{O}Classic Swish {i+1}.wav', .9, .65), ('soundkit/sfx/bamboo-swoosh-3.wav', .35, 1.1+.1*i, 0, .3)]),
 'throw': many(3, lambda i: [(f'{W}bladegun_strong_fire.ogg', .6, 1+.1*i), (f'{O}Swish {i+1}.wav', .8, 1.25), (f'{R}blade_0{i+1}.ogg', .25, 1.2)]),
 'draw': many(2, lambda i: [(f'{K}Small Knife - Unsheath 1.wav', .8, .95+.12*i, 0, .5), (f'{R}blade_0{i+2}.ogg', .5, .85, .12)]),
 'sheathe': [[(f'{G}metalClick.ogg', .8, 1.1), (f'{R}lock_02.ogg', .6, 1), (f'{K}Small Knife - Unsheath 2.wav', .3, 1.1)]],
 # defence
 'guard': many(3, lambda i: [(f'{I}Soft_heavy_00{i}.ogg', .9, 1.1), (f'{M}wood_hit_0{[7,8,9][i]}.ogg', .5, 1), (f'{I}Plank_medium_00{i}.ogg', .5, 1)]),
 'guard_blade': many(3, lambda i: [(f'{I}Metal_light_00{i}.ogg', .8, 1.2), (f'{M}metal_hit_0{[1,4,5][i]}.ogg', .6, .9), (f'{W}blade_hitwall{i%2+1}.ogg', .6, 1.05, 0, .4), (f'{I}Soft_heavy_00{i}.ogg', .4, 1.2)]),
 'guard_break': [[(f'{F}glass_breaking_01.ogg', .55, .8), (f'{I}Plate_heavy_000.ogg', .9, 1), (f'{B}cannon_03.ogg', .5, .8), (f'{M}metal_sheet_04.ogg', .4, .9)]],
 # bodies
 'fall': many(3, lambda i: [(f'{I}Soft_heavy_00{i+1}.ogg', 1, .8), (f'{SL}splash_{["02","14","15"][i]}.ogg', .4, .9, .02, .45), (f'{I}Punch_heavy_00{i}.ogg', .5, .8)]),
 'step': many(3, lambda i: [(f'{D}footstep_wet_0{i+1}.ogg', 1, 1.05), (f'{L}kenney_impactsounds/Audio/footstep_concrete_00{i}.ogg', .7, 1)]),
 'grab': many(2, lambda i: [(f'{G}cloth{i+1}.ogg', .9, 1.2, 0, .3), (f'{I}Punch_medium_00{i}.ogg', .8, .9), (f'{G}handleSmallLeather.ogg', .5, 1, .03, .3)]),
 # guns and light
 'gun': many(3, lambda i: [(f'{B}shot_0{i+1}.ogg', 1, .95), (f'{B}cannon_0{[3,5,4][i]}.ogg', .6, 1.1), (f'{Z}impacts/impact-deep-hard.wav', .5, 1.2), (f'{W}ric{i%2+1}.ogg', .12, 1, .05)]),
 'reload': [[(f'{Z}mechanical/mechanical-ratchet-light.wav', .6, 1), (f'{R}lock_01.ogg', .8, 1.1, .16), (f'{Z}mechanical/mechanical-latch-heavy.wav', .9, 1, .3)]],
 'empty': [[(f'{R}lock_02.ogg', 1, 1.2), (f'{G}metalLatch.ogg', .5, 1.2, 0, .15)]],
 'laser': [[(f'{S}laserLarge_004.ogg', .8, .8), (f'{W}laser_strong_fire.ogg', .7, 1), (f'{W}laser_strong_quad_hum.ogg', .7, 1, .1), (f'{W}laser_strong_quad_hum.ogg', .5, 1.3, .45), (f'{S}forceField_000.ogg', .4, 1.5, .1), (f'{S}forceField_002.ogg', .35, 1.2, .5), (f'{B}cannon_04.ogg', .5, .7)]],
 # skills
 'thunder': [[(f'{B}cannon_05.ogg', .7, 1.1), (f'{W}electrobolt_strong.ogg', .8, 1), (f'{Z}cinematic-hits/cinematic-thunder-big.wav', 1, 1, .02, 2.6), (f'{S}explosionCrunch_001.ogg', .5, 1, .03)]],
 'fire': [[(f'{R}spell_fire_04.ogg', .9, .7), (f'{R}spell_fire_03.ogg', .9, .85, .15), (f'{W}rocket_fly_strong.ogg', .6, .8, .05, 1.2), (f'{R}spell_fire_06.ogg', .6, .7, .5)]],
 'slam': many(2, lambda i: [(f'{I}Mining_00{i}.ogg', .9, .85), (f'{Z}cinematic-hits/cinematic-thunder-massive.wav', .35, 1.3, .02, .9), (f'{F}rock_breaking_0{i+1}.ogg', .5, .8, .02), (f'{F}rock_falling_0{[1,3][i]}.ogg', .35, .8, .1), (f'{Z}booms-and-bass/boom-hit-strong.wav', .9, 1)]),
 'wind': [[(f'{Z}whooshes/whoosh-slow-hard.wav', .9, .75), (f'{O}Twirl 2.wav', .9, .8), (f'{D}air_01.ogg', .35, .6, .2, 1.5), (f'{Z}whooshes/whoosh-slow-medium.wav', .8, .9, .55)]],
 'dark': [[(f'{B}cannon_04.ogg', .7, .6), (f'{W}rocket_strong_explosion.ogg', .9, 1), (f'{S}lowFrequency_explosion_000.ogg', .8, .9), (f'{Z}reverse-whooshes/reverse-whoosh-short-strong.wav', .4, 1), (f'{S}explosionCrunch_002.ogg', .35, .7, .05), (f'{Z}booms-and-bass/boom-drop-strong.wav', .6, 1.2, .05, 1.2)]],
 'tear': [[(f'{Z}reverse-whooshes/reverse-whoosh-short-strong.wav', .8, 1.1), (f'{W}blade_strike3.ogg', .7, .6, .1), (f'{W}bladegun_strong_hit_3.ogg', .45, .7, .15), (f'{S}forceField_001.ogg', .5, .7, .1), (f'{B}bang_03.ogg', .5, .7, .28)]],
 'wave': [[(f'{Z}whooshes/whoosh-medium-hard.wav', 1, .9), (f'{W}blade_strike1.ogg', .6, .7), (f'{S}forceField_003.ogg', .35, 1.2, .05)]],
 'blink': [[(f'{Z}appear-and-vanish/appear-burst.wav', .5, .8), (f'{Z}reverse-whooshes/reverse-whoosh-short-soft.wav', .6, 1.6), (f'{S}forceField_001.ogg', .4, 1.4), (f'{O}Swish 5.wav', .6, .8, .12)]],
 'smoke': [[(f'{Z}appear-and-vanish/appear-poof.wav', 1, .7), (f'{B}fw_06.ogg', .6, .7), (f'{D}air_03.ogg', .3, .5, .05)]],
 'coin': many(2, lambda i: [(f'{R}item_coins_0{i+1}.ogg', .9, 1.15), (f'{R}item_coins_03.ogg', .4, 1.3, .04)]),
 'safe': [[(f'{I}Plate_heavy_004.ogg', 1, .8), (f'{C}gong_02.ogg', .5, .6), (f'{I}Mining_002.ogg', .8, .9), (f'{M}metal_slam_01.ogg', .8, .8), (f'{F}metal_falling_01.ogg', .4, .8, .12)]],
 'heal': [[(f'{L}kenney_impactsounds/Audio/impactBell_heavy_000.ogg', .3, 2), (f'{Z}appear-and-vanish/appear-materialise.wav', .8, 1.3), (f'{R}item_gem_02.ogg', .4, .8, .1), (f'{R}item_gem_03.ogg', .4, 1, .28), (f'{R}item_gem_01.ogg', .35, 1.2, .45)]],
 'drink': [[(f'{L}40-cc0-water-splash-slime-sfx/bubble_02.ogg', 1, .9), (f'{L}40-cc0-water-splash-slime-sfx/bubble_02.ogg', 1, 1, .24), (f'{L}40-cc0-water-splash-slime-sfx/bubble_02.ogg', .9, .85, .48), (f'{L}80-CC0-creature-SFX/eat_02.ogg', .5, 1.1, .24)]],
 'whip': [[('soundkit/sfx/light-rope-whoosh.wav', .8, 1.2, 0, .5), (f'{O}Swish 6.wav', .8, .9, .05), (f'{B}shot_02.ogg', .3, 1.6, .17), (f'{R}chain_02.ogg', .25, .9, .02)]],
 'skull': [[(f'{R}spell_fire_01.ogg', .9, .7), (f'{R}creature_misc_02.ogg', .4, .7), (f'{Z}whooshes/whoosh-medium-hard.wav', .7, .8), (f'{R}spell_fire_07.ogg', .6, .8)]],
 'whistle': [[('whistle', 1)]],
 # voices
 'effort_m': [[(f'{P}male/{f}.ogg', 1, 1)] for f in ('jump_1', 'jump_2', 'dash_1', 'dash_2')],
 'effort_f': [[(f'{P}female/{f}.ogg', 1, 1)] for f in ('jump_1', 'jump_2', 'dash_1', 'dash_2')],
 'hurt_m': [[(f'{P}male/{f}.ogg', 1, 1)] for f in ('pain25', 'pain50', 'pain75', 'pain100')],
 'hurt_f': [[(f'{P}female/{f}.ogg', 1, 1)] for f in ('pain25', 'pain50', 'pain75', 'pain100')],
 'ko': [[(f'{P}male/death.ogg', 1, 1)]], 'ko_f': [[(f'{P}female/death.ogg', 1, 1)]],
}
cache = {}
def whistle():  # two fingers: a tone that jumps up and slides down, with breath in it
    t = np.arange(int(.62 * SR)) / SR; hz = np.where(t < .16, 1750 + 5200 * t, 2650 - 1500 * (t - .16) ** 1.3)
    w = np.sin(2 * np.pi * np.cumsum(hz * (1 + .006 * np.sin(2 * np.pi * 31 * t))) / SR); n = np.random.default_rng(1).normal(0, 1, len(t)); n = np.convolve(n, np.sin(np.arange(24) * .34), 'same')
    e = np.minimum(1, t / .015) * np.minimum(1, (.62 - t) / .12) * (1 - .75 * np.exp(-((t - .165) / .012) ** 2)); return (w + .03 * n) * e
cache['whistle'] = whistle()
def load(p):
    if p not in cache:
        assert os.path.exists(lib + p), p
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', lib + p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
        a = np.abs(x); on = max(0, int(np.argmax(a > a.max() * .06)) - 60); x = x[on:]; cache[p] = x / a.max()
    return cache[p]
def layer(p, level=1, speed=1, delay=0, longest=9):
    x = load(p); x = np.interp(np.arange(0, len(x) - 1, speed), np.arange(len(x)), x)[:int(longest * SR)] * level
    n = min(len(x), int(.05 * SR)); x[-n:] *= np.linspace(1, 0, n)
    return np.concatenate([np.zeros(int(delay * SR)), x])
def take(layers):
    parts = [layer(*l) for l in layers]; y = np.zeros(max(map(len, parts)))
    for p in parts: y[:len(p)] += p
    f = np.fft.rfft(y); hz = np.fft.rfftfreq(len(y), 1 / SR); f *= np.clip((hz - 25) / 25, 0, 1); y = np.fft.irfft(f, len(y))  # no rumble below hearing
    env = np.sqrt(np.convolve(y**2, np.ones(2205) / 2205, 'same')); y *= .3 / env.max()                                      # one loudness for all
    y = np.tanh(y * 1.1); y *= min(1, .9 / np.abs(y).max()); live = np.where(np.abs(y) > .004)[0][-1]; y = y[:live + 1]; n = min(len(y), 400); y[-n:] *= np.linspace(1, 0, n)
    return y.astype(np.float32)
out = f'{here}/public/sfx'; os.makedirs(out, exist_ok=True)
for old in glob.glob(out + '/*.mp3'): os.remove(old)
total = 0
for name, takes in MIX.items():
    for i, t in enumerate(takes):
        y = take(t); f = f'{out}/{name}_{i+1}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', f], input=y.tobytes(), check=True); total += os.path.getsize(f)
        if '-v' in sys.argv: print(name, i + 1, f'{len(y)/SR:.2f}s peak {np.abs(y).max():.2f} loudest at {np.argmax(np.abs(y))/SR:.2f}')
json.dump({k: len(v) for k, v in MIX.items()}, open(f'{here}/src/view/sfx.json', 'w'))
print(len(MIX), 'sounds,', sum(map(len, MIX.values())), 'takes,', total // 1024, 'KB')
