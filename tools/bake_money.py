#!/usr/bin/env python3
"""BriefKees's page: the flying briefcase (cut from his lying drawing), a bundle of money and a single note. python3 tools/bake_money.py"""
import sys; sys.path.insert(0,'/home/claude/esr')
import numpy as np,cv2,json,os,math
import cairocffi as C
from fast import up
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); items=[]
def add(n,f,ax,ay):
    f=cv2.copyMakeBorder(f,3,3,3,3,cv2.BORDER_CONSTANT); items.append((n,f,ax+3,ay+3))
# the case
i=cv2.imread('raw/bk/lying.png'); H,W=i.shape[:2]; bg=i[5,5].astype(int); m=(np.abs(i.astype(int)-bg).max(2)>30).astype('uint8'); n,l,s,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),'uint8')))
big=[q for q in range(1,n) if s[q,4]>3000]; q=min(big,key=lambda q:s[q,0]); x,y,w,h=s[q,:4]; k=2; a=cv2.erode((l==q).astype('uint8'),np.ones((5,5),'uint8'))[y-4:y+h+4,x-4:x+w+4]
cnt,_=cv2.findContours(a,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); u=up(i[y-4:y+h+4,x-4:x+w+4][...,::-1].copy())[...,::-1]; S=300/(h+8); T=lambda z,f:cv2.resize(z,(round((w+8)*S),300),interpolation=f)
al=np.clip((T(cv2.GaussianBlur(a*255,(3,3),0),cv2.INTER_CUBIC)/255.-.5)*2+.4,0,1); rgb=((T(u,cv2.INTER_AREA)/255.)**.86*255).astype('uint8'); print('case',w,h); add('case',np.dstack([rgb,(al*255).astype('uint8')]),rgb.shape[1]/2,150)
def draw(w,h,f):
    s=C.ImageSurface(C.FORMAT_ARGB32,w,h); c=C.Context(s); c.set_line_join(C.LINE_JOIN_ROUND); f(c); b=np.frombuffer(s.get_data(),'uint8').reshape(h,w,4).astype(float).copy(); a=b[...,3:]; b[...,:3]=np.where(a>0,b[...,:3]*255/np.maximum(a,1),30); return b.astype('uint8')
def poly(c,P,fill,line=None,lw=6):
    c.move_to(*P[0]); [c.line_to(*p) for p in P[1:]]; c.close_path(); c.set_source_rgb(*fill); (c.fill_preserve if line else c.fill)()
    if line: c.set_source_rgb(*line); c.set_line_width(lw); c.stroke()
INK=(.05,.06,.05); G=[(.42,.62,.36),(.33,.52,.30),(.24,.40,.24),(.17,.30,.19)]
def note(c,P,seed=0):
    """paper money on the quadrilateral P: frame, portrait oval, corner marks"""
    P=np.array(P,float); at=lambda u,v:tuple((P[0]*(1-u)+P[1]*u)*(1-v)+(P[3]*(1-u)+P[2]*u)*v)
    poly(c,P,G[0],INK,7); q=[at(.05,.11),at(.95,.11),at(.95,.89),at(.05,.89)]; c.set_line_width(3.5); c.set_source_rgb(*G[2]); c.move_to(*q[0]); [c.line_to(*p) for p in q[1:]]; c.close_path(); c.stroke()
    poly(c,[at(0,.62),at(1,.5),at(1,1),at(0,1)],G[1]); 
    c.set_line_width(3.5); c.set_source_rgb(*G[2]); c.move_to(*q[3]); c.line_to(*q[2]); c.stroke()
    for r,col in ((.30,G[3]),(.24,(.62,.78,.52))):
        for j in range(33): t=j/32*2*math.pi; p=at(.5+r*.62*math.cos(t),.5+r*1.15*math.sin(t)); (c.move_to if j==0 else c.line_to)(*p)
        c.close_path(); c.set_source_rgb(*col); c.fill()
    for u0 in (.14,.79): poly(c,[at(u0,.24),at(u0+.07,.24),at(u0+.07,.5),at(u0,.5)],G[3]); poly(c,[at(u0,.6),at(u0+.07,.6),at(u0+.07,.76),at(u0,.76)],G[2])
    # a coin sign in the oval
    c.set_source_rgb(*G[3]); c.set_line_width(7); p=[at(.55,.36),at(.47,.36),at(.45,.5),at(.47,.64),at(.55,.64)]; c.move_to(*p[0]); [c.line_to(*z) for z in p[1:]]; c.stroke(); c.set_line_width(5); c.move_to(*at(.425,.46)); c.line_to(*at(.52,.46)); c.move_to(*at(.425,.55)); c.line_to(*at(.51,.55)); c.stroke()
    poly(c,P,(0,0,0)) if False else None; c.move_to(*P[0]); [c.line_to(*p) for p in P[1:]]; c.close_path(); c.set_source_rgb(*INK); c.set_line_width(7); c.stroke()
def bundle(c):
    A,B,Cc,D=(70,70),(330,36),(410,112),(140,158); t=62
    poly(c,[D,Cc,(Cc[0],Cc[1]+t),(D[0],D[1]+t)],G[1],INK,7); poly(c,[A,D,(D[0],D[1]+t),(A[0],A[1]+t)],G[2],INK,7)
    c.set_line_width(3); c.set_source_rgb(*G[3])
    for j in range(1,6): d=t*j/6; c.move_to(A[0]+4,A[1]+d); c.line_to(D[0],D[1]+d); c.line_to(Cc[0]-4,Cc[1]+d); c.stroke()
    note(c,[A,B,Cc,D])
    f=lambda P,Q,u:(P[0]+(Q[0]-P[0])*u,P[1]+(Q[1]-P[1])*u); a,b=f(A,B,.40),f(A,B,.60); d,e=f(D,Cc,.40),f(D,Cc,.60)   # the paper band
    poly(c,[a,b,e,d],(.93,.88,.76),INK,5); poly(c,[d,e,(e[0],e[1]+t),(d[0],d[1]+t)],(.76,.69,.57),INK,5)
    g1,g2=f(a,d,.5),f(b,e,.5); c.set_source_rgb(.70,.14,.17); c.set_line_width(9); c.move_to(*f(g1,g2,.2)); c.line_to(*f(g1,g2,.8)); c.stroke()
add('bundle',draw(480,250,bundle),240,216); add('note',draw(330,170,lambda c:note(c,[(16,30),(300,14),(314,140),(30,156)])),165,85)
P=4096; H=max(f.shape[0] for _,f,_,_ in items)+4; H=(H+3)//4*4; pg=np.zeros((H,P,4),'uint8'); X=0; meta={}
for n,f,ax,ay in items: h,w=f.shape[:2]; pg[:h,X:X+w]=f; meta[n]=[[0,X,0,w,h,round(ax,1),round(ay,1)]]; X+=w+4
cv2.imwrite('public/art/vfx.webp',pg,[cv2.IMWRITE_WEBP_QUALITY,90]); json.dump({'pages':1,'h':[H],'clips':meta},open('src/assets/hd/vfx.json','w'),separators=(',',':'))
b=np.full((H,X,3),90,'uint8'); a=pg[:,:X,3:]/255.; cv2.imwrite('/tmp/vfx.png',(b*(1-a)+pg[:,:X,:3]*a).astype('uint8'))
