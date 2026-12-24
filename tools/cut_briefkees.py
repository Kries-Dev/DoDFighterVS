import cv2,numpy as np
i=cv2.imread('art/source/bk/sheet.webp'); print(i.shape)
c=i[0:578,20:822].copy(); H,W=c.shape[:2]
# flood from the border over the smooth background
m=np.zeros((H+2,W+2),'uint8'); g=cv2.GaussianBlur(c,(3,3),0)
for p in [(3,3),(W-4,3),(3,H//2),(W-4,H//2),(3,H-4),(W-4,H-4),(W//2,H-4),(320,480),(380,500),(300,330)]:
    cv2.floodFill(g.copy(),m,p,0,(2,)*3,(2,)*3,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY)
bg=m[1:-1,1:-1]>0
v=c.copy(); v[bg]=(0,255,0); cv2.imwrite('/tmp/cut.png',cv2.resize(v,None,fx=1.6,fy=1.6))
print(c[500,350],c[100,20],c[300,250])
fg=(~bg).astype('uint8')
k,l,st,_=cv2.connectedComponentsWithStats(fg); fg=(l==1+np.argmax(st[1:,4])).astype('uint8')
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),'uint8'))
# the shin the flood ran through
poly=np.array([[498,700],[540,706],[549,752],[532,785],[526,850],[490,850],[506,815],[508,745]])/1.6
cv2.fillPoly(fg,[poly.astype(np.int32)],1)
fg[int(862/1.6)-1:int(870/1.6), int(540/1.6):int(868/1.6)]=0
k,l,st,_=cv2.connectedComponentsWithStats(fg); fg=np.isin(l,[q for q in range(1,k) if st[q,4]>400]).astype('uint8')
import sys; sys.path.insert(0,'/home/claude/esr'); from fast import up
big=up(c[...,::-1].copy())[...,::-1]; s=big.shape[0]/H; a=cv2.resize(cv2.GaussianBlur(fg*255,(5,5),1.0),(big.shape[1],big.shape[0]),interpolation=cv2.INTER_CUBIC); a=np.clip((a/255.-.5)*2.2+.42,0,1)
v=(big/255.)**.86; m_=v.mean(2,keepdims=True); v=np.clip(m_+(v-m_)*1.18,0,1); b=v*a[...,None]+1*(1-a[...,None])
ys,xs=np.where(a>.4); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); S=1400; k=S*.5/(y1-y0); r=cv2.resize(b[y0-6:y1+7,max(0,x0-6):x1+7],None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
W=np.ones((S,S,3)); h,w=r.shape[:2]; Y=int(S*.878)-h+6; X=(S-w)//2; W[Y:Y+h,X:X+w]=r; cv2.imwrite('raw/bk/guard.png',(W*255).astype('uint8')); print(w,h,X,Y)
