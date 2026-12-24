#!/usr/bin/env python3
"""Stage 1-1, Fortress Gate: far picture, ground and props -> layers. python3 tools/bake_fort.py (needs /home/claude/esr)
Everything after the painting of Kries (art/source/fort/painting.webp); the banner is cut from it."""
import sys; sys.path.insert(0,'/home/claude/esr')
import numpy as np, cv2, os
from fast import up
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); R='art/source/fort/'; O='public/art/'
S=5; W=2400; UP,DN=240,150; N=4
rd=lambda n: cv2.imread(R+n+'.webp')[...,::-1]
def big(im,t=600):                                                   # upscale in tiles: gentler on memory
    H,w=im.shape[:2]; o=np.zeros((H*4,w*4,3),'uint8')
    for y in range(0,H,t):
        for x in range(0,w,t):
            y0,x0=max(0,y-12),max(0,x-12); p=up(im[y0:y+t+12,x0:x+t+12]); h=min(t,H-y)*4; q=min(t,w-x)*4; o[y*4:y*4+h,x*4:x*4+q]=p[(y-y0)*4:(y-y0)*4+h,(x-x0)*4:(x-x0)*4+q]
    return o
wr=lambda n,i,q=84: cv2.imwrite(O+n,cv2.cvtColor(i,cv2.COLOR_RGBA2BGRA) if i.shape[2]==4 else i[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q])
far=cv2.resize(big(rd('far')),(4096,2066),interpolation=cv2.INTER_AREA); wr('fortfar.webp',far,82)
# ground: three stretches, every second one mirrored, squeezed to the low camera
g=rd('ground'); g=g[int(.03*len(g)):int(.80*len(g))]; G=cv2.resize(big(g),(1000*S,(DN+14)*S),interpolation=cv2.INTER_AREA).astype(np.float32)
row=np.zeros((len(G),W*S,3),np.float32); rn=np.random.default_rng(2); L=110*S
for x,src in ((0,G),(890,G[:,::-1][:,300*S:]),(1480,G[:,70*S:])):   # joined along a ragged line, so nothing mirrors
    X=x*S; w=min(len(src[0]),W*S-X); m=np.ones((len(G),w,1),np.float32)
    if x: n=cv2.GaussianBlur(cv2.resize(rn.random((24,40)).astype(np.float32),(L,len(G)),interpolation=cv2.INTER_CUBIC),(0,0),6); m[:,:L,0]=np.clip((np.linspace(-.25,1.25,L)[None]-n)*1.7+.5,0,1)
    row[:,X:X+w]=row[:,X:X+w]*(1-m)+src[:,:w]*m
yy=np.linspace(0,1,row.shape[0])[:,None,None]; row*=1.04-.16*yy
out=np.zeros(((UP+DN)*S,W*S,4),np.float32); y0=(UP-14)*S; out[y0:,:,:3]=row; edge=np.clip(np.arange(row.shape[0])/(5*S),0,1)[:,None]; out[y0:,:,3]=255*edge
def key(im):
    b=big(im).astype(np.float32); m=np.minimum(b[...,0],b[...,2])-b[...,1]; a=np.clip(1-(m-40)/110,0,1); b[...,0]=np.minimum(b[...,0],b[...,1]+np.where(m>25,40,255)); b[...,2]=np.minimum(b[...,2],b[...,1]+np.where(m>25,10,255)); return np.dstack([b,a*255])
def cut(im,base):                                                    # separate things standing on the line at row `base`
    A=key(im); A=A[:base*4]; col=(A[...,3]>120).sum(0)>6; xs=np.where(np.diff(np.r_[0,col.astype(int),0]))[0].reshape(-1,2); L=[]
    for a,b in xs:
        if L and a-L[-1][1]<24: L[-1][1]=b
        elif b-a>60: L.append([a,b])
    r=[]
    for a,b in L:
        p=A[:,a:b]; t=np.where((p[...,3]>120).sum(1)>2)[0][0]; r.append(p[max(0,t-4):])
    return r
