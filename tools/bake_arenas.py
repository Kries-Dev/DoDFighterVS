#!/usr/bin/env python3
"""Arctic, Mine and Sky Garden Cafe in ink (2026-12-26): art/concept/arenas/*.webp -> panels, a map of what moves (*mask.webp) and the loose things.
python3 tools/bake_arenas.py [arctic|mine|cafe|things ...]   (needs /home/claude/esr). D: places measured in a 2324 px wide print of the picture, y from its top."""
import sys; sys.path.insert(0,'/home/claude/esr')
import cv2,numpy as np,os
from fast import up
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); A='art/concept/arenas/'; O='public/art/'; os.makedirs('raw/cache/ar',exist_ok=True)
S=5; TOP=231; U=365/1024; D=.6885; ux=lambda x:x*D; uy=lambda y:TOP-y*D      # units of the game
wr=lambda n,i,q=84:(cv2.imwrite(O+n+'.webp',i.clip(0,255).astype('uint8'),[64,q]),print(n,i.shape,os.path.getsize(O+n+'.webp')//1024,'KB'))
def plate(n):                                                        # the picture without what moves by itself
    im=cv2.imread(A+n+'.webp').astype(np.float32)
    for m,f,x,y,s,box in(('cafe','plfount',2736,270,440,(75,70,545,540)),('mine','pllift',3950,110,512,(120,-30,440,560)),('cafe','plball',1313,46,300,(190,150,420,440))):
        if m!=n: continue
        p=cv2.resize(cv2.imread(A+'pieces/'+f+'.webp'),(s,s),interpolation=cv2.INTER_AREA).astype(np.float32); k=s/600; b=np.zeros((s,s),np.float32); cv2.rectangle(b,(int(box[0]*k),int(box[1]*k)),(int(box[2]*k),int(box[3]*k)),1,-1); b=cv2.GaussianBlur(b,(0,0),5)[...,None]
        if f=='pllift': b[0:3]*=np.linspace(0,1,3)[:,None,None]
        im[y:y+s,x:x+s]=im[y:y+s,x:x+s]*(1-b)+p*b
    return im
def big(n,im,t=512):
    c=f'raw/cache/ar/{n}.png'
    if os.path.exists(c): return cv2.imread(c)
    im=im.clip(0,255).astype('uint8'); h0,w0=im.shape[:2]; q=np.zeros((h0*2,w0*2,3),'uint8')
    for y in range(0,h0,t):
        for x in range(0,w0,t):
            y0,x0=max(0,y-12),max(0,x-12); p=up(np.ascontiguousarray(im[y0:y+t+12,x0:x+t+12,::-1]))[...,::-1]; h,k=min(t,h0-y),min(t,w0-x); z=p[(y-y0)*4:(y-y0+h)*4,(x-x0)*4:(x-x0+k)*4]; q[y*2:(y+h)*2,x*2:(x+k)*2]=cv2.resize(z,(k*2,h*2),interpolation=cv2.INTER_AREA)
    cv2.imwrite(c,q); return q
def ink(n):
    b=big(n,plate(n)); o=cv2.resize(b,(1600*S,365*S),interpolation=cv2.INTER_AREA); o=cv2.copyMakeBorder(o,(240-TOP)*S,16*S,0,0,cv2.BORDER_REFLECT)
    for i in range(4): wr(f'{n}{i}',o[:,i*2000:(i+1)*2000],84)
    return cv2.resize(o,(1600,390),interpolation=cv2.INTER_AREA).astype(np.float32)
Y,X=np.mgrid[0:390,0:1600].astype(np.float32); Y=240-Y
def blob(x,y,a,b): return np.exp(-((X-ux(x))/(a*D))**2-((Y-uy(y))/(b*D))**2)
def soft(m,s=2.): return cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
def mask(n,p,lamps,sway,b,special):                                  # red: how a light flickers, green: how far it swings, blue: aurora, stones or clouds
    h=cv2.cvtColor(p.astype('uint8'),cv2.COLOR_BGR2HSV).astype(np.float32); hue,sat,val=h[...,0],h[...,1]/255,h[...,2]/255; warm=soft((hue<34)*(val>.5)*val,1.2); r=np.zeros_like(X); g=np.zeros_like(X)
    for x,y,a,c in lamps: r=np.maximum(r,blob(x,y,a*1.15,c*1.15)*(.2+.8*warm))
    for x,y,a,c,k,top in sway: g=np.maximum(g,blob(x,y,a,c)*k/4*(np.clip((uy(top)-Y)/18,0,1) if top else 1))
    wr(n+'mask',np.dstack([special(hue,sat,val),g,r])*255,92)
def arctic():
    p=ink('arctic')
    def sky(hue,sat,val): a=soft((hue>40)*(hue<165)*(sat>.42)*(val>.3)*(Y>uy(232)),3)*np.clip((Y-uy(222))/30,0,1); return a*np.clip(1-1.7*soft((val<.15)*(Y<uy(20))|(sat<.25)&(val>.3),3),0,1)
    mask('arctic',p,[(385,212,40,30),(478,212,18,22),(440,212,14,16),(1055,228,16,16),(1300,258,55,26),(1355,205,16,18),(1840,292,18,22),(1955,300,34,30),(1605,262,14,20)],[(1110,185,40,55,3.4,120),(1240,120,45,55,4,68),(1660,180,40,42,4,0)],None,sky)
def mine():
    p=ink('mine')
    def gem(hue,sat,val):
        o=np.zeros_like(X)
        for x,y,a,b in[(1560,150,90,130),(1690,240,80,70),(1960,170,90,130),(760,190,70,90),(920,150,90,110),(180,170,80,110),(35,190,50,110),(480,200,40,80),(170,245,30,30),(465,215,25,30)]: o=np.maximum(o,blob(x,y,a*1.2,b*1.2))
        return soft(o*sat*val*(Y>8),1)
    mask('mine',p,[(352,157,24,26),(840,132,24,26),(1402,122,24,28),(2076,132,22,26),(670,186,14,18),(655,218,14,40),(1282,255,40,30)],[(352,160,14,24,1.6,136),(840,135,16,26,2.4,106),(1402,126,16,28,2.4,92),(2076,136,14,26,2.2,108),(1030,195,14,60,2.4,150)],None,gem)
def cafe():
    p=ink('cafe')
    def sky(hue,sat,val):
        m=np.clip((Y-uy(134))/8,0,1)
        for x0,x1,y0 in((280,322,95),(305,650,62),(800,858,100),(900,1300,30),(1360,1415,95),(1800,2400,0)): m=np.minimum(m,1-soft((X>ux(x0)-6)*(X<ux(x1)+6)*(Y<uy(y0)+6),5)*1.0)
        for x0,x1,y1 in((660,798,238),(862,900,238),(1302,1358,238),(1418,1452,238),(1025,1190,180)): m=np.maximum(m,soft((X>ux(x0)+4)*(X<ux(x1)-4)*(Y>uy(y1)+5),4)*(1 if x1-x0>80 else .5))
        return m
    mask('cafe',p,[(2020,300,60,60),(275,190,0.1,0.1)],[(140,195,62,45,1.5,0),(1735,205,55,42,1.5,0),(1830,190,30,40,1.3,0),(2230,205,50,42,1.5,0),(960,180,32,90,1,0),(1225,180,32,90,1,0),(1105,62,130,18,.8,0),(620,185,24,24,1.6,162),(330,185,18,30,1,0),(520,165,24,20,1.2,150),(700,300,60,16,.9,0),(1350,300,55,14,.9,0),(365,300,40,30,1,0),(1105,212,60,12,.6,0),(1900,205,60,12,.6,0)],None,sky)
def strip(n,sheet,frames,tall,box,px=5,q=86):                        # frames side by side; tall: units, box: x0 y0 x1 y1 of one cell
    im=cv2.imread(sheet,-1).astype(np.float32); c=im.shape[1]//5; im[...,:3]*=im[...,3:]/255; F=[im[i//5*c:i//5*c+c,i%5*c:i%5*c+c] for i in range(25)]; al=np.max([f[...,3] for f in F],0); ys,xs=np.where(al>40); x0,x1,y0,y1=xs.min()-2,xs.max()+3,ys.min()-2,ys.max()+2; h0=np.where(F[0][...,3]>40)[0]; k=tall*px/(h0.max()-h0.min())
    o=[]
    for i in frames: f=cv2.copyMakeBorder(F[i],8,8,8,8,cv2.BORDER_CONSTANT)[y0+8:y1+8,x0+8:x1+8]; f=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); o.append(f)
    o=np.concatenate(o,1); o[...,:3]*=255/np.maximum(o[...,3:],1); wr(n,o,q); w,h=(x1-x0)*k/px,(y1-y0)*k/px; print(n,len(frames),'frames, one is',round(w,1),'x',round(h,1),'units, middle at',round(((xs[al[ys,xs]>40].mean())-x0)*k/px,1))
def things():
    T='art/source/arenas/'
    a=cv2.imread(A+'cafe.webp').astype(np.float32); q=a[46:346,1313:1613]; m=np.zeros((600,600),np.uint8)             # balloon: outline by hand
    cv2.ellipse(m,(304,262),(88,87),0,180,360,255,-1); cv2.fillPoly(m,[np.array([[216,262],[392,262],[390,282],[372,318],[345,345],[326,357],[322,392],[318,418],[283,418],[280,390],[276,357],[262,345],[236,318],[219,282]])],255)
    m=cv2.resize(cv2.GaussianBlur(m,(0,0),1.2),(300,300),interpolation=cv2.INTER_AREA); b=np.dstack([q,m])[84:213,105:199]; b=np.dstack([up(np.ascontiguousarray(b[...,:3].clip(0,255).astype('uint8')[...,::-1]))[...,::-1],cv2.resize(b[...,3],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)]); b=cv2.resize(b.astype(np.float32),None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA); wr('balloon',b,90); print('balloon units',94*U,129*U,'middle',(1313+152)*U,TOP-(46+148.5)*U)
    a=cv2.imread(A+'mine.webp').astype(np.float32); q=a[110:622,3950:4462]; k=512/600; m=np.zeros((512,512),np.uint8); cv2.fillPoly(m,[(np.array([[154,218],[346,218],[428,224],[428,528],[346,537],[156,537]])*k).round().astype(int)],255)
    y0,y1,x0,x1=int(214*k),int(542*k),int(150*k),int(432*k); b=np.dstack([up(np.ascontiguousarray(q[y0:y1,x0:x1].clip(0,255).astype('uint8')[...,::-1]))[...,::-1],cv2.resize(cv2.GaussianBlur(m,(0,0),.8)[y0:y1,x0:x1],None,fx=4,fy=4)]); b=cv2.resize(b.astype(np.float32),None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA); wr('liftcage',b,88); print('cage units',(x1-x0)*U,(y1-y0)*U,'middle',(3950+(x0+x1)/2)*U,TOP-(110+(y0+y1)/2)*U)
    # the lift's wheel: its one clean eighth, eight times, so that it can turn
    s=up(np.ascontiguousarray(a[20:260,4192:4432].clip(0,255).astype('uint8')[...,::-1]))[...,::-1].astype(np.float32); c=(int(((1431-1120)/560*220+2170*1.932-4192)*4),int((268/560*220+20*1.932-20)*4)); R=int(152/560*220*4); yy,xx=np.mgrid[-R:R,-R:R].astype(np.float32); an=np.arctan2(yy,xx); r=np.hypot(xx,yy); e=(an-np.pi+np.pi/8)%(np.pi/4)-np.pi/8+np.pi
    w=cv2.remap(s,c[0]+r*np.cos(e),c[1]+r*np.sin(e),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); w=np.dstack([w,np.clip((R-2-r)/2,0,1)*255]); w=cv2.resize(w,(240,240),interpolation=cv2.INTER_AREA); wr('liftwheel',w,88); print('wheel middle',(4192+c[0]/4)*U,TOP-(20+c[1]/4)*U,'across',R/2*U)
    a=cv2.imread(A+'cafe.webp').astype(np.float32); s=2.1538; P=[[(92,440),(92,275),(130,262),(150,244),(325,244),(352,264),(362,300),(356,440)],[(370,442),(370,382),(384,356),(396,344),(412,346),(424,362),(448,385),(442,442)],[(438,442),(441,352),(452,312),(474,280),(498,270),(900,270),(900,442)]]; m=np.zeros((210*4,400*4),np.uint8)
    for p in P: cv2.fillPoly(m,[(np.array(p)/s*4).round().astype(int)],255,cv2.LINE_AA)
    q=big('cafe',plate('cafe'))[289*2:(289+210)*2,695*2:(695+400)*2].astype(np.float32); q=np.dstack([q,cv2.resize(m,(800,420),interpolation=cv2.INTER_AREA)])[100*2:206*2,40*2:340*2]; wr('stallfront',q,88); print('stallfront units',300*U,106*U,'middle',(695+190)*U,TOP-(289+153)*U)
    strip('barista',T+'barista.png',range(0,24,2),80,0); strip('penguinwalk',T+'waddle.png',range(0,24,2),30,0,8); strip('penguinflap',T+'flap.png',range(0,24,2),30,0,8); strip('miner',T+'miner.png',range(0,24,2),74,0)
if __name__=='__main__':
    for n in sys.argv[1:] or ['things','arctic','mine','cafe']: globals()[n]()
