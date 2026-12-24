"""The letters under the logo, turned round, for a fighter who faces left (the whole drawing is mirrored then).
The disc is symmetrical, so only the letters need it. turned(frame) -> (patch bgra, x, y) or None."""
import cv2, numpy as np
el=lambda n: cv2.getStructuringElement(2,(n,n))
def letters(f,purple=False):
    a=f[...,3]; c=f[...,:3].astype(int); H,W=a.shape; solid=a>60; hi=c.max(2); lo=c.min(2)
    pur=((c[...,0]-c[...,1]>50)&(c[...,0]>80)&(c[...,0]>c[...,2]+12)&solid).astype('uint8'); dark=(hi<92)&solid
    if purple: dark|=(c[...,0]<128)&(c[...,0]>c[...,1]+18)&solid; pur&=(c[...,0]>132)                 # his shirt is purple too, darker than the disc
    white=((lo>118)&(hi-lo<56)&(a>200)).astype('uint8'); n,l,s,m=cv2.connectedComponentsWithStats(white,connectivity=4)
    pn,pl,ps,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(pur,cv2.MORPH_CLOSE,el(13))); disc=np.zeros((H,W),'uint8')
    for q in range(1,pn):                                                              # a disc lies on black cloth and has white in or round it
        if ps[q,4]<120: continue
        k=(pl==q).astype('uint8'); r=(cv2.dilate(k,el(13))>0)&(k==0); r2=(cv2.dilate(k,el(31))>0)&(cv2.dilate(k,el(17))==0)&solid
        if white[r].mean()>.05 and r2.any() and dark[r2].mean()>.08: disc|=k
    if not disc.any(): return None
    far=cv2.distanceTransform(1-disc,2,5); T=np.zeros((H,W),bool)
    for cut in (0,8):                                                                  # whole letters first, then those that touch the ring
        n,l,s,m=cv2.connectedComponentsWithStats(((white>0)&(far>cut)).astype('uint8'),connectivity=4)
        for q in range(1,n):
            x,y,w,h,A=s[q]
            if A<14 or A>1500 or max(w,h)>75: continue
            x0,x1,y0,y1=max(0,x-9),min(W,x+w+9),max(0,y-9),min(H,y+h+9); k=(l[y0:y1,x0:x1]==q).astype('uint8'); D=far[y0:y1,x0:x1][k>0]
            if D.max()>62 or D.max()<(18 if cut else 11) or np.median(D)<6 or (T[y0:y1,x0:x1]&(k>0)).any(): continue   # ring and V hug the purple
            r=(cv2.dilate(k,el(9))>0)&(k==0); rr=c[y0:y1,x0:x1][r]; skin=((rr[:,2]-rr[:,0]>45)).mean()
            if skin>.34 or (a[y0:y1,x0:x1][r]<60).mean()>.36 or dark[y0:y1,x0:x1][r].mean()<.3: continue
            if cut: k=((cv2.dilate(k,el(11))>0)&(white[y0:y1,x0:x1]>0)&(far[y0:y1,x0:x1]>3)).astype('uint8')
            T[y0:y1,x0:x1]|=k>0
    if not T.any(): return None
    n,l,s,m=cv2.connectedComponentsWithStats(cv2.dilate(T.astype('uint8'),el(13))); w=[T[l==q].sum() for q in range(1,n)]; T&=l==1+int(np.argmax(w))
    return (T,dark,disc) if T.sum()>70 else None
def turned(f,purple=False):
    L=letters(f,purple)
    if L is None: return None
    T,dark,disc=L; H,W=T.shape; yy,xx=np.mgrid[:H,:W]; ys,xs=np.where(T); o=np.array([xs.mean(),ys.mean()]); dy,dx=np.where(disc>0); u0=o-np.array([dx.mean(),dy.mean()]); u0/=np.hypot(*u0); best=None
    soft=cv2.GaussianBlur(T.astype('float32'),(0,0),2.2); base=.6*np.degrees(np.arctan2(u0[0],u0[1]))
    for th in np.arange(-45,46,3)+base:                                                # the block of letters is about symmetrical round its own middle
        r=np.radians(th); u=np.array([np.sin(r),np.cos(r)]); v=np.array([u[1],-u[0]]); t=(xs-o[0])*v[0]+(ys-o[1])*v[1]; t0=(np.percentile(t,2)+np.percentile(t,98))/2
        X=np.clip(np.rint(xs-2*(t-t0)*v[0]).astype(int),0,W-1); Y=np.clip(np.rint(ys-2*(t-t0)*v[1]).astype(int),0,H-1); sc=soft[Y,X].mean()-.003*abs(th-base)
        if best is None or sc>best[0]: best=(sc,v,t0)
    _,v,t0=best; t=(xx-o[0])*v[0]+(yy-o[1])*v[1]-t0; mx=(xx-2*t*v[0]).astype('float32'); my=(yy-2*t*v[1]).astype('float32')
    grow=cv2.dilate(T.astype('uint8'),el(9)); area=(grow>0)|(cv2.remap(grow,mx,my,0)>0)
    cloth=cv2.morphologyEx((dark|T).astype('uint8'),cv2.MORPH_CLOSE,el(7)); cloth[cv2.dilate(disc,el(3))>0]=0
    c=f[...,:3].astype(int); odd=((c[...,2]-c[...,0]>40)|(f[...,3]<200)).astype('uint8'); cloth[cv2.dilate(odd,el(3))>0]=0
    other=((c.min(2)>118)&~T).astype('uint8'); cloth[cv2.dilate(other,el(3))>0]=0
    ok=cv2.remap(cloth.astype('float32'),mx,my,1); plain=np.median(f[...,:3][dark&area],0) if (dark&area).any() else np.array([26,22,22]); src=cv2.remap(f[...,:3],mx,my,cv2.INTER_CUBIC); ok=np.clip(ok*1.4-.4,0,1)[...,None]; out=src*ok+plain*(1-ok)
    al=cv2.GaussianBlur((area&(cloth>0)).astype('float32'),(3,3),0)*(cloth>0); ys,xs=np.where(al>0)
    if len(ys)==0: return None
    x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    return np.dstack([out,(al*255)])[y0:y1,x0:x1].astype('uint8'),int(x0),int(y0)
