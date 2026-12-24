#!/usr/bin/env python3
"""Portrait of somebody in white clothes, from a drawing on white: the ink outline becomes the edge. SRC OUT X Y W as in make_portrait.py"""
import sys,cv2,numpy as np
src,out=sys.argv[1:3]; fx,fy,fw=map(float,sys.argv[3:6]); i=cv2.imread(src); H,W=i.shape[:2]; m=np.zeros((H+2,W+2),'uint8')
cv2.floodFill(i.copy(),m,(3,3),0,(14,)*3,(14,)*3,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE); bg=m[1:-1,1:-1]>0
n,l,s,_=cv2.connectedComponentsWithStats(((i.min(2)>249)&~bg).astype('uint8'))                 # white shut in between strands of hair and under the chin
top=np.where(~bg)[0].min(); 
for q in range(1,n):
    if s[q,4]>25 and i[l==q].mean()>252.5 and s[q,1]<top+(H-top)*float(sys.argv[6]) and (s[q,4]<2500 or len(sys.argv)>7): bg|=l==q
near=cv2.dilate(bg.astype('uint8'),np.ones((25,25),'uint8'))>0; w=((i.min(2)>200)&~bg&near).astype('uint8'); w[int(top+(H-top)*float(sys.argv[6])):]=0; bg|=cv2.dilate(w,np.ones((3,3),'uint8'))>0
L=i.min(2).astype(np.int16); B=bg.copy(); K=np.ones((3,3),'uint8')
for _ in range(5): B|=(cv2.dilate(B.astype('uint8'),K)>0)&~B&(L<cv2.dilate(np.where(B,L,0).astype('uint8'),K).astype(np.int16)-5)
al=np.where(B,np.clip(255-L*255/250,0,255),255).astype('uint8'); al[bg]=0; rgb=np.where(B[...,None],i.min()//1+10,i).astype('uint8')
ys,xs=np.where(al>60); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); h=y1-y0; w=int(fw*h); t=int(w*7/6); X=int(x0+fx*(x1-x0)-w/2)+400; Y=int(y0+fy*h)+400
f=cv2.copyMakeBorder(np.dstack([rgb,al]),400,400,400,400,cv2.BORDER_CONSTANT)[Y:Y+t,X:X+w]; f=cv2.resize(f,(360,420),interpolation=cv2.INTER_AREA); cv2.imwrite(out,f,[cv2.IMWRITE_WEBP_QUALITY,88])
