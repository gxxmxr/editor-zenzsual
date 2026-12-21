"""Arma un clip por partes: revisa antes de dibujar, prueba en chico y solo rehace lo que cambió.
Desde la carpeta del proyecto (clip.json, frases.src.json, titulo.py y voz/, igual que armar-clip.py):
  armar-rapido.py revisar            sin dibujar nada: cortes, voz real del audio ya montado, advertencias, número de productos, título, frases y mockups
  armar-rapido.py probar 12.5 16     ese tramo del final (segundos) en baja calidad: prueba.mp4 y prueba.jpg
  armar-rapido.py final v1           armado completo en alta calidad: final-v1.mp4. Se niega si la revisión falla.
Cada pieza ya dibujada se guarda en partes/ con una huella de todo lo que la forma: si nada de eso cambia, se reutiliza.
En clip.json: "titular":{"y","l1","l2","hasta":2.2}. `hasta` = segundo en que titulo.py deja de cambiar la imagen (súbelo si tu titulo.py tapa algo más tiempo)."""
import sys,json,os,re,subprocess,shutil,hashlib,threading,time,unicodedata,glob
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.stdout.reconfigure(encoding='utf-8'); AQUI=os.path.dirname(os.path.abspath(__file__)); RAIZ=os.path.abspath(os.path.join(AQUI,'..','..')).replace('\\','/'); sys.path.insert(0,AQUI)
import uniones
D=os.getcwd().replace('\\','/'); REL=D[D.index('/proyectos/')+11:]; PY=sys.executable; T0=time.time(); R=48000
MONTAR=os.path.join(AQUI,'montar-clip.py'); CIERRE=os.path.expanduser('~')+'/.claude/skills/editar/scripts/cierre.py'
env={**os.environ,'PYTHONIOENCODING':'utf-8'}
TOL=uniones.TOL; os.makedirs('partes',exist_ok=True); hechas=[];usadas=[]
def di(*a): print(f'[{time.time()-T0:5.0f} s]',*a,flush=True)
def corre(c,cwd=None,malo=True):
    r=subprocess.run([str(x) for x in c],cwd=cwd,env=env,capture_output=True); t=(r.stdout+r.stderr).decode('utf-8','replace').strip()
    if r.returncode and malo: raise SystemExit(f'FALLA: {os.path.basename(str(c[1]))}\n{t[-1500:]}')
    return (r.returncode,t)
def sello(p):  # cambia si cambia el archivo
    s=os.stat(p); return [os.path.basename(p),s.st_size,s.st_mtime_ns]
def codigo(*p): return hashlib.sha1(b''.join(open(x,'rb').read() for x in p)).hexdigest()
def huella(*a): return hashlib.sha1(json.dumps(a,sort_keys=True,ensure_ascii=False).encode()).hexdigest()[:14]
def parte(nombre,clave,hace,ext='mp4'):
    """Devuelve partes/<nombre>-<clave>.ext; si no existe, la hace en un temporal y la renombra solo si salió bien."""
    f=f'partes/{nombre}-{clave}.{ext}'
    if os.path.exists(f): usadas.append(nombre); return f
    tmp=f'partes/tmp-{os.getpid()}-{nombre}-{clave}.{ext}'
    if os.path.exists(tmp): os.remove(tmp)
    t=time.time(); hace(tmp); os.replace(tmp,f); hechas.append(nombre); di(f'  {nombre}: {time.time()-t:.0f} s'); return f
class Taller:
    """Un solo Remotion abierto para validar, dibujar animaciones y poner frases."""
    def __init__(s):
        s.p=subprocess.Popen([shutil.which('node'),RAIZ+'/node_modules/tsx/dist/cli.mjs',RAIZ+'/herramientas/partes-remotion.ts'],cwd=RAIZ,env=env,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL); s.l=threading.Lock()
    def pide(s,**j):
        with s.l:
            s.p.stdin.write((json.dumps(j,ensure_ascii=False)+'\n').encode()); s.p.stdin.flush()
            while True:
                q=s.p.stdout.readline()
                if not q: raise SystemExit('FALLA: Remotion se cerró antes de terminar')
                if q.startswith(b'@@'): break
        r=json.loads(q[2:].decode());
        if 'error' in r: raise SystemExit('FALLA: Remotion: '+r['error'][:900])
        return r
    def cierra(s):
        s.p.stdin.close(); s.p.wait()
