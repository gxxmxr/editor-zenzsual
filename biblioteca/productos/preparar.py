"""Prepara los mockups oficiales: fondo transparente, recorte justo, 1000 px de alto. De RenoVa se quitan los renglones de la etiqueta que
TikTok o el manual frenan (menopause relief, vaginal...). Los originales quedan intactos en originales/."""
import cv2,numpy as np,os
D=os.path.dirname(os.path.abspath(__file__)); lee=lambda n: cv2.imread(f'{D}/originales/{n}.png',cv2.IMREAD_UNCHANGED)
def guarda(n,im,alto=1000):
    a=im[...,3]; ys,xs=np.where(a>20); im=im[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32); k=min(1,alto/im.shape[0])
    im[...,:3]*=im[...,3:]/255; im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); im[...,:3]/=np.maximum(im[...,3:],1)/255
    cv2.imwrite(f'{D}/{n}.png',im.clip(0,255).astype(np.uint8)); print(n,im.shape)
def recorta(im):
    k=700/im.shape[0]; s=cv2.resize(im[...,:3],None,fx=k,fy=k,interpolation=cv2.INTER_AREA); h,w=s.shape[:2]; fondo=np.median(s[:30].reshape(-1,3),0)
    d=np.abs(s.astype(float)-fondo).max(2); ys,xs=np.where(d>60); m=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
    return k,s,d
guarda('gel-hidratante',lee('gel-hidratante')); guarda('espuma-travel',lee('espuma-travel'))
r=lee('renova'); e=r.shape[0]/1932
# quitar renglones: se rellenan con el color de la caja interpolado
m=np.zeros(r.shape[:2],np.uint8)
for p in ([(1290,1150),(1700,1125),(1700,1240),(1235,1290)],[(750,1395),(1345,1355),(1345,1440),(750,1500)]): cv2.fillPoly(m,[(np.array(p)*e).astype(np.int32)],255)
k=.25; s=cv2.resize(r[...,:3],None,fx=k,fy=k,interpolation=cv2.INTER_AREA); ms=cv2.resize(m,(s.shape[1],s.shape[0]),interpolation=cv2.INTER_NEAREST)
h=cv2.cvtColor(s,cv2.COLOR_BGR2HSV); cara=(h[...,1]>150)&(ms==0)&(cv2.resize(r[...,3],(s.shape[1],s.shape[0]))>250); yy,xx=np.mgrid[0:s.shape[0],0:s.shape[1]]
q=cara&(yy>1100*e*k)&(xx>380*e*k); X=np.c_[xx[q],yy[q],np.ones(q.sum())]; b=np.stack([(np.c_[xx.ravel(),yy.ravel(),np.ones(xx.size)]@np.linalg.lstsq(X,s[...,c][q].astype(float),rcond=None)[0]).reshape(xx.shape) for c in range(3)],-1).clip(0,255)
g=cv2.GaussianBlur(ms.astype(np.float32)/255,(9,9),0)[...,None]; s=(s*(1-g)+b*g).astype(np.uint8); guarda('renova',np.dstack([s,cv2.resize(r[...,3],(s.shape[1],s.shape[0]),interpolation=cv2.INTER_AREA)]))
# frasco con fondo crema: grabcut guiado por un contorno amplio (medidas sobre 1932)
for n in ('byebye-con-melatonina',):
    im=lee(n)[...,:3]; k=1000/im.shape[0]; s=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); f=1000/1932; M=np.full(s.shape[:2],cv2.GC_BGD,np.uint8)
    cv2.rectangle(M,(int(570*f),int(355*f)),(int(1280*f),int(1645*f)),cv2.GC_PR_FGD,-1)
    for a,b_ in (((655,380),(1205,500)),((690,540),(1170,640)),((600,760),(1250,1560)),((660,1560),(1190,1610))): cv2.rectangle(M,tuple(int(v*f) for v in a),tuple(int(v*f) for v in b_),cv2.GC_FGD,-1)
    cv2.grabCut(s,M,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK); a=((M==1)|(M==3)).astype(np.uint8)*255
    c,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); a[:]=0; cv2.drawContours(a,[max(c,key=cv2.contourArea)],-1,255,-1); a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3))),(3,3),0); guarda(n,np.dstack([s,a]))
