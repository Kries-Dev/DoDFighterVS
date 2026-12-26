#!/usr/bin/env python3
"""Moving preview of the inked arenas (concept only, not the game). python3 tools/preview_arenas.py OUTDIR [arctic|mine|cafe ...] [--still]"""
import cv2,numpy as np,sys,os,subprocess
R=os.path.dirname(os.path.abspath(__file__))+'/..'; OUT=sys.argv[1]; names=[a for a in sys.argv[2:] if a[0]!='-'] or ['arctic','mine','cafe']; STILL='--still' in sys.argv
H,VW,FPS,N=720,1280,24,336; D=1.358                                  # D: my coordinates (2324 wide) -> 720-high picture
rng=np.random.default_rng(4); f32=np.float32
def blob(h,w,x,y,rx,ry): Y,X=np.mgrid[0:h,0:w].astype(f32); return np.exp(-((X-x)/rx)**2-((Y-y)/ry)**2)
def fighter(n):
    i=cv2.imread(f'{R}/public/art/idle_{n}.webp',-1).astype(f32); i[...,:3]*=i[...,3:]/255; s=(H/365)/2.95
    return [cv2.resize(i[:,k*400:k*400+400],None,fx=s,fy=s,interpolation=cv2.INTER_AREA) for k in range(12)]
def put(v,s,x,y):
    x,y=int(round(x)),int(round(y)); h,w=s.shape[:2]; a0,b0=max(0,-x),max(0,-y); a1,b1=min(w,v.shape[1]-x),min(h,v.shape[0]-y)
    if a1<=a0 or b1<=b0: return
    q=s[b0:b1,a0:a1]; r=v[y+b0:y+b1,x+a0:x+a1]; r[:]=r*(1-q[...,3:]/255)+q[...,:3]
S=dict(
 arctic=dict(who=[('kries','mathilde',330),('sjo','jeth',1010),('darthnox','cragg',1690)],floor=335,
  glow=[(385,212,40,30),(478,212,18,22),(440,212,14,16),(1055,228,16,16),(1300,258,55,26),(1355,205,16,18),(1840,292,18,22),(1955,300,34,30),(1605,262,14,20)],pulse=[(2255,265,60,70)],
  sway=[(1110,185,45,60,5),(1240,120,50,60,6),(1660,180,38,45,8)],blink=[(697,8,16,16)],smoke=[(492,100)],fire=[(1955,300)],folk=[(385,212,30,24),(1300,262,45,16)]),
 mine=dict(who=[('sjo','darthnox',330),('kries','cragg',1010),('mathilde','jeth',1690)],floor=325,
  glow=[(352,157,24,26),(840,132,24,26),(1402,122,24,28),(2076,132,22,26),(670,186,14,18),(1282,255,40,30)],pulse=[(1560,150,90,130),(1690,240,80,70),(1960,170,90,130),(760,190,70,90),(920,150,90,110),(180,170,80,110)],
  sway=[(352,160,16,26,3),(840,135,18,28,4),(1402,126,18,30,4),(2076,136,16,28,4),(1030,130,14,60,4)],fall=[(1802,8,34,250)],smoke=[(1225,85)],fire=[],cart=True,drip=True,folk=[]),
 cafe=dict(who=[('mathilde','kries',330),('jeth','sjo',1010),('cragg','darthnox',1690)],floor=345,
  glow=[(2020,180,60,40)],pulse=[],sway=[(140,195,70,50,3),(1735,205,60,45,3),(2230,205,55,45,3),(960,170,40,60,2),(1225,170,40,60,2),(620,185,25,25,2),(1105,215,70,20,1.5)],
  fall=[(1497,205,20,40)],smoke=[(412,225),(1105,262),(1905,262)],fire=[],petal=True,birds=True,folk=[(2020,290,30,30)],spray=(1530,195)))