def wav(p): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-vn','-ac','2','-ar',str(R),'-f','s16le','-']),np.int16).reshape(-1,2).astype(np.float32)
def guarda_wav(p,x):
    import wave
    with wave.open(p,'wb') as w: w.setparams((2,2,R,0,'NONE','')); w.writeframes(np.clip(x,-32767,32767).astype(np.int16).tobytes())
def lufs(p): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i',p,'-vn','-af','ebur128','-f','null','-'],capture_output=True).stderr.decode('utf-8','replace'))[-1])

# ───────── tiempos: lo que no necesita dibujarse ─────────
Q=json.load(open('clip.json',encoding='utf-8')); Z=Q['piezas']; F=json.load(open('frases.src.json',encoding='utf-8')); F.setdefault('zooms',[]); F['_fondo']=Q['cierre']['fondo']
def tiempos():
    json.dump(F,open('frases.tmp.json','w',encoding='utf-8'),ensure_ascii=False); json.dump({**Q,'frases':'frases.tmp.json'},open('clip.tmp.json','w',encoding='utf-8'),ensure_ascii=False)
    _,t=corre([PY,MONTAR,'clip.tmp.json','x','--solo-tiempos','--plan']); print(t)
    G=json.load(open('frases.json',encoding='utf-8')); fondo=G.pop('_fondo'); G.setdefault('sfx_db',-16); return G,fondo,json.load(open('plan.json'))
norm=lambda t: ' '.join(x for x in (uniones.n(w) for w in t.split()) if x)
def palabras(): return sorted((w for p in Q['palabras'] for w in json.load(open(p,encoding='utf-8'))),key=lambda w:w['i'])
AVISAN=r'medic[oa]s?|ginecolog[oa]|doctora?|consult\w*|cura|trata|extern[oa]\w*|arde\w*|ardor|alergi\w*|embaraz\w*|lactan\w*|contraindic\w*|diagnostic\w*|receta\w*|prescri\w*'
MALAS=r'\b(sexo|sexual\w*|pene|penetra\w*|vagina\w*|vulva\w*|orgasm\w*|chaca|infecci\w*|candid\w*|vaginosis|cistitis|cancer|cura\w*|elimina\w*|garanti\w*|milagro\w*|gratis|descuento\w*|oferta\w*|precio\w*)\b'
NUM={'dos':2,'tres':3,'cuatro':4,'cinco':5,'seis':6,'siete':7}
def lecturas(G):
    """Fallas y avisos que salen del texto, sin audio ni imagen."""
    mal=[];avi=[]; U=json.load(open('uniones.json',encoding='utf-8')); g=norm(U['guion']); P=palabras()
    tr=[(z['a'],z['b']) for z in Z if 'a' in z]+[tuple(v) for z in Z for v in z.get('voz',[])]; queda=lambda w: any(w in q for q in dentro)
    dentro=[uniones.dentro(P,a,b) for a,b in tr]; visto=-9
    for k,w in enumerate(P):
        if re.fullmatch(AVISAN,uniones.n(w['t'])) and not queda(w) and k-visto>8:
            visto=k; avi.append(f"se quitó en {w['i']:.1f} s del original: «…{' '.join(x['t'] for x in P[max(0,k-8):k+9])}…». ¿Es una advertencia? Si lo es, recupérala.")
    nombrados={b['src'].split('/')[-1][:-4] for b in G['bloques'] if b['tipo']=='producto'}|{p.split('/')[-1][:-4] for z in Z if 'props' in z for p in json.load(open(z['props'],encoding='utf-8'))[z['clave']].get('productos',[])}
    for n,q in re.findall(r'\b('+'|'.join(NUM)+r')\b(?: \w+)? (productos?|suplementos?|cremas?)\b',g): avi.append(f"dice «{n} {q}»: cuéntalos en el guion. Con mockup hay {len(nombrados)}: {', '.join(sorted(nombrados)) or 'ninguno'}")
    T=Q.get('titular')
    if T:
        t=T['l1']+' '+T['l2']
        if re.search(MALAS,norm(t)): mal.append(f'el título trae una palabra que no va: «{t}»')
        if norm(t) in g: avi.append('el título copia lo que se oye; la regla D pide construir uno')
        for l in (T['l1'],T['l2']):
            if len(l)>24: avi.append(f'renglón largo del título ({len(l)} letras), saldrá chico: «{l}»')
        try: op=json.load(open('titulo.json',encoding='utf-8')); op=op.get('opciones',op) if isinstance(op,dict) else op; len(op)>=5 or avi.append('titulo.json tiene menos de 5 opciones')
        except (OSError,ValueError): avi.append('falta titulo.json con las 5 opciones del título (regla D)')
    else: avi.append('sin titular propio: solo vale si se quedó el título original nítido (regla A, opción 3)')
    textos=[r['t'] for b in G['bloques'] for r in b.get('renglones',[])+b.get('palabras',[])]+[b.get('nombre') or '' for b in G['bloques']]+[e for z in Z if 'props' in z for f in json.load(open(z['props'],encoding='utf-8'))[z['clave']]['frases'] for e in f.get('etiquetas',[])+[f.get('chip') or '']]
    for t in textos:
        if re.search(MALAS,norm(t)): mal.append(f'letrero con una palabra que no va: «{t}»')
    srcs={b['src'] for b in G['bloques'] if b['tipo']=='producto'}|{p for z in Z if 'props' in z for p in json.load(open(z['props'],encoding='utf-8'))[z['clave']].get('productos',[])}
    for s in sorted(srcs):
        if not re.fullmatch(r'biblioteca/productos/[a-z0-9-]+\.png',s) or 'recorte' in s: mal.append(f'«{s}» no es un mockup oficial preparado de biblioteca/productos (regla C)')
        elif not os.path.exists(f'{RAIZ}/{s}'): mal.append(f'no existe el mockup {s}')
    an=[]; t=0
    for z,p in zip(Z,PLAN): an.append((t,t+p['n']/30,'anim' in z)); t+=p['n']/30
    for b in G['bloques']+G['zooms']:
        i=b['renglones'][0]['d'] if b.get('renglones') else b['palabras'][0]['d'] if b.get('palabras') else b['desde']
        for a,c,x in an:
            if x and i<c-.04 and b['hasta']>a+.04: avi.append(f"{b.get('tipo','zoom')} de {i:.2f} a {b['hasta']:.2f} s se mete en la animación ({a:.2f}–{c:.2f})")
        if b['hasta']>t+.04: mal.append(f"{b.get('tipo','zoom')} que termina en {b['hasta']:.2f} s toca el cierre ({t:.2f})")
    return mal,avi,U['guion']
