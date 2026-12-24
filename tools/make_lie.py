#!/usr/bin/env python3
"""Generated lying pose -> right length and on the ground line. IN OUT LENGTH(share of the frame)"""
import sys,cv2,numpy as np
i=cv2.imread(sys.argv[1]);bg=i[5,5]; M=lambda b:np.where(np.abs(b.astype(int)-bg).max(2)>40)
xs=M(i)[1]; k=float(sys.argv[3])*1400/(xs.max()-xs.min()); b=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); ys,xs=M(b); c=b[max(0,ys.min()-8):ys.max()+8,max(0,xs.min()-8):xs.max()+8]
W=np.full((1400,1400,3),bg,'uint8');h,w=c.shape[:2];y=int(1400*.878)-h+8;x=700-w//2;W[y:y+h,x:x+w]=c;cv2.imwrite(sys.argv[2],W);print(w,h)
