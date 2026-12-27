import cv2,numpy as np
H,W=1920,1080
sm=lambda v:(lambda u:u*u*(3-2*u))(np.clip(v,0,1))
m=cv2.imread('retrato.png'); w0=491; p2=m[:887]
h2,w2=p2.shape[:2]
gm=np.full((h2,w2),cv2.GC_PR_BGD,np.uint8)
cv2.ellipse(gm,(int(.63*w2),int(.42*h2)),(int(.30*w2),int(.38*h2)),0,0,360,cv2.GC_PR_FGD,-1)
cv2.ellipse(gm,(int(.62*w2),int(.44*h2)),(int(.20*w2),int(.27*h2)),0,0,360,cv2.GC_FGD,-1)
cv2.rectangle(gm,(int(.1*w2),int(.86*h2)),(w2-3,h2-1),cv2.GC_FGD,-1)
gm[:int(.02*h2)]=0; gm[:int(.6*h2),:int(.28*w2)]=0
cv2.grabCut(p2,gm,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
a=((gm==1)|(gm==3)).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
cn,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); a=cv2.drawContours(np.zeros_like(a),cn,-1,1,-1)
# keep the fine curls: dark strokes close to the hair
near=cv2.dilate(a,np.ones((61,61),np.uint8)); near[int(.62*h2):]=0
g=m[:887].astype(np.float32); bg=cv2.medianBlur(m[:887],0x33).astype(np.float32).max(2)
lum=g.max(2); loc=cv2.dilate(lum,np.ones((15,15)))
curl=sm((loc-lum-45)/70)*near
a=np.maximum(cv2.GaussianBlur(a.astype(np.float32),(0,0),1.3),curl)
s=w0/w2; p=cv2.resize(p2,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h,w=p.shape[:2]
a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
a*=np.clip((h*.97-yy)/(h*.30),0,1)*np.clip(xx/(w*.22),0,1)*np.clip((w-xx)/(w*.16),0,1)
q=p.astype(np.float32)*.92+np.array([170,215,250],np.float32)*.08
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
ox=int(850-.63*w);oy=22
A=np.zeros((H,W),np.float32);Q=np.zeros((H,W,3),np.float32);x1=min(ox+w,W)
A[oy:oy+h,ox:x1]=a[:,:x1-ox];Q[oy:oy+h,ox:x1]=q[:,:x1-ox]
A*=np.clip((X-556)/40,0,1)*.96
np.save('retrato-mascara.npy',A);np.save('retrato.npy',np.clip(Q,0,255).astype(np.uint8))
b=A[...,None];f=np.load('final-fondo.npy')*(1-b)+Q*b
cv2.imwrite('retrato-prueba.jpg',np.clip(f,0,255).astype(np.uint8)[0:900,480:1080],[1,94])