def sonido(G,ev):
    """El audio DEFINITIVO, listo antes de dibujar: voz + efectos de las frases + cierre, volumen final. La misma pista que se revisa es la que se entrega."""
    cu='voz/cuerpo.wav'; fx=RAIZ and os.path.join(os.path.dirname(CIERRE),'cierre','sonido.wav'); sf=sorted({e['archivo'] for e in ev}); k=huella(hashlib.sha1(open(cu,'rb').read()).hexdigest(),ev,[sello(f'voz/sfx/{s}.wav') for s in sf],sello(fx),Q.get('lufs',-15.7),'a1')
    def hace(o):
        v=wav(cu); c=wav(fx); g=min(6,max(-6,lufs(cu)+18.8)); g=min(g,20*np.log10(29200/np.abs(c).max())); v[-240:]*=np.linspace(1,0,240)[:,None]; L=93*R//30; y=np.zeros((L,2),np.float32); m=min(L,len(c)); y[:m]=c[:m]*10**(g/20); x=np.concatenate([v,y])
        for e in ev:
            s=wav(f"voz/sfx/{e['archivo']}.wav")[:2*R]*10**(e['db']/20); i=e['cuadro']*R//30; m=min(len(s),len(x)-i); x[i:i+m]+=s[:m]
        t=o+'.wav'; guarda_wav(t,x); g=Q.get('lufs',-15.7)-lufs(t)+.2
        corre(['ffmpeg','-y','-v','error','-i',t,'-af',f'volume={g:.2f}dB,alimiter=limit=0.84:level=0','-ar','48000','-c:a','aac','-b:a','256k',o]); os.remove(t)
    return parte('audio',k,hace,'m4a')
