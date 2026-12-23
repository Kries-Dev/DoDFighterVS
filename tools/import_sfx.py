"""Pixabay downloads -> public/sfx. Usage: import_sfx.py FOLDER (files keep Pixabay's name, ending in the sound's number).
Trims silence, limits the length, brings everything to one loudness, mono mp3. Writes src/view/sfx.json (what exists)."""
import glob, json, os, re, subprocess, sys
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
want = json.load(open(f'{here}/tools/sfx.json')); out = f'{here}/public/sfx'; os.makedirs(out, exist_ok=True)
LONG = {'thunder': 2.5, 'fire': 1.6, 'laser': 1.4, 'wind': 1.8, 'dark': 1.6, 'heal': 1.6, 'smoke': 1.2, 'slam': 1.4, 'drink': 1.2, 'ko': 1.5, 'skull': 1.3, 'tear': 1.1, 'coin': 0.9, 'reload': 1.0, 'whistle': 0.9}
have, missing = {}, []
for name, ids in want.items():
    n = 0
    for i in ids:
        hit = sorted(glob.glob(f'{sys.argv[1]}/*-{i}*.mp3'))
        if not hit: missing.append((name, i)); continue
        n += 1; t = LONG.get(name, 0.7); dst = f'{out}/{name}_{n}.mp3'
        chain = f'silenceremove=start_periods=1:start_threshold=-38dB,atrim=0:{t},afade=t=out:st={t*0.7}:d={t*0.3}'
        peak = subprocess.run(['ffmpeg', '-hide_banner', '-i', hit[0], '-ac', '1', '-af', chain + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
        mean, top = (float(re.search(k + r'_volume: (-?[\d.]+)', peak)[1]) for k in ('mean', 'max'))
        gain = min(-16 - mean, -1.5 - top + 5)  # up to 5 dB into the limiter
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', hit[0], '-ac', '1', '-ar', '44100', '-af', f'{chain},volume={gain}dB,alimiter=limit=0.85:level=0', '-b:a', '96k', dst], check=True)
    if n: have[name] = n
json.dump(have, open(f'{here}/src/view/sfx.json', 'w'))
print(len(have), 'names,', sum(have.values()), 'takes; missing', missing)
