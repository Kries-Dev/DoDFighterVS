#!/usr/bin/env python3
"""The five ink squares of an arena -> one long picture (4490x1024 for 1600 units). Pieces: art/concept/arenas/pieces/{A,M,C}{0,g0,1,g1,2}.webp"""
import cv2, numpy as np, os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../art/concept/arenas')
def seam(a,b):
    d=np.abs(cv2.GaussianBlur(a,(0,0),1.5)-cv2.GaussianBlur(b,(0,0),1.5)).sum(2); h,w=d.shape; c=d.copy()
    for y in range(1,h): p=np.pad(c[y-1],1,constant_values=1e9); c[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    x=int(c[-1,8:-8].argmin())+8; s=np.zeros(h,int)
    for y in range(h-1,-1,-1):
        s[y]=x
        if y: l=max(6,x-1); x=l+int(c[y-1,l:min(w-6,x+2)].argmin())
    return s
def align(p,ref,x0,x1):                                             # a redrawn strip can sit a few pixels off
    g=lambda q:cv2.GaussianBlur(cv2.cvtColor(q.clip(0,255).astype('uint8'),cv2.COLOR_BGR2GRAY),(0,0),1).astype(np.float32)
    a,b=g(ref),g(p[:,x0:x1]); best=(1e9,0,0)
    for dy in range(-14,15,1):
        for dx in range(-14,15,1):
            A=a[20+max(0,dy):1004+min(0,dy),16+max(0,dx):a.shape[1]-16+min(0,dx)]; B=b[20+max(0,-dy):1004+min(0,-dy),16+max(0,-dx):a.shape[1]-16+min(0,-dx)]
            h=min(A.shape[0],B.shape[0]); w=min(A.shape[1],B.shape[1]); e=float(np.abs(A[:h:3,:w:2]-B[:h:3,:w:2]).mean())
            if e<best[0]: best=(e,dx,dy)
    return best
if __name__=='__main__':
  for a,n in (('A','arctic'),('M','mine'),('C','cafe')):
    P=[cv2.imread(f'pieces/{a}{k}.webp').astype(np.float32) for k in('0','g0','1','g1','2')]; X=[0,867,1733,2600,3466]; out=P[0]
    for i in range(1,5):
        x=X[i]; p=P[i]; ov=out.shape[1]-x
        l=align(p,out[:,x:],0,ov); print(n,i,'overlap',ov,'off',l)
        A,B=out[:,x:],p[:,:ov]
        r=np.clip((cv2.GaussianBlur(A,(0,0),50)+4)/(cv2.GaussianBlur(B,(0,0),50)+4),.75,1.33); e=r[:,-1:].repeat(1024-ov,1); f=np.linspace(1,0,1024-ov)[None,:,None]
        if i%2: p=p*np.concatenate([r,1+(e-1)*f],1)
        s=seam(A,p[:,:ov]); m=np.clip((np.arange(ov)[None]-s[:,None])/5+.5,0,1)[...,None]
        out=np.concatenate([out[:,:x],A*(1-m)+p[:,:ov]*m,p[:,ov:]],1)
    cv2.imwrite(f'{n}.webp',out.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,95]); print(n,out.shape)
