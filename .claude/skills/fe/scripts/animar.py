import cv2,numpy as np,sys,subprocess
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
W,H,FPS,N=1080,1920,30,548
S1=cv2.imread('escena-1.jpg');S3=np.load('final-fondo.npy');A=np.load('retrato-mascara.npy');Q=np.load('retrato.npy').astype(np.float32)
EM=cv2.resize(cv2.imread('abrazo.png'),(1080,1920),interpolation=cv2.INTER_LANCZOS4);EM=cv2.addWeighted(EM,1.35,cv2.GaussianBlur(EM,(0,0),1.6),-.35,0)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
FP='/usr/share/fonts/opentype/inter/Inter-BlackItalic.otf';FS='/usr/share/fonts/opentype/inter/Inter-SemiBoldItalic.otf'
ease=lambda u:1-(1-np.clip(u,0,1))**3
sm=lambda u:(lambda v:v*v*(3-2*v))(np.clip(u,0,1))
def warp(img,ws):
    mx,my=X.copy(),Y.copy()
    for cx,cy,sx,sy,dx,dy in ws:
        g=np.exp(-((X-cx-dx)/sx)**2-((Y-cy-dy)/sy)**2); mx-=g*dx; my-=g*dy
    return cv2.remap(img,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def cam(img,cx,cy,w,sh=(0,0)):
    w=min(w,W); h=w*16/9; cx=np.clip(cx,w/2,W-w/2)+sh[0]; cy=np.clip(cy,h/2,H-h/2)+sh[1]; s=W/w
    M=np.float32([[s,0,W/2-cx*s],[0,s,H/2-cy*s]])
    o=cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_CUBIC if s>1.05 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    if s>1.3: o=cv2.addWeighted(o,1.45,cv2.GaussianBlur(o,(0,0),2.2),-.45,0)
    return o,M
def scr(M,x,y): return M[0,0]*x+M[0,2],M[1,1]*y+M[1,2]
def add(f,x,y,r,col,a):
    x0,x1,y0,y1=int(max(0,x-3*r)),int(min(W,x+3*r)),int(max(0,y-3*r)),int(min(H,y+3*r))
    if x1<=x0 or y1<=y0:return
    g=np.exp(-((X[y0:y1,x0:x1]-x)**2+(Y[y0:y1,x0:x1]-y)**2)/(r*r))[...,None]*a
    p=f[y0:y1,x0:x1]; p+=(255-p)*g*np.array(col,np.float32)/255
R=np.random.RandomState(7)
P=R.rand(400,6).astype(np.float32)
def rain(f,t,lim,a=.35,n=130):
    l=np.zeros((H,W),np.uint8)
    for p in P[:n]:
        y=((p[1]+t*(1.6+p[2]))%1.15-.08)*H; x=p[0]*(lim+80)-y*.05+40
        if x<lim-6: cv2.line(l,(int(x),int(y)),(int(x-4),int(y+46+40*p[3])),int(90+110*p[4]),1+int(p[5]>.8),cv2.LINE_AA)
    f+=(l[...,None]*a)*np.array([1,.85,.8],np.float32)
def embers(f,t,x0,x1,n=36,col=(40,90,255),up=1,k=0,spd=.12,a=.9):
    for p in P[k:k+n]:
        y=((p[1]-up*t*(spd+spd*p[2]))%1)*H; x=x0+(x1-x0)*p[0]+22*np.sin(t*2+9*p[3])
        if x0<=x<=x1: add(f,x,y,3+5*p[4],col,a*(.4+.6*abs(np.sin(3*t+20*p[5]))))
def flakes(f,t0,t,x0,x1,y0,y1,k=0,n=170,a=1):
    for p in P[k:k+n]:
        d=t-t0-p[5]*.35
        if d<=0: continue
        x=x0+(x1-x0)*p[0]-d*(120+260*p[2]); y=y0+(y1-y0)*p[1]-d*150*(p[3]-.25)+30*np.sin(5*d+9*p[4])
        s=(2+6*p[4])*max(0,1-d/2.2)*a
        if s>.6: cv2.ellipse(f,(int(x),int(y)),(int(s*1.7),max(1,int(s*.7))),float(200*d+360*p[3]),0,360,(48,46,52) if p[2]>.3 else (90,140,235),-1,cv2.LINE_AA)
_c={}
def txt(f,s,x,y,sz,font=FP,a=1,col=(255,255,255),lit=True):
    if (s,sz,font) not in _c:
        ft=ImageFont.truetype(font,sz);b=ft.getbbox(s);pad=24;im=Image.new('L',(b[2]-b[0]+2*pad,b[3]-b[1]+2*pad));ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),s,font=ft,fill=255)
        _c[(s,sz,font)]=np.array(im,np.float32)/255
    m=_c[(s,sz,font)];h,w=m.shape;x=int(x-w/2);y=int(y-h/2)
    x0,x1=max(0,x),min(W,x+w);m2=m[:,x0-x:x1-x]
    shd=cv2.GaussianBlur(m,(0,0),7)[:,x0-x:x1-x]
    p=f[y:y+h,x0:x1]; p*=(1-.65*a*shd[...,None]); v=V[y:y+h,x0:x1] if lit else 1; p[:]=p*(1-a*m2[...,None])+np.array(col,np.float32)*a*m2[...,None]/v
