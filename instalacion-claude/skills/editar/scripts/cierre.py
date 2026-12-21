"""Pega el final "CONSIGUELO EN EL CARRITO NARANJA" a un video vertical 1080x1920.
Uso: python cierre.py cuerpo.mp4 salida.mp4 --fondo SEG [--texto Y0 Y1] [--ganancia dB]
  --fondo   segundo del cuerpo desde el que se toman 3.1 s de imagen para verse borrosos detras (elige ella mostrando el producto)
  --texto   franja vertical con subtitulos o avisos que hay que borrar de ese fondo
  --ganancia  sube o baja los efectos (la referencia va con voz a -18.8 LUFS; por defecto se ajusta sola al volumen del video)
Necesita la carpeta cierre/ (000.png..092.png y sonido.wav) junto a este archivo. Requiere opencv-python y numpy."""
import cv2,numpy as np,subprocess,sys,os,re,argparse,wave,tempfile
p=argparse.ArgumentParser(); p.add_argument("src"); p.add_argument("out"); p.add_argument("--fondo",type=float,required=True); p.add_argument("--texto",type=int,nargs=2); p.add_argument("--ganancia",type=float)
a=p.parse_args(); C=os.path.join(os.path.dirname(os.path.abspath(__file__)),"cierre"); N=93; FPS=30; R=48000
if os.path.exists(a.out): sys.exit(f"Ya existe {a.out}; usa otro nombre.")
def imagen(ini=None): return subprocess.Popen(["ffmpeg","-v","error"]+(["-ss",str(ini)] if ini is not None else [])+["-i",a.src,"-an","-vf","fps=30,scale=1080:1920","-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE)
T=1080*1920*3
# audio
voz=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",a.src,"-vn","-ac","2","-ar",str(R),"-f","s16le","-"]),np.int16).reshape(-1,2).astype(np.float32)
g=a.ganancia
if g is None:
    m=re.findall(r"I:\s+(-?[\d.]+) LUFS",subprocess.run(["ffmpeg","-i",a.src,"-vn","-af","ebur128","-f","null","-"],capture_output=True,text=True,errors="ignore").stderr); g=min(6,max(-6,float(m[-1])+18.8)) if m else 0
w=wave.open(os.path.join(C,"sonido.wav")); fx=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)
g=min(g,20*np.log10(29200/np.abs(fx).max())); fx=fx*10**(g/20)
tmp=tempfile.mkdtemp(); wav=os.path.join(tmp,"a.wav"); vid=os.path.join(tmp,"v.mp4")
wr=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s","1080x1920","-r","30","-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv","-c:v","libx264","-preset","fast","-crf","16","-pix_fmt","yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",vid],stdin=subprocess.PIPE)
rd=imagen(); n=0
while True:
    b=rd.stdout.read(T)
    if len(b)<T: break
    wr.stdin.write(b); n+=1
rd=imagen(a.fondo); F=[]
while len(F)<N:
    b=rd.stdout.read(T)
    if len(b)<T: break
    f=np.frombuffer(b,np.uint8).reshape(1920,1080,3); s=cv2.resize(f,(540,960),interpolation=cv2.INTER_AREA).astype(np.float32)
    if a.texto:
        y0,y1=[v//2 for v in a.texto]; m=np.zeros((960,540),np.float32); m[y0:y1,30:510]=1; m=cv2.GaussianBlur(m,(0,0),6)[...,None]; s=s*(1-m)+cv2.GaussianBlur(s,(0,0),26)*m
    F.append(cv2.resize(cv2.GaussianBlur(s,(0,0),8.5),(1080,1920),interpolation=cv2.INTER_CUBIC))
rd.kill()
if not F: sys.exit("--fondo cae fuera del video.")
for t in range(N):
    f=F[min(len(F)-1,t*len(F)//N)]; c=cv2.imread(os.path.join(C,f"{t:03d}.png"),-1).astype(np.float32); al=c[...,3:]/255
    wr.stdin.write(np.clip(f*(1-al)+c[...,:3]*al,0,255).astype(np.uint8).tobytes())
wr.stdin.close(); wr.wait()
L=n*R//FPS; v=np.zeros((L,2),np.float32); k=min(L,len(voz)); v[:k]=voz[:k]; v[-240:]*=np.linspace(1,0,240)[:,None]
X=np.zeros((N*R//FPS,2),np.float32); k=min(len(X),len(fx)); X[:k]=fx[:k]
with wave.open(wav,"wb") as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(R); o.writeframes(np.clip(np.concatenate([v,X]),-32767,32767).astype(np.int16).tobytes())
subprocess.check_call(["ffmpeg","-v","error","-i",vid,"-i",wav,"-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","192k","-movflags","+faststart",a.out])
print(f"Listo: {a.out} - {(n+N)/FPS:.2f} s (final desde {n/FPS:.2f} s, efectos {g:+.1f} dB)")
