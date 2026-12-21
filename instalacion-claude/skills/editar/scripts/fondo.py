"""Difumina SOLO los objetos sensibles de un fondo fijo (juguetes, vulvas, pechos de maniqui); el resto del fondo, la persona, los productos y los subtitulos quedan nitidos.
Uso: python fondo.py video.mp4 zona.json salida.mp4 [--prueba]
zona.json: {"fin": 19.1, "poligono": [[x,y],...], "objetos": [[[x,y],...],...], "referencia": [x0,y0,x1,y1], "fuerza": 24}
  poligono    contorno, en pixeles del video, de lo que es FONDO (no incluyas donde ella esta casi siempre)
  objetos     un contorno por cada objeto sensible, ajustado al objeto: solo eso se difumina
  referencia  rectangulo dentro del fondo que nadie tapa nunca (sirve para medir luz, zoom y destellos)
  parche      (opcional) {"imagen": "otro.mp4.fondo.png", "cajas": [[x0,y0,x1,y1]]}: fondo tapado aqui que si se ve en otro video
  fin         (opcional) segundo en que termina lo que se usa;  fuerza: desenfoque en pixeles
Camara fija obligatoria; sigue zooms digitales centrados y destellos de transicion. --prueba: solo 12 cuadros en salida.mp4.png
Salida sin audio. Requiere opencv-python y numpy. MIRA SIEMPRE la hoja salida.mp4.png."""
import cv2,numpy as np,subprocess,sys,json
src,zona,out=sys.argv[1:4]; prueba="--prueba" in sys.argv; Q=json.load(open(zona,encoding="utf8"))
inf=json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-show_entries","format=duration","-of","json",src])); W,H=inf["streams"][0]["width"],inf["streams"][0]["height"]
fin=round(min(Q.get("fin",1e9),float(inf["format"]["duration"]))*30); w,h=W//2,H//2; s0=Q.get("fuerza",24)/2
def cuadros():
    rd=subprocess.Popen(["ffmpeg","-v","quiet","-i",src,"-an","-vf","fps=30","-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE)
    for n in range(fin):
        b=rd.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        yield n,np.frombuffer(b,np.uint8).reshape(H,W,3)
    rd.kill()
Z=np.zeros((h,w),np.uint8); cv2.fillPoly(Z,[(np.array(Q["poligono"])/2).astype(np.int32)],1)
O=np.zeros((h,w),np.uint8)
for ob in Q['objetos']: cv2.fillPoly(O,[(np.array(ob)/2).astype(np.int32)],1)
O=cv2.GaussianBlur(cv2.dilate(O,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),3)
xs=np.where(Z.any(0))[0]; X1=min(w,xs.max()+2); X0=xs.min()
# 1) fondo limpio: el color que mas se repite en cada pixel
paso=max(1,fin//110); A=np.array([cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA)[:,X0:X1] for n,f in cuadros() if n%paso==0]).astype(np.int16)
best=np.zeros(A.shape[1:3],np.int32); P=np.zeros(A.shape[1:],np.int16)
for i in range(len(A)):
    c=(np.abs(A-A[i]).max(3)<9).sum(0); u=c>best; best[u]=c[u]; P[u]=A[i][u]
S=np.zeros(P.shape,np.float32); k=np.zeros(P.shape[:2]+(1,),np.float32)
for f in A: m=(np.abs(f-P).max(2)<9)[...,None]; S+=f*m; k+=m
P0=np.zeros((h,w,3),np.float32); P0[:,X0:X1]=S/np.maximum(k,1); del A
if "parche" in Q:   # trozo de fondo que aqui siempre queda tapado, tomado de otro video con el mismo encuadre
    E=cv2.imread(Q["parche"]["imagen"]).astype(np.float32); m=np.zeros((h,w),np.float32)
    for r in Q["parche"]["cajas"]: m[r[1]//2:r[3]//2,r[0]//2:r[2]//2]=1
    m=cv2.GaussianBlur(m,(0,0),2)[...,None]; P0=P0*(1-m)+E*m
cv2.imwrite(out+".fondo.png",P0.astype(np.uint8))   # sirve como "parche" para otros videos
def borroso(img,z):
    z=z.astype(np.float32); a=cv2.GaussianBlur(img*z[...,None],(0,0),s0,borderType=cv2.BORDER_REPLICATE); b=cv2.GaussianBlur(z,(0,0),s0,borderType=cv2.BORDER_REPLICATE)
    return cv2.resize(a/np.maximum(b,.02)[...,None],(W,H),interpolation=cv2.INTER_CUBIC)
x0,y0,x1,y1=[v//2 for v in Q["referencia"]]; ref=(slice(y0,y1),slice(x0,x1))
def zoom(img,s,interp=cv2.INTER_LINEAR): return img if s==1 else cv2.warpAffine(img,np.float32([[s,0,w/2*(1-s)],[0,s,h/2*(1-s)]]),(w,h),flags=interp,borderMode=cv2.BORDER_REPLICATE)
def error(g,s):
    p=zoom(P0,s)[ref]; q=g[ref]; k=np.clip(np.median(q/np.maximum(p,1),axis=(0,1)),.75,1.3); return float(np.abs(q-p*k).max(2).mean()),k
Bb=borroso(P0,Z); prev=None; ps=1; notas={"zoom":[],"destello":[]}
def proc(f,n):
    global prev,ps
    g=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32); s=1; e,k=error(g,1)
    if e>6:
        for paso,rango in ((.02,np.arange(1,1.6,.02)),(.0025,None)):
            c=rango if rango is not None else np.arange(s-.02,s+.0201,.0025); es=[(error(g,v)[0],v) for v in c if v>=1]; s=min(es)[1]
        e2,k2=error(g,s)
        if e2<e*.8: e,k=e2,k2; notas["zoom"].append((n,round(float(s),3)))
        else: s=1
    z=zoom(Z,s,cv2.INTER_NEAREST); p=zoom(P0,s)
    if (e>9 or (s!=1 and e>6)) and prev is not None:   # destello o fundido: se usa la ultima silueta buena
        notas["destello"].append((n,round(e,1))); fg=cv2.dilate(zoom(prev,s/ps,cv2.INTER_NEAREST),np.ones((7,7),np.uint8))|(z==0).astype(np.uint8); B=borroso(g,fg==0)
    else:
        d=np.abs(cv2.GaussianBlur(g,(0,0),.8)-cv2.GaussianBlur(p,(0,0),.8)*k).max(2); fg=((d>20)|(z==0)).astype(np.uint8)
        fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); c,l,st,_=cv2.connectedComponentsWithStats(fg); ok=st[:,4]>120; ok[0]=False; fg=ok[l].astype(np.uint8)
        fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9))); c,l,st,_=cv2.connectedComponentsWithStats(1-fg); ch=st[:,4]<260; ch[0]=False; fg[ch[l]]=1
        prev=fg; ps=s; B=(Bb if s==1 else borroso(p,z))*k
    a=cv2.resize(cv2.GaussianBlur(cv2.dilate(fg,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.3),(W,H)); m=(1-np.clip(a*1.15,0,1))*np.clip(cv2.resize(cv2.GaussianBlur(z.astype(np.float32),(0,0),1.2),(W,H)),0,1)
    m=(m*cv2.resize(zoom(O,s),(W,H)))[...,None]; return np.clip(f*(1-m)+B*m,0,255).astype(np.uint8)
if not prueba: wr=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r","30","-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv","-c:v","libx264","-preset","veryfast","-crf","10","-pix_fmt","yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",out],stdin=subprocess.PIPE)
T=[]; cada=max(1,fin//(12 if prueba else 44))
for n,f in cuadros():
    if prueba and n%cada: continue
    o=proc(f,n)
    if n%cada==0: r=cv2.resize(o,(240,round(240*H/W)),interpolation=cv2.INTER_AREA); cv2.putText(r,f"{n/30:.1f}",(4,20),0,.6,(0,0,255),2); T.append(r)
    if not prueba: wr.stdin.write(o.tobytes())
if not prueba: wr.stdin.close(); wr.wait()
T+=[T[0]*0]*(-len(T)%9); cv2.imwrite(out+".png",np.vstack([np.hstack(T[i:i+9]) for i in range(0,len(T),9)])); print(notas)
