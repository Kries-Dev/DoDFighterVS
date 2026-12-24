"""Kries's own run kick: his six drawings over Firzen's sheet (mod: art/kries/firzen_kick_sheet.png), redrawn in the
new style on green (art/source/kries/firzen_kick.png) -> raw/k/firzen.png + json, the way bake_fighter.py reads a sheet."""
import cv2, numpy as np, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
i=cv2.imread('art/source/kries/firzen_kick.png').astype(np.float32); b,g,r=i[...,0],i[...,1],i[...,2]
over=g-np.maximum(b,r); a=np.clip(1-(over-18)/90,0,1); m=over>4; i[...,1][m]=np.maximum(b,r)[m]            # green goes out, also from the edges
N=1536; NAT=9.94; S=.93; FOOT=1511; H,W=a.shape
n,l,s,c=cv2.connectedComponentsWithStats((a>.5).astype('uint8')); big=sorted([q for q in range(1,n) if s[q,4]>60000],key=lambda q:(c[q][1]>H/2,c[q][0])); assert len(big)==6
BODY=[385,1090,1950,310,1180,2050]; LIFT=[0,8,12,15,3,0]                                                  # trunk in the drawing (at 2353 px wide), height above the ground in units
out=np.zeros((N*2,N*3,4),'uint8'); fr={}
for k,q in enumerate(big):
    x,y,w,h=s[q][:4]; own=cv2.dilate((l==q).astype('uint8'),np.ones((5,5),'uint8'))[y:y+h,x:x+w]; f=np.dstack([i[y:y+h,x:x+w],a[y:y+h,x:x+w]*255*own]); f=cv2.resize(f,None,fx=S,fy=S,interpolation=cv2.INTER_AREA)
    ox=round(N/2-(BODY[k]*W/2353-x)*S); oy=round(FOOT-LIFT[k]*NAT-f.shape[0]); X,Y=k%3*N,k//3*N; assert ox>=0 and ox+f.shape[1]<=N,(k,ox,f.shape); out[Y+oy:Y+oy+f.shape[0],X+ox:X+ox+f.shape[1]]=np.clip(f,0,255); fr[str(k)]={'x':X,'y':Y,'w':N,'h':N}
cv2.imwrite('raw/k/firzen.png',out); json.dump({'frames':fr},open('raw/k/firzen.json','w'))
