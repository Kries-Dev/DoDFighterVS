import cv2,numpy as np,sys; sys.path.insert(0,'/home/claude/esr'); from fast import up
i=cv2.imread('art/source/bk/sheet.webp')[32:522,861:1223]; H,W=i.shape[:2]; g=cv2.GaussianBlur(i,(3,3),0); m=np.zeros((H+2,W+2),'uint8')
for p in [(5,5),(W-6,5),(5,100),(W-6,100),(120,8),(300,220),(W-8,220)]: cv2.floodFill(g.copy(),m,p,0,(2,)*3,(2,)*3,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY)
f=(m[1:-1,1:-1]==0).astype('uint8'); f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((3,3),'uint8')); n,l,s,_=cv2.connectedComponentsWithStats(f); f=(l==1+np.argmax(s[1:,4])).astype('uint8')
u=up(i[...,::-1].copy())[...,::-1]; u=((u/255.)**.84*255); k=u.shape[0]/H; a=cv2.resize(cv2.GaussianBlur(f*255,(5,5),1),(u.shape[1],u.shape[0]),interpolation=cv2.INTER_CUBIC); a=np.clip((a/255.-.5)*2+.42,0,1)*255
o=np.dstack([u,a]).astype('uint8'); w=u.shape[1]; h=int(w*7/6); y=int(k*22); o=cv2.resize(o[y:y+h],(360,420),interpolation=cv2.INTER_AREA); cv2.imwrite('src/assets/ui/briefkees.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88])
j=cv2.imread('src/assets/ui/jeth.webp',-1); b=lambda q:(q[...,:3]*(q[...,3:]/255.)+np.array([60,90,20])*(1-q[...,3:]/255.)).astype('uint8'); cv2.imwrite('/tmp/port.png',np.hstack([b(o),b(j)]))
