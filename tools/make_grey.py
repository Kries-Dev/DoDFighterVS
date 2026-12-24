#!/usr/bin/env python3
"""Guard drawing on white -> the same on grey, ink outline kept, so that light clothes survive the background removal. IN OUT [smallest white patch that counts as background, 0 = outside only]"""
import sys,cv2,numpy as np
i=cv2.imread(sys.argv[1]);S=i.shape[0];small=int(sys.argv[3]) if len(sys.argv)>3 else 40
m=np.zeros((S+2,S+2),'uint8');cv2.floodFill(i.copy(),m,(3,3),0,(14,)*3,(14,)*3,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE); bg=m[1:-1,1:-1]>0
n,l,s,_=cv2.connectedComponentsWithStats(((i.min(2)>248)&~bg).astype('uint8'))
for q in range(1,n):
    if small and s[q,4]>small: bg|=l==q; print('inside',s[q])
L=i.min(2).astype(np.int16); B=bg.copy(); K=np.ones((3,3),'uint8')
for _ in range(4):
    near=np.where(B,L,0).astype('uint8'); lo=255-cv2.dilate(np.where(B,255-L,0).astype('uint8'),K).astype(np.int16)
    B|=(cv2.dilate(B.astype('uint8'),K)>0)&~B&(L<cv2.dilate(near,K).astype(np.int16)-6)&(L<=lo+4)   # only downhill, towards the ink
g=np.array([152,144,138.]);o=np.where(B[...,None],i*g/255,i).astype('uint8'); o[bg]=g; cv2.imwrite(sys.argv[2],o)