for n in names:
    C=S[n]; img=cv2.resize(cv2.imread(f'{R}/art/concept/arenas/{n}.webp'),None,fx=H/1024,fy=H/1024,interpolation=cv2.INTER_AREA).astype(f32); W=img.shape[1]; fl=int(C['floor']*D)
    hsv=cv2.cvtColor(img.astype('uint8'),cv2.COLOR_BGR2HSV).astype(f32); sat=hsv[...,1]/255; val=hsv[...,2]/255; hue=hsv[...,0]; warm=((hue<32)&(val>.55)).astype(f32)*val; warm=cv2.GaussianBlur(warm,(0,0),2)
    G=[(blob(H,W,x*D,y*D,a*D,b*D)*(.25+.75*warm),k) for k,(x,y,a,b) in enumerate(C['glow'])]; P=[(blob(H,W,x*D,y*D,a*D,b*D)*sat*val,k) for k,(x,y,a,b) in enumerate(C['pulse'])]
    SW=[(blob(H,W,x*D,y*D,a*D,b*D),A,k,y*D-b*D) for k,(x,y,a,b,A) in enumerate(C['sway'])]
    Y,X=np.mgrid[0:H,0:W].astype(f32); refl=np.clip((Y-fl-12)/60,0,1)*cv2.GaussianBlur(sat*val*(val>.35),(0,0),3) if n!='cafe' else np.zeros((H,W),f32)
    aur=cv2.GaussianBlur((((hue>40)&(hue<165)&(sat>.45)&(val>.33)&(Y<230*D)).astype(f32)),(0,0),4)*np.clip((215*D-Y)/60,0,1) if n=='arctic' else None
    if aur is not None:                                              # the light only moves in the sky, not over what stands before it
        dark=cv2.GaussianBlur((val<.16).astype(f32),(0,0),5); aur*=np.clip(1-1.6*dark,0,1)
    F=[(fighter(a),fighter(b),x*D) for a,b,x in C['who']]
    cart=cv2.imread(f'{R}/public/art/cart.webp',-1).astype(f32) if C.get('cart') else None
    if cart is not None: cart[...,:3]*=cart[...,3:]/255; cart=cv2.resize(cart,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA)
    snow=rng.random((420,4)); noise=cv2.GaussianBlur(rng.random((H*2,W)).astype(f32),(0,0),sigmaX=1.6,sigmaY=14); noise=(noise-noise.mean())/noise.std()
    if not STILL: ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{VW}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','21','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',f'{OUT}/{n}.mp4'],stdin=subprocess.PIPE)
    for i in ([40,168,300] if STILL else range(N)):
        t=i/FPS; u=np.clip((i-18)/(N-36),0,1); u=u*u*(3-2*u); cx=int(u*(W-VW)); sl=np.s_[:,cx:cx+VW]
        mx,my=X[sl].copy(),Y[sl].copy(); r=refl[sl]
        mx+=r*3.2*np.sin(Y[sl]*.33+t*4.2+np.sin(X[sl]*.02+t))
        if aur is not None: a=aur[sl]; mx+=a*9*np.sin(X[sl]*.012+t*.9+Y[sl]*.01); my+=a*7*np.sin(X[sl]*.021-t*1.3)
        for b,A,k,top in SW:
            q=b[sl]
            if q.max()>.02: w=np.clip((Y[sl]-top)/60,0,1) if n!='cafe' else 1; mx+=q*w*A*np.sin(t*1.9+k*1.7+(X[sl]*.05 if A>4.5 or n=='cafe' else 0))
        v=cv2.remap(img,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        g=np.ones((H,VW),f32)
        if aur is not None: g+=aur[sl]*(.28*np.sin(X[sl]*.017-t*1.6)+.16*np.sin(X[sl]*.05+t*2.3))
        for b,k in G: g+=b[sl]*(.2*np.sin(t*7.3+k*2)+.13*np.sin(t*17+k*5)+.08)
        for b,k in P: g+=b[sl]*.6*np.sin(t*2.1+k*1.9)
        g+=refl[sl]*.2*np.sin(Y[sl]*.21-t*5+X[sl]*.01); g=np.minimum(g,np.maximum(1,252/np.maximum(v.max(2),1))); v*=g[...,None]      # brighter, but never into another colour
        for x,y,a,h in C.get('fall',[]):
            x0,y0,w2,hh=int(x*D),int(y*D),int(a*D),int(h*D); xa,xb=max(0,x0-w2-cx),min(VW,x0+w2-cx)
            if xb>xa:
                o=int(H*2-(t*420)%(H))-hh; tx=np.roll(noise,int(t*420),0)[:hh,cx+xa:cx+xb]; br=(val*sat if n=='mine' else val)[y0:y0+hh,cx+xa:cx+xb]; edge=np.clip(np.minimum(np.arange(xa,xb)+cx-(x0-w2),(x0+w2)-np.arange(xa,xb)-cx)/9,0,1)
                v[y0:y0+hh,xa:xb]+=(tx*edge*np.clip(br*1.3,0,1)*34)[...,None]
        for x,y in C.get('smoke',[]):
            for k in range(9):
                a=((t*.35+k/9)%1); px=x*D-cx+a*a*(46 if n!='cafe' else 14)+4*np.sin(k*2+t); py=y*D-a*(95 if n!='cafe' else 34); rr=(4+a*20) if n!='cafe' else 2+a*6; q=.34*(1-a)*min(1,a*6)
                if -40<px<VW+40 and py>-30: y0,y1,x0,x1=[int(z) for z in(max(0,py-rr*3),min(H,py+rr*3),max(0,px-rr*3),min(VW,px+rr*3))]; 
                else: continue
                if x1>x0 and y1>y0: b=blob(y1-y0,x1-x0,px-x0,py-y0,rr,rr)[...,None]*q; v[y0:y1,x0:x1]=v[y0:y1,x0:x1]*(1-b)+np.array([225,215,210],f32)*b
        for x,y in C.get('fire',[]):
            for k in range(16):
                a=(t*.7+k*.618)%1; px=int(x*D-cx+9*np.sin(k*3+t*2)*a*2.4); py=int(y*D-a*80)
                if 2<px<VW-2: cv2.circle(v,(px,py),2 if a<.4 else 1,(60,170*(1-a)+60,255),-1,cv2.LINE_AA)
        for x,y,a,b in C.get('blink',[]):
            if (t%1.4)<.7: px=int(x*D-cx); v+=(blob(H,VW,px,y*D,26,26)[...,None]*np.array([30,30,190],f32) if -80<px<VW+80 else 0)
        for x,y,a,b in C.get('folk',[]):                              # somebody walks past the window: seen only in front of the light
            s=(t*.16+x*.37)%1; px=x*D+(-1.3+2.6*s)*a*D; body=np.maximum(blob(H,VW,px-cx,(y+b*.65)*D,8,b*.8*D),blob(H,VW,px-cx,(y-b*.35)*D,6,7)); win=np.clip((warm[sl]-.45)*4,0,1)*(np.abs(X[sl]-x*D)<a*D)*(np.abs(Y[sl]-y*D)<b*D*1.2)
            v*=(1-.8*np.clip(body*2.2-.6,0,1)*win)[...,None]
        if C.get('spray'):
            for k in range(46):
                a=(t*.9+k*.618)%1; vx=np.sin(k*7.1)*46; px=int(C['spray'][0]*D-cx+vx*a); py=int(C['spray'][1]*D-150*a*(1-a)*.9+a*a*150)
                if 2<px<VW-2 and py<fl-6: cv2.circle(v,(px,py),1,(255,250,235),-1,cv2.LINE_AA)
        if C.get('birds'):
            for k in range(6):
                px=int(((t*46+k*37+(k%3)*15)%(W+200))-100+500-cx*.9); py=int(88+(k%3)*13+k*3+5*np.sin(t+k)); w=3+4*np.sin(t*9+k)
                if 10<px<VW-10: cv2.polylines(v,[np.array([[px-8,py-w],[px-3,py-1],[px,py+1],[px+3,py-1],[px+8,py-w]],int)],False,(70,45,35),2,cv2.LINE_AA)
        if cart is not None:
            px=(t*250-250)%(W+500)-250+300-cx; s=cart; put(v,s,px,(330*D)-s.shape[0]+2*np.sin(t*20)*.5)
        for a,b,x in F:
            y=fl+165
            for s,dx,k in((a,-75,0),(b,75,4)):
                q=s[int(t*12+k)%12]; fx=x+dx-cx; q=q[:,::-1] if dx>0 else q
                if -200<fx<VW+200: sh=blob(40,130,65,20,42,8)[...,None]*140; put(v,np.concatenate([np.zeros((40,130,3),f32),sh],2),fx-65,y-24); put(v,q,fx-q.shape[1]/2,y-q.shape[0]*302/320)
        if n=='arctic':
            for a,b,c,e in snow: px=(a*W*1.0+t*(18+40*c)+14*np.sin(t+e*9)-cx*(.8+c*.5))%VW; py=(b*H+t*(38+75*c))%H; cv2.circle(v,(int(px),int(py)),1 if c<.7 else 2,(255,248,240),-1,cv2.LINE_AA)
        if C.get('petal'):
            for a,b,c,e in snow[:70]: px=(a*VW+t*(45+40*c)-cx*(.8+c*.5))%VW; py=(b*H+t*(22+30*c)+12*np.sin(t*1.6+e*9))%H; cv2.ellipse(v,(int(px),int(py)),(5,max(1,int(3*abs(np.sin(t*2+e*9))))),float(e*360+t*80),0,360,[(190,150,250),(140,190,255),(245,240,255)][int(e*3)],-1,cv2.LINE_AA)
        if C.get('drip'):
            for a,b,c,e in snow[:26]: q=(t*(.5+c*.3)+b)%1; px=int(a*W-cx); py=int(20+q*q*620); 0<px<VW and cv2.line(v,(px,py),(px,py+6),(230,190,150),1,cv2.LINE_AA)
            for a,b,c,e in snow[30:150]: px=(a*VW+8*np.sin(t*.7+e*9)-cx*.9)%VW; py=(b*H-t*12*c)%H; cv2.circle(v,(int(px),int(py)),1,(90,170,230),-1,cv2.LINE_AA)
        o=v.clip(0,255).astype('uint8')
        if STILL: cv2.imwrite(f'{OUT}/{n}_{i}.jpg',o)
        else: ff.stdin.write(cv2.cvtColor(o,cv2.COLOR_BGR2RGB).tobytes())
    if not STILL: ff.stdin.close(); ff.wait(); print(n,os.path.getsize(f'{OUT}/{n}.mp4')//1024,'KB')