def flash(f,a,col=(225,245,255)): f+=(np.array(col,np.float32)-f)*a
def imp(t,t0,d=.35,amp=14):
    if t<t0 or t>t0+d: return (0,0)
    k=amp*(1-(t-t0)/d)**2; return (k*np.sin(t*95),k*np.cos(t*83))
# demon alive
def demon(t,k=1,lean=0):
    return [(410,420,170,170,lean+7*k*np.sin(2.1*t),6*k*np.sin(1.7*t)),(240,850,120,190,10*k*np.sin(2.4*t+1),16*k*np.sin(2*t)),
            (140,120,160,170,16*k*np.sin(1.3*t),9*k*np.cos(1.6*t)),(330,140,90,150,-13*k*np.sin(1.8*t+2),6*k*np.sin(1.2*t))]
def eyes(f,M,t,k=1):
    s=M[0,0]
    for ex,ey in((398,440),(452,455)):
        x,y=scr(M,ex,ey); add(f,x,y,22*s*(1+.2*np.sin(9*t)),(30,30,255),.42*k)
def glow(f,M,t,k=1,cx=547):
    x,_=scr(M,cx,0); 
    if -200<x<W+200:
        g=np.exp(-((X[0]-x)/(26*M[0,0]))**2)*(.30+.10*np.sin(11*t)+.05*np.sin(23*t))*k
        f+=(np.array([205,235,255],np.float32)-f)*np.clip(g,0,1)[None,:,None]
# small shadows built from the same creature
dp=S1[215:930,0:505].copy();dh,dw=dp.shape[:2]
yy,xx=np.mgrid[0:dh,0:dw].astype(np.float32)
lum=cv2.GaussianBlur(dp.astype(np.float32).max(2),(0,0),3)
da=np.clip(1.25-np.sqrt(((xx-300)/250)**2+((yy-300)/390)**2),0,.35)/.35*np.clip((95-lum)/45,0,1)
for ex,ey in((398,225),(452,240)): da=np.maximum(da,np.exp(-((xx-ex)**2+(yy-ey)**2)/45**2))
da=cv2.GaussianBlur(da,(0,0),2)
def small(f,x,y,s,a):
    p=cv2.resize(dp,None,fx=s,fy=s,interpolation=cv2.INTER_AREA).astype(np.float32);m=cv2.resize(da,None,fx=s,fy=s)*a
    h,w=m.shape;x,y=int(x),int(y);x0,x1=max(0,x),min(536,x+w);y0,y1=max(0,y),min(H,y+h)
    if x1<=x0:return
    m=m[y0-y:y1-y,x0-x:x1-x,None];q=f[y0:y1,x0:x1];q[:]=q*(1-m)+p[y0-y:y1-y,x0-x:x1-x]*.85*m
