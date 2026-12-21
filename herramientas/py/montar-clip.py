"""Monta el cuerpo de un clip sin partir palabras. Uso (desde la carpeta del proyecto): montar-clip.py clip.json salida.mp4 [--solo-tiempos]
clip.json:
 {"video":"original.mp4","audio":"original.mp4","palabras":["palabras.json"],
  "piezas":[{"a":7.39,"b":12.35,"respiro":0.1}, ...,
            {"anim":"voz/broll-x.mp4","props":"voz/broll.json","clave":"x","voz":[[74.84,75.98],[77.87,86.14]],"entrada":0.1,"cola":0.15}],
  "difuminar":[{"radio":[185,150],"claves":[[t,x,y],...]}], "congelar_inicio":0,
  "subtitulos":{"tam":72,"base":1344,"cambios":[{"desde":51.3,"hasta":51.95,"caja":[356,721],"texto":"tremella"}]},
  "frases":"frases.src.json"}
- `subtitulos`: cambia un subtítulo quemado (rosa con borde blanco, una palabra) que no coincide con lo que se oye. Solo actúa en los cuadros
  donde la palabra ocupa justo esa `caja` (x izquierda y derecha, medidas en el original); "texto":"" lo quita.
- `video_plan`: si `video` es un corte previo, el plan {"conservar":[[a,b]..]} con que se hizo; una pieza puede traer su propio "video" con
  "cuadro0" (cuadro de ese archivo que corresponde a `a`) y "tope" (último cuadro utilizable). Donde falte imagen se repite el cuadro vecino.
- Antes de montar exige que ningún corte caiga dentro de una palabra (uniones.py). Si falla, no monta.
- `respiro`: pausa tras el tramo (cuadro fijo + ruido de cuarto). Antes de una animación nunca es menor de 0.1 s.
- `voz` con [a,b] usa la voz del video; con "wav":"voz/toma.wav","wav_palabras":"...json","ganancia":0 usa una voz generada COMPLETA.
- `--pieza J-K [--anim a.mp4,b.mp4]` (lo usa armar-rapido.py): dibuja solo las piezas J a K, sin audio y sin escribir ningún otro archivo.
- Los tiempos por palabra de la animación y los de `frases` (los escritos "o44.7" = segundo del original) se calculan solos."""
import sys,json,subprocess,wave,math,os,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import uniones; from palabras import nivel
sys.stdout.reconfigure(encoding='utf-8'); W,H,R=1080,1920,48000
Q=json.load(open(sys.argv[1],encoding='utf-8')); out=sys.argv[2]; solo='--solo-tiempos' in sys.argv; PZ,PF=map(int,sys.argv[sys.argv.index('--pieza')+1].split('-')) if '--pieza' in sys.argv else (None,None); AN=sys.argv[sys.argv.index('--anim')+1] if '--anim' in sys.argv else None
P=sorted((w for p in Q['palabras'] for w in json.load(open(p,encoding='utf-8'))),key=lambda w:w['i']); Z=Q['piezas']
tr=[[z['a'],z['b']] for z in Z if 'a' in z]; an=[v for z in Z for v in z.get('voz',[])]
if uniones.corte(P,{'tramos':tr+an}): sys.exit('No se monta: hay cortes a media palabra.')
piso=lambda t: math.floor(t*30+1e-6); techo=lambda t: math.ceil(t*30-1e-6)
def wav(p): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-vn','-ac','2','-ar',str(R),'-f','s16le','-']),np.int16).reshape(-1,2).astype(np.float32)
A=wav(Q.get('audio',Q['video'])); db=nivel(A[::3].mean(1)) if len(A) else None
k=min(range(20,len(db)-40),key=lambda i: db[i:i+12].max()); amb=A[k*480:(k+12)*480]; amb=np.concatenate([amb,amb[::-1]])
def cuarto(n):
    s=np.tile(amb,(n//len(amb)+1,1))[:n].copy(); return s
def orilla(s,f=144):
    g=np.linspace(0,1,f)[:,None]; s=s.copy(); s[:f]*=g; s[-f:]*=g[::-1]; return s
def suelto(t):  # ¿el corte cae con voz sonando? entonces hace falta una orilla más larga
    i=round(t*100); return db[max(0,i-1):i+2].max()>-38
def voz(a,b):
    x=A[round(a*R):round(b*R)].copy(); i,f=(int((.007 if suelto(a) else .003)*R),int((.045 if suelto(b) else .003)*R))
    x[:i]*=(np.sin(np.linspace(0,np.pi/2,i))**2)[:,None]; x[-f:]*=(np.cos(np.linspace(0,np.pi/2,f))**2)[:,None]
    for t,l in ((a,'entra'),(b,'sale')):
        if suelto(t): print(f'  nota: {l} en {t} s con voz sonando; orilla suave')
    return x
au=[];plan=[];mapa=[];N=0  # plan: ('v',cuadro0,n,fijos) | ('a',pieza,n)
for j,z in enumerate(Z):
    t0=N/30
    if 'a' in z:
        sig='anim' in Z[j+1] if j+1<len(Z) else False; resp=max(z.get('respiro',.12),.1 if sig else 0); f0,f1=piso(z['a']),techo(z['b']); fijos=round(resp*30); n=f1-f0+fijos
        s=cuarto(n*R//30); v=voz(z['a'],z['b']); i=round((z['a']-f0/30)*R); s[i:i+len(v)]=v[:len(s)-i]; au.append(s); plan.append(('v',f0,f1-f0,fijos,z)); mapa.append((z['a'],z['b'],t0-f0/30)); N+=n
    else:
        ent=z.get('entrada',.1); cola=z.get('cola',.15); B=json.load(open(z['props'],encoding='utf-8')); b=B[z['clave']]; ws=[]; tr_=[]; t=ent
        if 'wav' in z:
            v=wav(z['wav'])*10**(z.get('ganancia',0)/20); G=json.load(open(z['wav_palabras'],encoding='utf-8')); des=z.get('wav_desfase',0); tr_=[(ent,v)]; ws=[(w['t'],ent+w['i']-des) for w in G]; t+=len(v)/R
        else:
            for a,c in z['voz']:
                tr_.append((t,voz(a,c))); ws+=[(w['t'],t+w['i']-a) for w in uniones.dentro(P,a,c)]; mapa.append((a,c,t0+t-a)); t+=c-a+z.get('entre',.03)
        n=math.ceil((t+cola)*30); s=cuarto(n*R//30)
        for x,v in tr_: i=round(x*R); s[i:i+len(v)]=v[:len(s)-i]
        pal=[p for f in b['frases'] for p in f['palabras']]; e=[uniones.n(p['t']) for p in pal]; g=[uniones.n(w) for w,_ in ws]
        if len(pal)!=len(ws): sys.exit(f"La animación tiene {len(pal)} palabras y la voz {len(ws)}:\n {e}\n {g}")
        for p,(_,d) in zip(pal,ws): p['d']=round(max(0,d),3)
        for q,f in enumerate(b['frases']): f['desde']=0 if q==0 else round(f['palabras'][0]['d']-.06,3)
        b['duracion_s']=round(n/30,4); PZ is None and json.dump(B,open(z['props'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
        # efectos: el de entrada suena ANTES de la voz y bajo; ninguno cae sobre la primera palabra
        ev=[(0,'whoosh-pasa',-24)]; ult=ent+.35
        for q,f in enumerate(b['frases']):
            if q: ev.append((f['desde'],'brillo-destello',-21))
            for p in f['palabras']:
                if p.get('clave') and p['d']-ult>.45: ev.append((p['d'],'pop-boca',-18)); ult=p['d']
        for x,nom,d in ev:
            y=wav(f'voz/sfx/{nom}.wav'); y=y/(np.abs(y).max() or 1)*32767*10**(d/20); i=int(x*R); m=min(len(y),len(s)-i); s[i:i+m]+=y[:m]
        au.append(s); plan.append(('a',z,n)); N+=n
    print(f"{'animación' if 'anim' in z else 'tramo'} {j+1}: sale en {t0:.2f} s")
def dice(z):
    if 'wav_palabras' in z: return [w['t'] for w in json.load(open(z['wav_palabras'],encoding='utf-8'))]
    return [w['t'] for x,y in ([(z['a'],z['b'])] if 'a' in z else z['voz']) for w in uniones.dentro(P,x,y)]
ini=[]; t_=0
for q in plan: ini.append(t_); t_+=(q[2]+q[3] if q[0]=='v' else q[2])/30
U=[dict(t=round(ini[j],2),tipo='entra a la animación' if 'anim' in Z[j] else 'sale de la animación' if 'anim' in Z[j-1] else 'corte',antes=' '.join(dice(Z[j-1])[-8:]),despues=' '.join(dice(Z[j])[:8])) for j in range(1,len(Z))]
for j,z in enumerate(Z):  # cortes dentro de la voz de una animación
    if 'anim' in z and len(z.get('voz',[]))>1:
        t=ini[j]+z.get('entrada',.1)
        for (x,y),(c,d) in zip(z['voz'],z['voz'][1:]):
            t+=y-x; U.append(dict(t=round(t,2),tipo='corte dentro de la animación',antes=' '.join(w['t'] for w in uniones.dentro(P,x,y)[-8:]),despues=' '.join(w['t'] for w in uniones.dentro(P,c,d)[:8]))); t+=z.get('entre',.03)
U.append(dict(t=round(N/30,2),tipo='fin del guion, empieza el cierre',antes=' '.join(dice(Z[-1])[-8:]),despues=''))
PZ is None and json.dump(dict(uniones=sorted(U,key=lambda u:u['t']),guion=' '.join(x for z in Z for x in dice(z))),open('uniones.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(f'cuerpo {N/30:.2f} s; con cierre {N/30+3.1:.2f} s')
def cambia(t):
    t=float(t[1:]); m=[o for a,b,o in mapa if a-.03<=t<=b+.03]; 
    if not m: sys.exit(f'La frase en o{t} cae fuera de lo que se conservó')
    return round(t+m[0],6)
if Q.get('frases') and PZ is None:
    def rec(x):
        if isinstance(x,dict): return {k:rec(v) for k,v in x.items()}
        if isinstance(x,list): return [rec(v) for v in x]
        return cambia(x) if isinstance(x,str) and x[:1]=='o' and x[1:].replace('.','',1).isdigit() else x
    F=rec(json.load(open(Q['frases'],encoding='utf-8'))); F['duracion_s']=round((N+93)/30,3); json.dump(F,open('frases.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
if PZ is None:
    a=np.clip(np.concatenate(au),-32767,32767).astype(np.int16); w=wave.open('voz/cuerpo.wav','wb'); w.setparams((2,2,R,0,'NONE','')); w.writeframes(a.tobytes()); w.close()
if solo:
    if '--plan' in sys.argv: json.dump([dict(tipo=q[0],f0=q[1] if q[0]=='v' else None,n=q[2]+q[3] if q[0]=='v' else q[2]) for q in plan],open('plan.json','w'))
    sys.exit()
def lee(p,ini,n):
    r=subprocess.Popen(['ffmpeg','-v','error','-ss',f'{max(0,ini/30-.001):.4f}','-i',p,'-frames:v',str(n),'-vf','scale=1080:1920','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE); u=None
    for _ in range(n):
        q=r.stdout.read(W*H*3); u=np.frombuffer(q,np.uint8).reshape(H,W,3) if len(q)==W*H*3 else u; yield u
VP=[(round(a*30),round(b*30)) for a,b in json.load(open(Q['video_plan'],encoding='utf-8'))['conservar']] if Q.get('video_plan') else None
def indices(z,f0,n):
    if 'video' in z: return z['video'],[min(z.get('cuadro0',0)+i,z.get('tope',10**9)) for i in range(n)]
    if not VP: return Q['video'],list(range(f0,f0+n))
    of=[0]
    for a,b in VP: of.append(of[-1]+b-a)
    c=(f0+n/2); k=min(range(len(VP)),key=lambda j: 0 if VP[j][0]<=c<VP[j][1] else min(abs(c-VP[j][0]),abs(c-VP[j][1]))); a,b=VP[k]
    return Q['video'],[of[k]+min(max(f,a),b-1)-a for f in range(f0,f0+n)]
def cuadros(z,f0,n):
    v,ix=indices(z,f0,n); g=lee(v,ix[0],ix[-1]-ix[0]+1); u=next(g); k=ix[0]
    for i in ix:
        while k<i: u=next(g); k+=1
        yield u
def borra(f,t):
    for d in Q.get('difuminar',[]):
        K=np.array(d['claves'],float)
        if K[0,0]<=t<=K[-1,0]:
            m=np.zeros((H,W),np.float32); cv2.ellipse(m,(int(np.interp(t,K[:,0],K[:,1])),int(np.interp(t,K[:,0],K[:,2]))),tuple(d['radio']),0,0,360,1,-1); m=cv2.GaussianBlur(m,(0,0),14)[...,None]; f=(cv2.GaussianBlur(f,(0,0),30)*m+f*(1-m)).astype(np.uint8)
    return f
def subtitulo(f,t):
    C=Q.get('subtitulos')
    if not C: return f
    for k in C['cambios']:
        if not k['desde']<=t<=k['hasta']: continue
        b=C['base']; y0,y1=b-110,b+46; r=f[y0:y1]; h=cv2.cvtColor(r,cv2.COLOR_BGR2HSV); m=((h[...,0]>158)&(h[...,0]<180)&(h[...,1]>190)&(h[...,2]>190)).astype(np.uint8); xs=np.where(m.sum(0)>2)[0]
        if not len(xs) or abs(xs.min()-k['caja'][0])>8 or abs(xs.max()-k['caja'][1])>8: continue
        from PIL import Image,ImageDraw,ImageFont
        f=f.copy(); f[y0:y1]=cv2.inpaint(r.copy(),cv2.dilate(m,np.ones((23,23),np.uint8)),6,cv2.INPAINT_TELEA)
        if k['texto']:
            F=ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','biblioteca/fuentes/montserrat/Montserrat-ExtraBold.ttf'),C['tam']); im=Image.fromarray(f[...,::-1]); ImageDraw.Draw(im).text((540,b),k['texto'],font=F,anchor='ms',fill=(254,0,102),stroke_width=8,stroke_fill='white'); ImageDraw.Draw(im).text((540,b),k['texto'],font=F,anchor='ms',fill=(254,0,102)); f=np.array(im)[...,::-1].copy()
    return f
wr=None if PZ is not None else subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-i','voz/cuerpo.wav','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k',out],stdin=subprocess.PIPE)
yy,xx=np.mgrid[0:H,0:W]; dist=np.hypot(xx-540,yy-1300); ult=None; esc=0; cong=Q.get('congelar_inicio',0)
if PZ is not None:
    wr=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-an','-c:v','libx264','-crf','12','-preset','veryfast','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
    esc=sum((q[2]+q[3] if q[0]=='v' else q[2]) for q in plan[:PZ])
    if PZ and plan[PZ][0]=='a':  # el último cuadro de la pieza anterior, para la entrada en círculo
        q=plan[PZ-1]
        if q[0]=='v':
            for i,f in enumerate(cuadros(q[4],q[1],q[2])): ult=f
            ult=subtitulo(borra(ult,(q[1]+i)/30),(q[1]+i)/30)
        else:
            for f in lee(q[1]['anim'],0,q[2]): ult=f
    plan=plan[PZ:PF+1]
    for q,f in zip([q for q in plan if q[0]=='a'],AN.split(',') if AN else []): q[1]['anim']=f
for p in plan:
    if p[0]=='v':
        _,f0,n,fijos,z=p; ini=next(lee(Q['video'],f0+cong,1)) if cong and not esc else None
        for i,f in enumerate(cuadros(z,f0,n)):
            if esc<cong: f=ini
            ult=subtitulo(borra(f,(f0+i)/30),(f0+i)/30); wr.stdin.write(ult.tobytes()); esc+=1
        for _ in range(fijos): wr.stdin.write(ult.tobytes()); esc+=1
    else:
        _,z,n=p
        for i,f in enumerate(lee(z['anim'],0,n)):
            if i<9 and ult is not None: m=np.clip(((i/8)**1.6*2300-dist)/30,0,1)[...,None]; f=(f*m+ult*(1-m)).astype(np.uint8)
            wr.stdin.write(f.tobytes()); esc+=1
wr.stdin.close(); wr.wait(); print('montado',out,round(esc/30,2))
