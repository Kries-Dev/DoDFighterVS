#!/usr/bin/env python3
"""The square ink pieces from AutoSprite -> whole pictures in art/source/ink. python3 tools/stitch_ink.py [NAME ...]
Pieces: art/source/ink/pieces/NAME0.webp and so on; the squares they were drawn from are in art/source/ink/in."""
import numpy as np, cv2, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); I='art/source/ink/pieces/'; O='art/source/ink/'
SETS={'cells':(2000,667,(0,444,889,1333)),'barr':(2000,667,(0,444,889,1333)),'hall':(2000,667,(0,444,889,1333)),
      'yfar':(1920,960,(0,480,960)),'yground':(1920,960,(0,480,960)),'ffar':(1776,895,(0,440,881)),'fground':(1776,895,(0,440,881))}
NAME={'yfar':'yard_far','yground':'yard_ground','ffar':'fort_far','fground':'fort_ground'}
def seam(a,b):                                                       # where two neighbours look most alike, from top to bottom
    d=np.abs(cv2.GaussianBlur(a,(0,0),2)-cv2.GaussianBlur(b,(0,0),2)).sum(2); h,w=d.shape; c=d.copy()
    for y in range(1,h): p=np.pad(c[y-1],1,constant_values=1e9); c[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    x=int(c[-1,8:-8].argmin())+8; s=np.zeros(h,int)
    for y in range(h-1,-1,-1):
        s[y]=x
        if y: l=max(8,x-1); x=l+int(c[y-1,l:min(w-8,x+2)].argmin())
    return s
for n in sys.argv[1:] or SETS:
    W,H,xs=SETS[n]; k=1024/H; out=None
    for i,x in enumerate(xs):
        p=cv2.imread(f'{I}{n}{i}.webp').astype(np.float32); X=round(x*k)
        if out is None: out=p; continue
        ov=out.shape[1]-X; a,b=out[:,X:],p[:,:ov]
        # light and colour drift between two drawings: the newcomer is led over to its own tone
        g=[cv2.GaussianBlur(q,(0,0),60)+4 for q in (a,b)]; r=np.clip(g[0]/g[1],.75,1.33); edge=r[:,-1:].repeat(1024-ov,1); fade=np.linspace(1,0,1024-ov)[None,:,None]; p*=np.concatenate([r,1+(edge-1)*fade],1); b=p[:,:ov]
        s=seam(a,b); m=np.clip((np.arange(ov)[None]-s[:,None])/6+.5,0,1)[...,None]
        out=np.concatenate([out[:,:X],a*(1-m)+b*m,p[:,ov:]],1); print(n,i,'seam',s.min(),s.max(),'of',ov)
    cv2.imwrite(f'{O}{NAME.get(n,n)}.webp',out.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,95]); print(n,out.shape)
