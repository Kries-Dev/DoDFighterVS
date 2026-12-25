#!/usr/bin/env python3
"""IamKaos's page: totems, balls and discs in three elements (raw/ka/fx.png), her whirlwind (raw/ka/whirl.png), and lightning, breath and ice made from pages the others already have. python3 tools/bake_kaos.py"""
import numpy as np,cv2,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); items=[]
def add(n,i,f,ax,ay,s=1):
    a=f[...,3]; ys,xs=np.where(a>6); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; f=f[y0:y1,x0:x1].copy(); f[f[...,3]==0]=0
    if s!=1: p=f.astype(np.float32); p[...,:3]*=p[...,3:]/255; p=cv2.resize(p,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); f=np.clip(np.dstack([p[...,:3]*255/np.maximum(p[...,3:],1),p[...,3:]]),0,255).astype('uint8')
    items.append((n,i,cv2.copyMakeBorder(f,2,2,2,2,cv2.BORDER_CONSTANT),(ax-x0)*s+2,(ay-y0)*s+2))
g=cv2.imread('raw/ka/fx.png',-1); C=g.shape[0]/3; a=g[...,3].astype(int); g[...,3]=np.clip((a-10)*1.06,0,255)
rows=[(0,int(C*1.35)),(int(C*1.4),int(C*2.1)),(int(C*2.2),int(C*2.9))]
for r,n in enumerate(('totem','ball','disc')):
    for e,c in enumerate((0,2,1)):                                  # in the picture: fire, lightning, ice
        f=np.zeros_like(g); y0,y1=rows[r]; x0,x1=int(C*c),int(C*(c+1)); f[y0:y1,x0:x1]=g[y0:y1,x0:x1]; k=f[...,3]>150; ys,xs=np.where(k)
        if n=='totem': b=xs[ys>ys.max()-30]; ax,ay=(b.min()+b.max())/2,ys.max()
        elif n=='ball': ax,ay=xs.max()-(ys.max()-ys.min())*.45,(ys.min()+ys.max())/2      # the middle of the ball, its tail behind it
        else: ax,ay=xs.max()-120,(ys.min()+ys.max())/2
        add(f'{n}{e}',0,f,ax,ay)
im=cv2.imread('raw/ka/whirl.png',-1); d=json.load(open('raw/ka/whirl.json'))['frames']
for i,k in enumerate((0,2,4,6,18,20,22)): r=d[str(k)]; f=im[r['y']:r['y']+512,r['x']:r['x']+512].copy(); add('whirl',i,f,256,500)
def other(page,clip,name,s,paint=None):
    d=json.load(open(f'src/assets/hd/{page}.json')); p=cv2.imread(f'public/art/{page}.webp',-1)
    for i,(_,x,y,w,h,ax,ay,*_) in enumerate(d['clips'][clip]):
        f=p[y:y+h,x:x+w].copy(); f=paint(f) if paint else f; add(name,i,f,ax,ay,s)
def blue(f):                                                        # violet lightning -> blue, its yellow stays
    b,gr,r=[f[...,q].astype(float) for q in range(3)]; k=np.clip((np.minimum(r,b)-gr)/60,0,1)*np.clip((b-r+70)/60,0,1); f=f.copy(); f[...,2]=r*(1-k)+gr*.8*k; f[...,1]=np.clip(gr*(1-k)+(gr*.6+r*.42)*k,0,255); return f
other('mfx','bolt','bolt',.62,blue); other('mfx','fire','fire',.55); other('bfx','icicle','icicle',1)
P=4096; items.sort(key=lambda t:-t[2].shape[0]); X=Y=SH=0; at=[]
for it in items:
    h,w=it[2].shape[:2]
    if X+w+4>P: X=0; Y+=SH+4; SH=0
    SH=max(SH,h); at.append((X,Y)); X+=w+4
H=(Y+SH+4+3)//4*4; pg=np.zeros((H,P,4),'uint8'); meta={}
for (n,i,f,ax,ay),(x,y) in zip(items,at): h,w=f.shape[:2]; pg[y:y+h,x:x+w]=f; meta.setdefault(n,{})[i]=[0,x,y,w,h,round(float(ax),1),round(float(ay),1)]
meta={n:[m[i] for i in sorted(m)] for n,m in meta.items()}
cv2.imwrite('public/art/efx.webp',pg,[cv2.IMWRITE_WEBP_QUALITY,90]); json.dump({'pages':1,'h':[H],'clips':meta},open('src/assets/hd/efx.json','w'),separators=(',',':')); print(H,{n:len(m) for n,m in meta.items()},{n:m[0][3:] for n,m in meta.items()},os.path.getsize('public/art/efx.webp')//1024)
A=pg[...,3:]/255.; b=np.full((H,P,3),90.); cv2.imwrite('/tmp/efx.jpg',cv2.resize((b*(1-A)+pg[...,:3]*A).astype('uint8'),None,fx=.4,fy=.4))
