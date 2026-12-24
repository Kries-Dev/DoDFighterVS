#!/usr/bin/env python3
"""AutoSprite results -> raw/x. DIR JOBS.txt SHEETS.txt "jobid8=name ..." ; the two files are saved answers of list_jobs and list_spritesheets"""
import json,subprocess,os,sys
D,J,S,M=sys.argv[1:5]; r=lambda p:(lambda t:json.JSONDecoder().raw_decode(t[t.index('{'):])[0])(open(p).read())['items']
order=dict(p.split('=') for p in M.split()); S={i['id']:i for i in r(S)}
for j in r(J):
    n=order.get(j['jobId'][3:11]); 
    if not n or os.path.exists(f'{D}/{n}.json'): continue
    i=(j.get('spritesheetIds') or [''])[0]
    if j['status']!='succeeded' or i not in S: print(n,j['status']); continue
    for k,e in (('sheetUrl','png'),('atlasUrl','json')): subprocess.run(['curl','-s','-o',f'{D}/{n}.{e}',S[i][k]])
    print(n,S[i]['frameCount'],S[i]['frameWidth'])