# calm room for the dissolve
calm=S1.astype(np.float32).copy()
room=S3[0:1000,0:540].astype(np.float32)
mk=np.zeros((H,W),np.float32);mk[:,:532]=1;low=960-150*np.clip((X-345)/75,0,1);mk*=sm((low-Y)/130)
r2=np.zeros_like(calm);r2[0:1000,0:540]=room*1.25
_b,_g,_r=cv2.split(cv2.GaussianBlur(calm,(0,0),1.2)); rd=sm((_r/(np.maximum(_g,_b)+4)-1.45)/.5)
gy=calm.mean(2)*.75; cool=np.dstack([gy*1.35,gy*1.0,gy*.85]); calm=calm*(1-rd[...,None])+cool*rd[...,None]
calm=calm*(1-mk[...,None])+r2*mk[...,None]
mkE=mk.copy();mk=np.zeros((H,W),np.float32);mk[:,:532]=1
nz=cv2.GaussianBlur(R.rand(H//4,W//4).astype(np.float32),(0,0),5);nz=cv2.resize((nz-nz.min())/(nz.max()-nz.min()),(W,H))
def years(f,low=False,a=1):
    txt(f,'2026',270,150,96,a=a);txt(f,'2027',810,1770 if low else 150,96,a=a)
V=(1-.33*np.clip(((X/W-.5)**2+(Y/H-.5)**2)*1.7,0,1))[...,None]
def frame(i):
    t=i/FPS
    if t<1.2:
        lift=6*np.sin(5*t); hit=t>=.53
        src=warp(S1,demon(t)+[(400,1130,190,170,0,-lift*.6),(470,900,110,100,0,(14*ease((t-.53)/.12) if hit else 0))])
        u=sm((t-.58)/.24); cx=430+(400-430)*u; cy=1060+(500-1060)*u; w=440-20*t+90*u
        sh=imp(t,.53,.5,16); sh=(sh[0]+2*np.sin(31*t),sh[1]+2*np.cos(27*t))
        f,M=cam(src,cx,cy,w,sh)
        if .55<t<.85: 
            k=np.zeros((61,1),np.float32);k[:]=1/61; f=cv2.filter2D(f,-1,k)
        f=f.astype(np.float32); eyes(f,M,t,1+1.2*u); glow(f,M,t)
        lx=scr(M,540,0)[0]; rain(f,t,min(W,lx)); embers(f,t,0,min(W,lx))
        if .53<=t<.6: flash(f,.55*(1-(t-.53)/.07),(20,20,150))
    elif t<2.7:
        d=t-1.2; u=ease((t-1.33)/.4); w=370+(1080-370)*u
        src=warp(S1,demon(t)+[(400,1130,190,170,0,-4*np.sin(3*t)),(800,1150,200,420,3*np.sin(1.7*t),0)])
        f,M=cam(src,330+(540-330)*u,800+(960-800)*u,w,imp(t,1.70,.4,12)); f=f.astype(np.float32)
        eyes(f,M,t); glow(f,M,t); lx=scr(M,540,0)[0]; rain(f,t,min(W,lx)); embers(f,t,0,min(W,lx))
        if lx<W: embers(f,t,lx,W,18,(170,225,255),1,200,.05,.6)
        if t>=1.83: years(f)
    elif t<4.2:
        reach=ease((t-2.8)/.4); lift=ease((t-3.2)/.5)
        src=warp(S1,demon(t)+[(640,1010,70,62,-62*reach,-26*reach),(700,930,80,110,-30*reach,-14*reach),(745,560,120,130,-22*reach,16*reach),
             (430,1060,190,220,12*lift,-20*lift-3*np.sin(3*t)),(480,920,90,80,9*lift,-13*lift)])
        w=560-60*sm((t-2.7)/1.5)
        s1=imp(t,3.18,.2,5);s2=imp(t,3.63,.45,17)
        f,M=cam(src,590,915,w,(s1[0]+s2[0],s1[1]+s2[1])); f=f.astype(np.float32); glow(f,M,t,1+.8*reach)
        hx,hy=scr(M,570,985); add(f,hx,hy,150+260*np.exp(-3*max(0,t-3.18)),(190,235,255),.75*np.exp(-2.6*(t-3.18))+.12 if t>3.18 else .1*reach)
        lx=scr(M,540,0)[0]; rain(f,t,lx); embers(f,t,0,lx,30); embers(f,t,lx,W,22,(170,225,255),1,200,.06,.7)
        if t>3.63: flakes(f,3.63,t,0,lx,1500,1900,60,90)
    elif t<5.7:
        d=t-4.2; f0=warp(S1,demon(t,1.5,10*np.sin(7*t))+[(800,1150,200,420,3*np.sin(1.7*t),0),(400,1130,190,170,0,-3*np.sin(3*t))]).astype(np.float32)
        for (x,y,s,t0) in((-70,40,.52,4.25),(-120,760,.60,4.65),(110,1230,.50,5.05),(-60,1420,.62,5.15)):
            u=ease((t-t0)/.35)
            if u>0: small(f0,x-160*(1-u)+9*np.sin(8*t+x),y+7*np.sin(6*t+y),s,min(1,u*1.3))
        hits=[4.55,4.95,5.35]; sh=np.sum([imp(t,h,.22,9) for h in hits],0)
        f,M=cam(np.clip(f0,0,255).astype(np.uint8),540,960,1080-18*d,sh); f=f.astype(np.float32); eyes(f,M,t)
        k=sum(np.exp(-7*(t-h)) for h in hits if t>=h); glow(f,M,t,1+2.2*k)
        rain(f,t,540); embers(f,t,0,535,44); embers(f,t,545,W,18,(170,225,255),1,200,.05,.6); years(f)
    elif t<7.2:
        wv=t-6.25; src=warp(S1,demon(t,1.5,8*np.sin(7*t))).astype(np.float32)
        front=np.sqrt((X-600)**2+(Y-620)**2); rad=1500*max(0,wv)/.75 if wv>0 else -1
        if wv>0:
            q=np.clip((rad-front-240*nz)/60,0,1)*mk; e=np.exp(-((rad-front-240*nz-20)/34)**2)*mkE
            src=src*(1-q[...,None])+calm*q[...,None]; src+=e[...,None]*np.array([40,130,255],np.float32)*.95
        w=640-40*sm((t-5.7)/.5)+70*sm((t-6.25)/.5)
        f,M=cam(np.clip(src,0,255).astype(np.uint8),500,560,w,imp(t,6.25,.5,16)); f=f.astype(np.float32)
        glow(f,M,t,1+2.5*np.exp(-3*wv) if wv>0 else 1+1.6*sm((t-5.8)/.45)); 
        if wv<0: eyes(f,M,t,1.4)
        sx,sy=scr(M,600,620)
        if 0<wv<.8:
            r=rad*M[0,0]; D=np.sqrt((X-sx)**2+(Y-sy)**2); g=(np.exp(-((D-r)/38)**2)*.8+np.exp(-((D-r)/130)**2)*.3)*(1-wv/.8)
            f+=(np.array([225,245,255],np.float32)-f)*np.clip(g,0,1)[...,None]
            if wv<.12: flash(f,.6*(1-wv/.12))
        lx=scr(M,540,0)[0]; rain(f,t,lx,.35*(1-sm(wv/.7))); 
        if wv>0: flakes(f,6.3,t,40,lx,100,1500,0,300)
    elif t<10.2:
        d=t-7.2; b=np.sin(2.1*d)
        src=warp(EM,[(290,1080,230,330,-3*b,-5*b),(760,960,230,300,3*b,-4*b),(500,420,190,190,-5*sm(d/2),7*sm(d/2)+2*b),(500,670,130,110,3*sm(d/2),-2*b),(900,560,90,170,6*np.sin(1.5*d),0)])
        f,M=cam(src,530,900-70*sm(d/3),1064-150*sm(d/3)); f=f.astype(np.float32); lx=0
        add(f,*scr(M,980,430),300,(170,225,255),.22+.08*np.sin(1.7*d))
        embers(f,t,max(0,lx),W,34,(165,222,255),1,160,.05,.8); flakes(f,6.6,t-.0,300,1000,200,1500,40,60,.7)
        f+=np.array([10,25,38],np.float32)*(.5+.3*np.sin(.9*d))
        flash(f,.5*(1-sm(d/.35)))
    else:
        d=t-10.2; b=np.sin(1.9*d); k=sm((d-.5)/1.5)
        a=(A*k)[...,None]; src=S3.astype(np.float32)*(1-a)+Q*a
        g=np.exp(-((X-850)/230)**2-((Y-290)/280)**2)*(.30*np.exp(-((d-1.2)/.6)**2)+.07*k*(1+.4*np.sin(1.6*d)));g*=np.clip((X-556)/40,0,1)
        src+=(np.array([200,235,255],np.float32)-src)*g[...,None]
        src=warp(np.clip(src,0,255).astype(np.uint8),[(690,1100,170,260,0,-4*b),(700,830,90,90,5*k,-3*k-3*b),(890,740,110,110,0,-3*b),(200,300,300,200,8*np.sin(.7*d),0)])
        f,M=cam(src,560+60*sm(d/8),900-60*sm(d/8),1080-110*sm(d/8)); f=f.astype(np.float32); lx=scr(M,540,0)[0]; glow(f,M,t,.8,540)
        rain(f,t*.6,lx,.14,60); embers(f,t,lx,W,40,(170,225,255),1,120,.045,.8); years(f,True,1-sm((d-3.4)/.9)); f*=1-sm((t-17.3)/.85)
    return np.clip(f*V,0,255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='t':
        fs=[int(float(x)*30) for x in sys.argv[2:]]; cv2.imwrite('sheet.jpg',np.hstack([cv2.resize(frame(i),(270,480),interpolation=cv2.INTER_AREA) for i in fs]))
    else:
        a,b=int(sys.argv[1]),int(sys.argv[2])
        p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p part{a:03d}.mp4'.split(),stdin=subprocess.PIPE)
        for i in range(a,b): p.stdin.write(frame(i).tobytes())
        p.stdin.close();p.wait()