def oye(aud):
    """uniones.py sobre el audio definitivo. Si ese mismo audio ya se comprobó, no se repite."""
    k=huella(sello(aud)[:2],os.path.basename(aud),json.load(open('uniones.json',encoding='utf-8'))['guion'],codigo(AQUI+'/uniones.py',AQUI+'/palabras.py'))
    f=f'partes/oido-{k}.json'
    if not os.path.exists(f):
        w=f'partes/oido-{k}.wav'; corre(['ffmpeg','-y','-v','error','-i',aud,'-ac','1','-ar','16000',w]); c,t=corre([PY,AQUI+'/uniones.py','final',','.join(Q['palabras']),'clip.json',w],malo=False)
        if c and 'con falla' not in t: raise SystemExit('FALLA: la comprobación de voz no terminó; repite la orden\n'+t[-400:])  # no se guarda: no dice nada de la voz
        json.dump(dict(ok=c==0,texto=t),open(f,'w',encoding='utf-8'),ensure_ascii=False)
    else: usadas.append('comprobación de voz')
    return json.load(open(f,encoding='utf-8')),f[:-5]+'-palabras.json'

# ───────── dibujo por partes ─────────
def solapan(d,a,b): K=d['claves']; return K[0][0]<=b and K[-1][0]>=a
def claves_base(j,anim=None):
    z=Z[j]; c=[z,PLAN[j],codigo(MONTAR)]
    if 'a' in z:
        b=z['b']+z.get('respiro',.12); c+=[sello(z.get('video',Q['video'])),[d for d in Q.get('difuminar',[]) if solapan(d,z['a']-.1,b+.1)],[{**Q['subtitulos'],'cambios':k} for k in [[k for k in Q['subtitulos']['cambios'] if k['desde']<=b+.1 and k['hasta']>=z['a']-.1]] if k] if Q.get('subtitulos') else [],sello(Q['video_plan']) if Q.get('video_plan') else 0,Q.get('congelar_inicio',0) if j==0 else 0]
    else: c=[{k:v for k,v in z.items() if k!='anim'},PLAN[j],codigo(MONTAR),os.path.basename(anim),claves_base(j-1) if j and 'a' in Z[j-1] else json.load(open(Z[j-1]['props'],encoding='utf-8'))[Z[j-1]['clave']] if j else 0]
    return huella(*c)
def base(js,anims):
    """Un grupo de piezas seguidas, de una sola vez. anims: {pieza: archivo} de las animaciones del grupo."""
    return parte(f'base{js[0]+1}',huella(*[claves_base(j,anims.get(j)) for j in js]),lambda o: corre([PY,MONTAR,'clip.tmp.json',o,'--pieza',f'{js[0]}-{js[-1]}']+(['--anim',','.join(anims[j] for j in js if j in anims)] if anims else [])))
SRC=lambda *n: codigo(*[f'{RAIZ}/src/{x}' for x in n])  # código que dibuja: si cambia, se vuelve a dibujar
BROLL=['reel/motion/BrollFrases.tsx','reel/motion/EscenasUso.tsx']
def animacion(T,z,esc):
    p=json.load(open(z['props'],encoding='utf-8'))[z['clave']]; k=huella(p,SRC(*BROLL),[sello(f'{RAIZ}/{s}') for s in p.get('productos',[]) if os.path.exists(f'{RAIZ}/{s}')],esc)
    return parte(f"animacion-{z['clave']}"+('' if esc==1 else '-chica'),k,lambda o: T.pide(op='dibujar',id='BrollFrases',props=p,salida=f'{D}/{o}',escala=esc,crf=12 if esc==1 else 26))
def une(archivos,o,crf,audio=None,esc=1,ini=None,fin=None,preset='fast'):
    c=['ffmpeg','-y','-v','error']; [c.extend(['-i',a]) for a in archivos]
    n=len(archivos); v=';'.join(f'[{i}:v]scale={1080*esc:.0f}:{1920*esc:.0f}:in_color_matrix=bt709:out_color_matrix=bt709:out_range=tv,setsar=1,fps=30,format=yuv420p[v{i}]' for i in range(n))+';'+''.join(f'[v{i}]' for i in range(n))+f'concat=n={n}:v=1:a=0'+(f',trim=start_frame={ini}:end_frame={fin},setpts=PTS-STARTPTS' if ini is not None else '')+'[v]'
    if audio: c+=['-i',audio]
    c+=['-filter_complex',v,'-map','[v]']+(['-map',f'{n}:a','-c:a','copy'] if audio else [])+['-c:v','libx264','-crf',str(crf),'-preset',preset,'-pix_fmt','yuv420p','-r','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',o]; corre(c)
