#!/usr/bin/env python3
"""Close look at chosen frames: OUT.png CELL COLS SHEET.png:FROM-TO[/STEP] ..."""
import json,sys,cv2,numpy as np
out,cell,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[]
for a in sys.argv[4:]:
    f,_,e=a.partition(':'); r,_,st=e.partition('/'); a0,b0=map(int,r.split('-')); im=cv2.imread(f,-1); d=json.load(open(f[:-3]+'json'))['frames']
    for k in range(a0,b0+1,int(st or 1)):
        if str(k) not in d: break
        q=d[str(k)]; c=cv2.resize(im[q['y']:q['y']+q['h'],q['x']:q['x']+q['w']],(cell,cell),interpolation=cv2.INTER_AREA); al=c[...,3:]/255.; t=(c[...,:3]*al+np.array([130,112,104])*(1-al)).astype('uint8').copy(); cv2.putText(t,f"{f.split('/')[-1][:6]}{k}",(2,12),0,.4,(0,255,255),1); ims.append(t)
    while len(ims)%cols: ims.append(np.full((cell,cell,3),60,'uint8'))
cv2.imwrite(out,np.vstack([np.hstack(ims[i:i+cols]) for i in range(0,len(ims),cols)]))
