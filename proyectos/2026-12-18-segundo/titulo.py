"""Pone el titular de dos letras (mismas medidas y curva que src/estilo/titular-dos-letras.ts) en los primeros 2.2 s.
Uso: titulo.py video.mp4 salida.mp4 Y "renglón 1" "renglón 2"   (el audio se copia tal cual)"""
import sys,subprocess,math,json,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
src,out,y,a,b=sys.argv[1:6]; y=float(y); a,b=a.upper(),b.upper(); W,H=1080,1920; N=66
F='biblioteca/fuentes/'; e=dict(a1=81,a2=79,sep=18,px=30,py=24,r=12,mx=810)
def medir(k):
    f1=ImageFont.truetype(F+'bebas-neue/BebasNeue-Regular.ttf',e['a1']/.7*k); f2=ImageFont.truetype(F+'impact/Impact.ttf',e['a2']/(1619/2048)*k); return f1,f2,f1.getlength(a),f2.getlength(b)
f1,f2,w1,w2=medir(1); k=min(1,e['mx']/max(w1,w2+2*e['px'])); f1,f2,w1,w2=medir(k)
h1=(e['a1']+e['sep'])*k; hc=(e['a2']+2*e['py'])*k; y0=y-(h1+hc)/2; x=540
L=Image.new('RGBA',(W,H),(0,0,0,0)); s=Image.new('RGBA',(W,H),(0,0,0,0)); base1=y0+e['a1']*k
for dy,bl in ((3,7),(3,2)):
    t=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(t).text((x,base1+dy),a,font=f1,fill=(0,0,0,255),anchor='ms'); s=Image.alpha_composite(s,t.filter(ImageFilter.GaussianBlur(bl)))
L=Image.alpha_composite(L,s); d=ImageDraw.Draw(L); m=w2/2+e['px']*k
d.rounded_rectangle((x-m,y0+h1,x+m,y0+h1+hc),e['r']*k,fill='#FFB8C9'); d.text((x,base1),a,font=f1,fill='#FFFFFF',anchor='ms'); d.text((x,y0+h1+hc-e['py']*k),b,font=f2,fill='#D22161',anchor='ms')
l=math.log(.085); z=-l/math.hypot(math.pi,l); wd=math.pi/7; w0=wd/math.sqrt(1-z*z)
def esc(n):
    if n<3 or n>=16: return 1
    f=n-3; return 1-math.exp(-z*w0*f)*(math.cos(wd*f)+z*w0/wd*math.sin(wd*f))
rd=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-an','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
wr=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i',src,'-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','copy',out],stdin=subprocess.PIPE)
n=0
import cv2
def sin_palabra(q):
    f=np.frombuffer(q,np.uint8).reshape(H,W,3).copy(); r=f[1250:1380,150:930]; h=cv2.cvtColor(r,cv2.COLOR_RGB2HSV)
    m=((h[...,0]>158)&(h[...,0]<180)&(h[...,1]>190)&(h[...,2]>190)).astype(np.uint8); r[:]=cv2.inpaint(r.copy(),cv2.dilate(m,np.ones((17,17),np.uint8)),5,cv2.INPAINT_TELEA); return f.tobytes()
while True:
    q=rd.stdout.read(W*H*3)
    if len(q)<W*H*3: break
    if n<N: q=sin_palabra(q)
    g=esc(n)
    if n<N and g>.01:
        c=L if g==1 else L.transform((W,H),Image.AFFINE,(1/g,0,x-x/g,0,1/g,y-y/g),Image.BICUBIC)
        q=Image.alpha_composite(Image.frombytes('RGB',(W,H),q).convert('RGBA'),c).convert('RGB').tobytes()
    wr.stdin.write(q); n+=1
wr.stdin.close(); wr.wait(); print(n,'cuadros, escala',round(k,3))