def cuadros(p): return int(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',p]).decode().strip().strip(','))
def grupos():
    """Piezas que se dibujan juntas: el inicio (hasta donde llega el titular), cada animación sola y lo demás en grupos de unos 8 s.
    Grupos chicos rehacen menos en una corrección; muy chicos gastan más en arrancar."""
    T=Q.get('titular'); k=0; g=[]
    if T:
        h=max(T.get('hasta',0),T.get('cubrir_hasta',0)+.05,2.2)*30; s=0
        while k<len(Z) and s<h: s+=PLAN[k]['n']; k+=1
        g.append(list(range(k)))
    # los grupos se recuerdan: si una corrección cambia una duración, no se reparten de nuevo las piezas que siguen igual
    m='partes/grupos.json'; antes=json.load(open(m,encoding='utf-8')) if os.path.exists(m) else None
    for j in range(k,len(Z)):
        junta=j>k and 'a' in Z[j] and 'a' in Z[g[-1][0]]; s=sum(PLAN[i]['n'] for i in g[-1]) if junta else 0
        if junta and (s<420 and Z[j]['a'] not in antes if antes is not None else s<210): g[-1].append(j)
        else: g.append([j])
    json.dump([Z[x[0]]['a'] for x in g if 'a' in Z[x[0]]],open(m,'w',encoding='utf-8'))
    return g
def con_titulo(v):
    T=Q['titular']; k=huella(os.path.basename(v),T,codigo('titulo.py'))
    def hace(o):
        u=o+'.u.mp4'; corre(['ffmpeg','-y','-v','error','-i',v,'-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-shortest','-c:v','copy','-c:a','aac',u])
        corre([PY,D+'/titulo.py',f'{D}/{u}',f'{D}/{o}',T['y'],T['l1'],T['l2']],RAIZ); os.remove(u)
    return parte('titulo',k,hace)
def capa(T,G,i,n,vid,nom,esc=1,rango=None):
    """Frases, mockups y zooms de un grupo que empieza en el cuadro i. Los tiempos van contados desde el grupo: si el grupo se mueve, sigue sirviendo."""
    a,b=(i+(rango[0] if rango else 0))/30,(i+(rango[1]+1 if rango else n))/30; m=lambda t: round(t-i/30,4)
    def mueve(x): return {**x,**{k:m(x[k]) for k in ('desde','hasta','d') if k in x},**{k:[mueve(r) for r in x[k]] for k in ('renglones','palabras') if k in x}}
    ini=lambda x: x['renglones'][0]['d'] if 'renglones' in x else x['palabras'][0]['d'] if 'palabras' in x else x['desde']
    bl=[mueve(x) for x in G['bloques'] if ini(x)<b and x['hasta']>a]; zo=[mueve(x) for x in G['zooms'] if x['desde']<b and x['hasta']>a]
    if not bl and not zo and not rango: return vid
    p=dict(video=f'p/{REL}/{vid}',duracion_s=n/30,bloques=bl,zooms=zo); k=huella(os.path.basename(vid),p,SRC('reel/motion/CapaFrases.tsx','estilo/capa-frases.ts'),[sello(f"{RAIZ}/{x['src']}") for x in bl if x['tipo']=='producto'],esc,rango)
    return parte(nom,k,lambda o: T.pide(op='dibujar',id='CapaFrases',props=p,salida=f'{D}/{o}',escala=esc,crf=12 if esc==1 else 26,**({'rango':rango} if rango else {})))
def dibuja(T,G,fondo,quiero=None,esc=1):
    """Dibuja los grupos que hagan falta. quiero=(a,b) en cuadros limita a un tramo. Devuelve [(archivo, primer cuadro, cuadros)]."""
    g=grupos(); ini=[0]
    for p in PLAN: ini.append(ini[-1]+p['n'])
    N=ini[-1]; de=lambda x: ini[x[0]]; a_=lambda x: ini[x[-1]+1]; va=[x for x in g if not quiero or (de(x)<quiero[1] and a_(x)>quiero[0])]
    final=not quiero or quiero[1]>N; f0=int(np.ceil(fondo*30-1e-3)); f1=min(N,f0+96); corta=[ini[j] for j in range(len(Z)) if 'a' not in Z[j] and f0+30<=ini[j]<f1]; f1=min(corta+[f1]); toca=[x for x in g if de(x)<f1 and a_(x)>f0] if final else []
    hilo=ThreadPoolExecutor(2); hilo2=ThreadPoolExecutor(2); con=lambda x: any('a' not in Z[j] for j in x); B={}  # 2 a la vez, más Remotion: deja aire a la computadora
    falta=[x for x in va+[x for x in toca if x not in va]]
    for x in falta:
        if not con(x): B[x[0]]=hilo.submit(base,x,{})
    for x in falta:
        if con(x): B[x[0]]=hilo.submit(base,x,{j:animacion(T,Z[j],esc) for j in x if 'a' not in Z[j]})
    def cierre(o):
        u=o+'.u.mp4'; s=o+'.c.mp4'; i=de(toca[0]); une([B[x[0]].result() for x in toca],u,12,ini=f0-i,fin=f1-i); corre(['ffmpeg','-y','-v','error','-i',u,'-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-shortest','-c:v','copy','-c:a','aac',u+'.a.mp4'])
        corre([PY,CIERRE,u+'.a.mp4',s,'--fondo',0,'--texto',*Q['cierre']['texto']]); n=cuadros(s); une([s],o,12,ini=n-93,fin=n)
        for x in (u,u+'.a.mp4',s): os.remove(x)
    fc=hilo2.submit(lambda: parte('cierre',huella([os.path.basename(B[x[0]].result()) for x in toca],f0-de(toca[0]),f1-f0,Q['cierre']['texto'],codigo(CIERRE)),cierre)) if final else None
    ft=hilo2.submit(lambda: con_titulo(B[va[0][0]].result())) if va and Q.get('titular') and va[0] is g[0] else None
    # codificación definitiva de cada trozo en cuanto está listo, todos con los mismos ajustes: así se pegan sin volver a codificar
    trozo=lambda f,i: f if quiero else parte(f'trozo{i}',huella(os.path.basename(f),16,'fast','t1'),lambda o: une([f],o,16))
    if fc: fz=hilo2.submit(lambda: trozo(fc.result(),'-cierre'))
    sal=[]
    for x in (va[1:]+va[:1] if ft else va):  # el titular se prepara mientras Remotion dibuja lo demás
        n=ini[x[-1]+1]-ini[x[0]]; v=ft.result() if ft and x is va[0] else B[x[0]].result(); r=None
        if quiero: r=[max(0,quiero[0]-ini[x[0]]),min(n,quiero[1]-ini[x[0]])-1]
        c=capa(T,G,ini[x[0]],n,v,('prueba' if quiero else 'capa')+str(x[0]+1),esc,r); sal.append((hilo2.submit(trozo,c,x[0]+1),ini[x[0]]+(r[0] if r else 0),r[1]-r[0]+1 if r else n))
    if fc: sal.append((fz,N,93))
    return [(a.result(),b,c) for a,b,c in sorted(sal,key=lambda q: q[1])],N
def pega(archivos,aud,o):
    l=o+'.txt'; open(l,'w',encoding='utf-8').write(''.join(f"file '{D}/{a}'\n" for a in archivos)); corre(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',l,'-i',aud,'-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',o]); os.remove(l)

# ───────── órdenes ─────────
def revisar(T):
    global PLAN
    G,fondo,PLAN=tiempos(); mal,avi,guion=lecturas(G); r=T.pide(op='validar',props={**G,'video':''}); mal+=r['errores']
    if G['duracion_s']>45.05: mal.append(f"quedaría en {G['duracion_s']} s; recorta a 45 o menos")
    aud=sonido(G,r['sonidos']); return G,fondo,mal,avi,guion,aud
def informe(mal,avi,guion,o):
    print('\nTEXTO QUE VA A QUEDAR (léelo una vez: ¿cierran las frases?, ¿siguen las advertencias?, ¿cuadra el número de productos?):\n ',guion)
    print('\nAVISOS (decide tú):' if avi else '\nSin avisos.'); [print('  -',x) for x in avi]
    print('\nVOZ, sobre el audio definitivo:\n ',o['texto'][-900:])
    print('\nFALLAS:' if mal else ''); [print('  -',x) for x in mal]
def limpia():
    for f in ('clip.tmp.json','frases.tmp.json','plan.json'):
        if os.path.exists(f): os.remove(f)
def main():
    op=sys.argv[1]; v=sys.argv[2] if op=='final' else None
    if v and os.path.exists(f'final-{v}.mp4'): raise SystemExit(f'FALLA: ya existe final-{v}.mp4; usa otra versión')
    T=Taller()
    try:
        G,fondo,mal,avi,guion,aud=revisar(T); di('cortes, letreros y audio listos')
        if op=='probar':
            a,b=(round(float(x)*30) for x in sys.argv[2:4]); di('probando en chico'); s,N=dibuja(T,G,fondo,(max(0,a),b),.5); h=[x for x in s if x[1]<b]
            w='partes/prueba.wav'; ini=h[0][1]; n=sum(x[2] for x in h); corre(['ffmpeg','-y','-v','error','-i',aud,'-ss',ini/30,'-t',n/30,w]); w2=w[:-4]+'.m4a'; corre(['ffmpeg','-y','-v','error','-i',w,'-c:a','aac',w2])
            une([x[0] for x in h],'prueba.mp4',26,w2,esc=.5,preset='veryfast'); os.remove(w); os.remove(w2); m=min(24,max(1,int(n/15))); corre(['ffmpeg','-y','-v','error','-i','prueba.mp4','-vf',f"fps={m/(n/30):.4f},scale=270:-1,tile={min(6,m)}x{-(-m//6)}",'-frames:v','1','-update','1','prueba.jpg'])
            di(f'prueba.mp4 y prueba.jpg: de {ini/30:.2f} a {(ini+n)/30:.2f} s del final, {m} cuadros'); return 0
        if op=='revisar':
            o,_=oye(aud); o['ok'] or mal.append('voz: hay uniones con falla (arriba)'); informe(mal,avi,guion,o); di('REVISIÓN CON FALLAS: corrige antes de armar' if mal else 'REVISIÓN LIMPIA'); return 2 if mal else 0
        if op!='final': raise SystemExit(__doc__)
        if mal: informe(mal,avi,guion,dict(texto='(no se llegó a comprobar)')); raise SystemExit('FALLA: no se arma con fallas pendientes')
        with ThreadPoolExecutor(1) as h:
            fo=h.submit(oye,aud); s,N=dibuja(T,G,fondo); o,pal=fo.result()  # la voz se comprueba mientras se dibuja
        if not o['ok']: print(o['texto'][-1500:]); raise SystemExit('FALLA: voz con fallas; corrige el corte y repite (lo ya dibujado se conserva)')
        di('pegando los trozos'); t=f'partes/tmp-{v}.mp4'; pega([x[0] for x in s],aud,t); n=cuadros(t)
        if n!=N+93: raise SystemExit(f'FALLA: salieron {n} cuadros y debían ser {N+93}')
        os.replace(t,f'final-{v}.mp4'); shutil.copy('uniones.json',f'uniones-{v}.json'); shutil.copy(pal,f'final-{v}-palabras.json'); json.dump(G,open(f'frases-{v}.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
        print(o['texto'][-400:]); pico=re.findall(r'max_volume: (-?[\d.]+)',subprocess.run(['ffmpeg','-hide_banner','-i',f'final-{v}.mp4','-vn','-af','volumedetect','-f','null','-'],capture_output=True).stderr.decode('utf-8','replace'))[-1]
        di(f'LISTO final-{v}.mp4 · {n/30:.2f} s · {lufs(f"final-{v}.mp4")} LUFS · pico {pico} dB · hechas: {", ".join(hechas) or "ninguna"} · reutilizadas: {", ".join(usadas) or "ninguna"}')
        with open('tiempos.log','a',encoding='utf-8') as q: q.write(f"{time.strftime('%Y-%m-%d %H:%M')} final {v} {time.time()-T0:.0f} s; hechas {len(hechas)}, reutilizadas {len(usadas)}\n")
        return 0
    finally: T.cierra(); limpia()
if __name__=='__main__': sys.exit(main() if len(sys.argv)>1 else __doc__)
