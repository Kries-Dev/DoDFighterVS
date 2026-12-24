#!/usr/bin/env python3
"""All places except the street and the Fortress Gate: arctic, mine, cafe, yard, cells, barr, hall.
python3 tools/bake_places.py [NAME ...]   (needs /home/claude/esr). Originals in art/source/places. Stage-mode places follow Kries's paintings."""
import sys; sys.path.insert(0,'/home/claude/esr')
import numpy as np, cv2, os, json
from fast import up
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); R='art/source/places/'; O='public/art/'; os.makedirs('raw/cache/pl',exist_ok=True)
S=5; UP,DN=240,150; N=4
rd=lambda n: cv2.imread(R+n+'.webp')[...,::-1]
def big(n,im=None,t=640):                                            # upscaled once, then kept
    c=f'raw/cache/pl/{n}.png'
    if os.path.exists(c) and im is None: return cv2.imread(c)[...,::-1]
    im=rd(n) if im is None else im; H,w=im.shape[:2]; o=np.zeros((H*2,w*2,3),'uint8')
    im=cv2.resize(im,(round(w*.62),round(H*.62)),interpolation=cv2.INTER_AREA); h0,w0=im.shape[:2]; q=np.zeros((h0*4,w0*4,3),'uint8') # the pictures are soft: a little smaller first, then the drawing comes back sharp
    for y in range(0,h0,t):
        for x in range(0,w0,t):
            y0,x0=max(0,y-12),max(0,x-12); p=up(np.ascontiguousarray(im[y0:y+t+12,x0:x+t+12])); h=min(t,h0-y)*4; k=min(t,w0-x)*4; q[y*4:y*4+h,x*4:x*4+k]=p[(y-y0)*4:(y-y0)*4+h,(x-x0)*4:(x-x0)*4+k]
    cv2.imwrite(c,q[...,::-1]); return q
wr=lambda n,i,q=84: cv2.imwrite(O+n,cv2.cvtColor(i,cv2.COLOR_RGBA2BGRA) if i.shape[2]==4 else i[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q])
rng=np.random.default_rng(3)
def warp(b,rows,w):                                                  # rows: [(row in the 960 px picture, unit y)] from top to bottom
    k=len(b)/960; r=[]
    for (r0,y0),(r1,y1) in zip(rows,rows[1:]): r.append(cv2.resize(b[round(r0*k):round(r1*k)],(w*S,round((y0-y1)*S)),interpolation=cv2.INTER_AREA))
    return np.concatenate(r).astype(np.float32)
def join(row,part,x,reach=70,rough=1.):                                                # neighbours meet along a ragged line
    X=x*S; w=min(part.shape[1],row.shape[1]-X); L=reach*S; H=len(row); m=np.ones((H,w,1),np.float32)
    if x>0:
        n=cv2.GaussianBlur(cv2.resize(rng.random((30,24)).astype(np.float32),(L,H),interpolation=cv2.INTER_CUBIC),(0,0),6); m[:,:L,0]=np.clip((np.linspace(-.25,1.25,L)[None]-(n if rough else .5))*1.7+.5,0,1)
        if reach>70: m[:UP*S,:L,0]=np.clip((np.arange(L)-L/2)/(30*S)+.5,0,1)[None]   # on the wall the seam hides behind a pillar
    row[:,X:X+w]=row[:,X:X+w]*(1-m)+part[:,:w]*m