# versión sin melatonina: foto chica (640 px); mismo método con su contorno medido sobre 640
im=lee('byebye-sin-melatonina')[...,:3]; s=cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); M=np.full(s.shape[:2],cv2.GC_BGD,np.uint8); e=2*640/600/.8587
X=lambda x: int((x-2060)*e*600/515*.8587); Y=lambda y: int(y*e*600/515*.8587)
cv2.rectangle(M,(X(2190),Y(66)),(X(2402),Y(448)),cv2.GC_PR_FGD,-1)
for a,b_ in (((2220,82),(2376,115)),((2228,125),(2366,150)),((2204,185),(2388,415)),((2225,415),(2365,432))): cv2.rectangle(M,(X(a[0]),Y(a[1])),(X(b_[0]),Y(b_[1])),cv2.GC_FGD,-1)
cv2.grabCut(s,M,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK); a=((M==1)|(M==3)).astype(np.uint8)*255
c,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); a[:]=0; cv2.drawContours(a,[max(c,key=cv2.contourArea)],-1,255,-1); a=cv2.GaussianBlur(cv2.erode(a,np.ones((5,5))),(5,5),0); guarda('byebye-sin-melatonina',np.dstack([s,a]))

# Long Lasting (Drive FOTOS DE PRODUCTOS, LONG LASTING.png, 2026-12-18)
guarda('long-lasting',lee('long-lasting'))

# Espuma de 100 ml y toallitas (Drive FOTOS DE PRODUCTOS, 2026-12-18): se quita la sombra y, en la espuma, los dos renglones de promesas (pH, olor...)
def sin_sombra(im): im=im.copy(); im[...,3]=np.where(im[...,3]>200,im[...,3],0); return im
t=sin_sombra(lee('toallitas')); guarda('toallitas',cv2.resize(t,None,fx=.35,fy=.35,interpolation=cv2.INTER_AREA))
s=sin_sombra(lee('espuma')); z=np.zeros(s.shape[:2],np.uint8); z[799:852,424:662]=255; q=cv2.inpaint(s[...,:3].copy(),cv2.dilate(((s[...,:3].min(2)<200)&(z>0)).astype(np.uint8),np.ones((5,5),np.uint8)),5,cv2.INPAINT_TELEA); s[...,:3]=np.where(z[...,None]>0,q,s[...,:3]); guarda('espuma',s)

# Happy Pee y Zenbiotic (Drive FOTOS DE PRODUCTOS, 2026-12-18): sin los renglones de promesas (cajas x0,y0,x1,y1 sobre 1000 px de ancho).
# Cada columna se rellena con el color limpio de arriba y de abajo de la caja, y se le pone el mismo grano.
def sin_renglones(im,cajas,franja=4):
    k=1400/im.shape[1]; s=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    for c in cajas:
        x0,y0,x1,y1=[int(v*1.4) for v in c]; b=lambda y: cv2.GaussianBlur(np.median(s[y:y+franja,x0:x1,:3].astype(np.float32),0)[None],(61,1),0,borderType=cv2.BORDER_REPLICATE)
        v=np.linspace(0,1,y1-y0,dtype=np.float32)[:,None,None]; f=b(y0-franja)*(1-v)+b(y1)*v+np.random.default_rng(1).normal(0,1.5,(y1-y0,x1-x0,1))
        m=np.zeros(f.shape[:2],np.float32); m[:,10:-10]=1; m=cv2.GaussianBlur(m,(21,1),0)[...,None]; s[y0:y1,x0:x1,:3]=(s[y0:y1,x0:x1,:3]*(1-m)+f*m).clip(0,255).astype(np.uint8)
    return s
guarda('happy-pee',sin_renglones(lee('happy-pee'),[(310,592,655,700)])); guarda('zenbiotic',sin_renglones(lee('zenbiotic'),[(358,554,618,597)]))
