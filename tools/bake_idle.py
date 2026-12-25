#!/usr/bin/env python3
"""The living picture under the choice of fighters: 12 idle frames of every hero side by side, all at the same scale. python3 tools/bake_idle.py [NAME ...]"""
import json,sys,os,cv2,numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); FILE={'darthnox':'nox'}; W,H,FOOT,K=400,320,302,2.95      # K: pixels a unit
ALL=['darthnox','kries','mathilde','cod1eh','j4jc3','godschalk','sjo','jeth','briefkees','iamkaos','cragg']
for who in sys.argv[1:] or ALL:
    n=FILE.get(who,who); d=json.load(open(f'src/assets/hd/{n}.json')); s=K/d['ppu']; pages={}; S=np.zeros((H,W*12,4),np.float32); F=d['clips']['idle']
    cx=np.mean([r[3]/2-r[5] for r in F])*s; lean=np.clip(cx*.6,-40,40)                                       # what sticks out on one side moves the figure a little to the other
    for i,(p,x,y,w,h,ax,ay,*_) in enumerate(F[:12]):
        if p not in pages: pages[p]=cv2.imread(f'public/art/{n}{p}.webp' if d['pages']>1 or os.path.exists(f'public/art/{n}0.webp') else f'public/art/{n}.webp',-1)
        f=pages[p][y:y+h,x:x+w].astype(np.float32); f[...,:3]*=f[...,3:]/255; f=cv2.resize(f,(round(w*s),round(h*s)),interpolation=cv2.INTER_AREA); X=round(W/2-ax*s-lean); Y=round(FOOT-ay*s); hh,ww=f.shape[:2]
        a0,b0=max(0,-X),max(0,-Y); a1,b1=min(ww,W-X),min(hh,H-Y); S[Y+b0:Y+b1,i*W+X+a0:i*W+X+a1]=f[b0:b1,a0:a1]
        if a0 or b0 or a1<ww or b1<hh: print(who,i,'cut',a0,b0,ww-a1,hh-b1)
    S[...,:3]*=255/np.maximum(S[...,3:],1); out=f'public/art/idle_{who}.webp'; cv2.imwrite(out,np.clip(S,0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,84]); print(who,os.path.getsize(out)//1024,'KB')