def parts(n,names,line=None,magenta=False,soft=()):                  # separate things on white or magenta paper
    b=big(n); k=len(b)/1080; f=b.astype(np.float32)
    if magenta: m=np.minimum(f[...,0],f[...,2])-f[...,1]; a=np.clip(1-(m-40)/110,0,1); f[...,0]=np.minimum(f[...,0],f[...,1]+np.where(m>25,60,255)); f[...,2]=np.minimum(f[...,2],f[...,1]+np.where(m>25,10,255))
    else:
        H,W=b.shape[:2]; m=np.zeros((H+2,W+2),'uint8')
        for sx in range(20,W,W//24): cv2.floodFill(np.ascontiguousarray(b).copy(),m,(sx,8),0,(16,)*3,(16,)*3,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE)
        g=m[1:-1,1:-1]>0; c,l,st,_=cv2.connectedComponentsWithStats(((b.min(2)>(236 if n=='cafe_big' else 243))&~g).astype('uint8'))
        for q in range(1,c):
            if st[q,4]>(50 if n=='cafe_big' else 260): g|=l==q
        a=cv2.GaussianBlur(cv2.erode((~g).astype('uint8'),np.ones((3,3),'uint8'))*255,(3,3),0)/255.
    A=np.dstack([f,a*255])
    d=(b.max(2)<120).mean(1)
    if line and d.max()>.35: at=int(np.where(d>.6*d.max())[0][0]); print('line',round(at/k)); A=A[:at-2]
    col=(A[...,3]>120).sum(0)>8; xs=np.where(np.diff(np.r_[0,col.astype(int),0]))[0].reshape(-1,2); L=[]
    for p,q in xs:
        if L and p-L[-1][1]<14*k: L[-1][1]=q
        elif q-p>16*k: L.append([p,q])
    r={}; print(n,len(L),[(round(p/k),round(q/k)) for p,q in L])
    for name,(p,q) in zip(names,L):
        c=A[:,p:q]; ys=np.where((c[...,3]>120).sum(1)>2)[0]; r[name]=c[max(0,ys[0]-3):ys[-1]+3]
    return r
class Scene:
    def __init__(s,W): s.W=W; s.o=np.zeros(((UP+DN)*S,W*S,4),np.float32)
    def ground(s,n,rows,dark=.16,gain=1.03,top=14,flip=(0,1,0)):     # a floor picture laid out beside itself, every second one mirrored
        g=warp(big(n),rows,1000); row=np.zeros((len(g),s.W*S,3),np.float32); x=0
        for i in range(9):
            if x>=s.W: break
            p=g[:,::-1] if i%2 else g; join(row,p if i==0 else p[:,60*S:] if i%2 else p[:,130*S:],x); x+=1000-(0 if i==0 else 60 if i%2 else 130)-70
        yy=np.linspace(0,1,len(row))[:,None,None]; row*=gain-dark*yy; y0=(UP-top)*S; h=min(len(row),len(s.o)-y0); s.o[y0:y0+h,:,:3]=row[:h]; s.o[y0:y0+h,:,3]=255*np.clip(np.arange(h)/(5*S),0,1)[:,None]
    def walls(s,list_,gain=1.03,rough=1.):                                              # rooms: whole pictures next to each other
        row=np.zeros(((UP+DN)*S,s.W*S,3),np.float32); w=s.W//len(list_)
        for i,(n,rows,fl) in enumerate(list_):
            p=warp(big(n),rows,w); p=p[:,::-1] if fl else p
            if n.startswith('mine'):                                  # brown earth on one side, grey on the other: both turn towards the middle
                y=slice((UP+16)*S,None); o=warp(big('mine_b' if i==0 else 'mine_a'),rows,w); d=slice(-150*S,None) if i==0 else slice(0,150*S); e=slice(0,150*S) if i==0 else slice(-150*S,None)
                mine,his=p[y,d].mean((0,1)),o[y,e].mean((0,1)); t=np.clip(1-np.arange(p.shape[1])/(420*S),0,1); t=t[::-1] if i==0 else t; p[y]*=1+(((mine+his)/2)/mine-1)*t[None,:,None]
            E=70*S; q=np.concatenate([p[:,:E][:,::-1],p,p[:,-E:][:,::-1]] if i else [p,p[:,-E:][:,::-1]],1); join(row,q,i*w-(70 if i else 0),140,rough)
        yy=np.clip((np.arange(len(row))/S-UP)/DN,0,1)[:,None,None]; s.o[...,:3]=row*(gain-.14*yy); s.o[...,3]=255
    def put(s,im,x,tall,y=-2,flip=False,shade=1.,shadow=.5,sun=1,a=1.):
        out=s.o; k=tall*S/im.shape[0]; q=cv2.resize(im,(max(1,round(im.shape[1]*k)),round(tall*S)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); q=q[:,::-1] if flip else q; h,w=q.shape[:2]; X=round(x*S-w/2); Y=round((UP-y)*S)-h
        if shadow:
            y1=max(0,Y+h-12*S); y2=min(len(out),Y+h+14*S); sh=np.zeros((y2-y1,out.shape[1]),np.float32); cv2.ellipse(sh,(round(x*S+sun*w*.10),Y+h-2*S-y1),(round(w*.54),4*S),0,0,360,1,-1); sh=cv2.GaussianBlur(sh,(0,0),2*S); out[y1:y2,:,:3]*=1-shadow*sh[...,None]*(out[y1:y2,:,3:]>0)
        a0,b0=max(0,-X),min(w,out.shape[1]-X); t0=max(0,-Y); q=np.clip(q[t0:,a0:b0],0,255); o=out[Y+t0:Y+h,X+a0:X+b0]; al=q[...,3:]/255*a; o[...,:3]=o[...,:3]*(1-al)+q[...,:3]*shade*al; o[...,3:]=o[...,3:]+(255-o[...,3:])*al
    def save(s,n,far=None):
        o=np.clip(s.o,0,255).astype('uint8')
        for i in range(N): wr(f'{n}{i}.webp',o[:,i*s.W//N*S:(i+1)*s.W//N*S],82)
        k=s.o[...,3:]/255; bg=np.full(s.o[...,:3].shape,40.,np.float32)
        if far is not None: f=cv2.resize(far,(s.W*S,round(s.W*S*far.shape[0]/far.shape[1]))); y=round(len(f)*.6)-UP*S; bg=f[max(0,y):max(0,y)+len(bg)] if len(f)>=len(bg)+max(0,y) else bg
        cv2.imwrite(f'/tmp/place_{n}.png',cv2.resize((s.o[...,:3]*k+bg*(1-k)).clip(0,255).astype('uint8'),(s.W,UP+DN),interpolation=cv2.INTER_AREA)[...,::-1])
def far(n): f=cv2.resize(big(n),(4096,2048),interpolation=cv2.INTER_AREA); wr(n.replace('_','')+'.webp',f,82); return f
def loose(n,im,tall):                                                # things that hang or roll by themselves
    k=tall*7/im.shape[0]; q=cv2.resize(im,(max(1,round(im.shape[1]*k)),round(tall*7)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); wr(n+'.webp',np.clip(q,0,255).astype('uint8'),88); print(n,q.shape[:2])

def arctic():
    f=far('arctic_far'); p=parts('arctic_props',['hut','mast','spires','boat','crates'],line=1); s=Scene(1600)
    s.ground('arctic_ground',[(40,14),(960,-150)],dark=.1,gain=1.02)
    s.put(p['spires'],62,175,2,True,shadow=.3); s.put(p['crates'],175,58,0); s.put(p['hut'],330,150,0); s.put(p['mast'],480,232,3,shadow=.3); s.put(p['spires'],735,120,4,shadow=.3); s.put(p['boat'],930,46,0); s.put(p['crates'],1090,50,0,True); s.put(p['spires'],1235,150,3,True,shadow=.3); s.put(p['boat'],1390,36,2,True); s.put(p['spires'],1545,200,2,shadow=.3); s.save('arctic',f)
def mine():
    p=parts('mine_props',['pillar','cart','lantern','rubble'],line=1,magenta=True); s=Scene(1600)
    s.walls([('mine_a',[(0,240),(536,0),(572,-15),(960,-150)],0),('mine_b',[(0,240),(538,0),(573,-15),(960,-150)],0)],rough=0)
    s.put(p['pillar'],800,262,-4,shadow=.4); s.put(p['rubble'],1010,34,-3); s.put(p['rubble'],108,40,-3,True); loose('cart',p['cart'],52); loose('lantern',p['lantern'],64); s.save('mine')
def cafe():
    f=far('cafe_far'); b=parts('cafe_big',['stall','pergola','olive'],line=1); c=parts('cafe_small',['table','planter','rail','fountain','lamp'],line=1); s=Scene(1600)
    s.ground('cafe_ground',[(0,16),(140,-6),(960,-150)],dark=.12,gain=1.0)
    r=c['rail'].copy(); h,w=r.shape[:2]; r[int(h*.09):int(h*.93),int(w*.07):int(w*.93),3]*=.34
    for x in range(40,1640,82): s.put(r,x,50,6,shadow=0)
    put=s.put
    for x,t in ((95,120),(1190,130)): put(b['olive'],x,t,1,sun=-1)
    put(b['stall'],330,176,0,sun=-1); put(c['planter'],480,42,0,sun=-1); put(b['pergola'],760,200,0,sun=-1); put(c['table'],760,104,-4,sun=-1); put(c['planter'],930,42,0,sun=-1); put(c['fountain'],1055,96,-2,sun=-1); put(c['table'],1310,116,-3,True,sun=-1); put(c['planter'],1440,44,0,True,sun=-1); put(b['olive'],1540,138,0,True,sun=-1)
    for x in (210,570,955,1240,1500): put(c['lamp'],x,150,1,sun=-1)
    for a,z in ((210,570),(570,955),(955,1240),(1240,1500)):         # strings of bulbs between the lamp posts
        t=np.linspace(0,1,60); X=a+(z-a)*t; Y=140-4*22*t*(1-t)*(z-a)/360; q=np.stack([X*S,(UP-Y)*S],1).round().astype(np.int32); l=np.zeros(s.o.shape[:2],'uint8'); cv2.polylines(l,[q[:,None]],False,255,4,cv2.LINE_AA); s.o[...,:3]*=1-(l/255.)[...,None]*.8; s.o[...,3]=np.maximum(s.o[...,3],l)
        for i in range(3,58,5):
            cx,cy=int(X[i]*S),int((UP-Y[i]+3.4)*S); cv2.circle(s.o,(cx,cy),11,(40,28,20,255),-1,cv2.LINE_AA); cv2.circle(s.o,(cx,cy),8,(255,226,150,255),-1,cv2.LINE_AA)
    s.save('cafe',f)
def yard():
    f=far('yard_far'); p=parts('yard_props',['pole','cart','pump','climb','dummy','stable'],line=1); s=Scene(2400)
    s.ground('yard_ground',[(150,14),(960,-150)],dark=.14,gain=1.0)
    put=s.put; st=p['stable']; st=np.concatenate([st[:,:int(st.shape[1]*.985)]],1)
    put(st,95,176,0,True); put(p['cart'],330,66,0); put(p['pole'],520,236,2,shadow=.3); put(p['dummy'],650,78,0); put(p['dummy'],712,78,-3,True); put(p['pump'],860,62,0); put(p['climb'],1040,128,1); put(p['pole'],1220,236,2,shadow=.3); put(p['cart'],1400,66,0,True); put(p['dummy'],1590,78,0); put(p['climb'],1730,128,1,True); put(p['pump'],1890,62,0,True); put(p['pole'],2030,236,2,shadow=.3); put(p['dummy'],2130,78,-2,True); put(st,2305,180,0); s.save('yard',f)
def lamps():
    p=parts('lamps',['brick','plaster','marble','lamp','lustre','candle']); return p
C_A=[(16,240),(592,0),(960,-150)]; C_B=[(0,240),(556,0),(960,-150)]
def cells():
    p=lamps(); s=Scene(2400); s.walls([('cells_a',C_A,0),('cells_b',C_B,0),('cells_a',C_A,1)],1.22)
    for x in (800,1600): s.put(p['plaster'],x,232,-3,shadow=.4,shade=.62)
    loose('lamp',p['lamp'],58); s.save('cells')
def barr():
    p=lamps(); s=Scene(2400); A=[(24,240),(600,0),(684,-34),(758,-62),(960,-150)]; B=[(4,240),(590,0),(663,-34),(740,-62),(960,-150)]; s.walls([('barr_a',A,0),('barr_b',B,0),('barr_a',A,1)],rough=0)
    for x in (800,1600): s.put(p['brick'],x,232,-3,shadow=.35,shade=.95)
    s.save('barr')
def hall():
    p=lamps(); s=Scene(2400); A=[(0,240),(546,0),(636,-36),(724,-66),(960,-150)]; B=[(24,240),(600,0),(664,-36),(731,-66),(960,-150)]; s.walls([('hall_a',A,0),('hall_b',B,0),('hall_a',A,1)],rough=0)
    for x in (800,1600): s.put(p['marble'],x,236,-3,shadow=.3,shade=.9)
    for x in (640,920,1480,1760): s.put(p['candle'],x,86,-3,shadow=.3)
    loose('lustre',p['lustre'],110); s.save('hall')
ALL=dict(arctic=arctic,mine=mine,cafe=cafe,yard=yard,cells=cells,barr=barr,hall=hall)
for n in sys.argv[1:] or ALL: ALL[n](); print('done',n,flush=True)