def baseline(im):                                                    # the black line under everything
    m=(im.max(2)<70).mean(1); return int(np.argmax(m))
a,p=rd('arch'),rd('props'); A=cut(a,baseline(a)-1); P=cut(p,baseline(p)-1); print([x.shape[:2] for x in A],[x.shape[:2] for x in P])
arch,wall=A[:2]; crates,barrels,_,sand,tower,fence,truck=P
if __name__=='__main__' and '-v' in sys.argv:
    for i,x in enumerate(A+P): cv2.imwrite(f'/tmp/prop{i}.png',cv2.cvtColor(np.clip(x,0,255).astype('uint8'),cv2.COLOR_RGBA2BGRA))
def put(im,x,tall,y=-2,flip=False,shade=1.):
    k=tall*S/im.shape[0]; q=cv2.resize(im,(max(1,round(im.shape[1]*k)),round(tall*S)),interpolation=cv2.INTER_AREA); q=q[:,::-1] if flip else q; h,w=q.shape[:2]; X=round(x*S-w/2); Y=round((UP-y)*S)-h
    # soft shadow to the right on the ground: the sun is low on the left
    sh=np.zeros(out.shape[:2],np.float32); cv2.ellipse(sh,(round(x*S+w*.12),Y+h-2*S),(round(w*.56),4*S),0,0,360,1,-1); y1=max(0,Y+h-12*S); sh[y1:Y+h+14*S]=cv2.GaussianBlur(sh[y1:Y+h+14*S],(0,0),2*S); out[...,:3]*=1-.5*sh[...,None]*(out[...,3:]>0)
    a0,b0=max(0,-X),min(w,out.shape[1]-X); t0=max(0,-Y); q=q[t0:,a0:b0]; o=out[Y+t0:Y+h,X+a0:X+b0]; al=q[...,3:]/255; o[...,:3]=o[...,:3]*(1-al)+q[...,:3]*shade*al; o[...,3:]=np.maximum(o[...,3:],q[...,3:])
for x in range(260,2260,118): put(fence,x,56,6,shade=.92)
put(tower,690,196,5); put(tower,1790,196,5,True)
put(arch,150,236,1); put(crates,420,50,1); put(barrels,497,38,1); put(barrels,518,38,-3); put(sand,850,34,-3); put(truck,1130,92,0); put(barrels,1258,38,0,True); put(barrels,1280,38,-4); put(wall,1445,238,1); put(crates,1575,50,0,True); put(sand,1690,34,-3,True); put(sand,1960,34,-3); put(crates,2065,54,0); put(arch,2255,238,1,True)
o=np.clip(out,0,255).astype('uint8')
for i in range(N): wr(f'fort{i}.webp',o[:,i*W//N*S:(i+1)*W//N*S])
pt=cv2.imread(R+'painting.webp')[...,::-1]; f=np.float32([[1840+(562-500)/2.4,30+185/2.2],[1840+(797-500)/2.4,30+105/2.2],[1840+(797-500)/2.4,30+700/2.2],[1840+(565-500)/2.4,30+720/2.2]]); M=cv2.getPerspectiveTransform(f,np.float32([[0,0],[100,0],[100,270],[0,270]])); fl=big(cv2.warpPerspective(pt,M,(100,270),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)); fl=np.clip(fl.astype(np.float32)*1.12,0,255).astype('uint8')
rng=np.random.default_rng(4); x=np.arange(400); tear=960+40*np.interp(x,np.arange(0,420,18),rng.uniform(-1,1,24)); al=np.clip(tear[None]-np.arange(1080)[:,None],0,1)*255; fl=np.dstack([fl,al.astype('uint8')]); wr('banner.webp',fl,88)
q=o.astype(np.float32); k=q[...,3:]/255; bg=cv2.resize(far,(W*S,round(W*S*.504)))[-(UP+DN)*S-900:-900][:len(q)]; pv=q[...,:3]*k+bg*(1-k); cv2.imwrite('/tmp/fort.png',cv2.resize(pv.astype('uint8'),(2400,390),interpolation=cv2.INTER_AREA)[...,::-1])
