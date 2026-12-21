"""Arma un clip completo: tiempos → animación → montaje → cierre → titular → frases y mockups → volumen → comprobación de palabras.
Uso (desde la carpeta del proyecto, con clip.json, frases.src.json, titulo.py y voz/): armar-clip.py VERSION [PARTE]   (con PARTE usa clip-PARTE.json y frases-PARTE.src.json)
En clip.json, además de lo de montar-clip.py: "cierre":{"fondo":"o61.9","texto":[1190,1310]}, "titular":{"y":1200,"l1":"..","l2":".."}, "lufs":-15.7"""
import sys,json,os,re,subprocess,shutil
sys.stdout.reconfigure(encoding='utf-8'); v=sys.argv[1]; s_=f'-{sys.argv[2]}' if len(sys.argv)>2 else ''; v=(sys.argv[2]+'-'+v) if s_ else v; D=os.getcwd().replace('\\','/'); RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')).replace('\\','/')
PY=sys.executable; H=RAIZ+'/herramientas/py'; Q=json.load(open(f'clip{s_}.json',encoding='utf-8')); env={**os.environ,'PYTHONIOENCODING':'utf-8'}
TSX=[shutil.which('node'),RAIZ+'/node_modules/tsx/dist/cli.mjs']
def corre(c,cwd=None):
    r=subprocess.run(c,cwd=cwd,env=env,capture_output=True); t=(r.stdout+r.stderr).decode('utf-8','replace').strip()
    print('\n'.join(t.splitlines()[-6:]),flush=True)
    if r.returncode: sys.exit(f'FALLA: {os.path.basename(str(c[1]))}\n{t[-1500:]}')
    return t
if os.path.exists(f'final-{v}.mp4'): sys.exit(f'FALLA: ya existe final-{v}.mp4; usa otra versión')
F=json.load(open(f'frases{s_}.src.json',encoding='utf-8')); F['zooms']=F.get('zooms',[]); F['_fondo']=Q['cierre']['fondo']; json.dump(F,open('frases.tmp.json','w',encoding='utf-8'),ensure_ascii=False); Q['frases']='frases.tmp.json'; json.dump(Q,open('clip.tmp.json','w',encoding='utf-8'),ensure_ascii=False)
print(corre([PY,H+'/montar-clip.py','clip.tmp.json','x','--solo-tiempos']))
G=json.load(open('frases.json',encoding='utf-8')); fondo=G.pop('_fondo'); rel=D[D.index('/proyectos/')+11:]; G['video']=f'p/{rel}/titulo-{v}.mp4'; G['sfx']=f'p/{rel}/voz/sfx'; G.setdefault('sfx_db',-16); json.dump(G,open(f'frases-{v}.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
shutil.copy('uniones.json',f'uniones-{v}.json')
if G['duracion_s']>45.05: sys.exit(f"FALLA: quedaría en {G['duracion_s']} s; recorta a 45 o menos")
for pr in {z['props'] for z in Q['piezas'] if 'anim' in z}: corre(TSX+[D+'/voz/render-broll.ts',os.path.basename(pr)],RAIZ)
corre([PY,H+'/montar-clip.py','clip.tmp.json',f'cuerpo-{v}.mp4'])
corre([PY,os.path.expanduser('~')+'/.claude/skills/editar/scripts/cierre.py',f'cuerpo-{v}.mp4',f'cierre-{v}.mp4','--fondo',str(fondo),'--texto',*map(str,Q['cierre']['texto'])])
T=Q.get('titular')
if T: corre([PY,D+'/titulo.py',D+f'/cierre-{v}.mp4',D+f'/titulo-{v}.mp4',str(T['y']),T['l1'],T['l2']],RAIZ)
else: shutil.copy(f'cierre-{v}.mp4',f'titulo-{v}.mp4')
corre(TSX+[RAIZ+'/herramientas/capa-frases.ts',D+f'/frases-{v}.json',D+f'/capa-{v}.mp4'],RAIZ)
m=lambda f: float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i',f,'-vn','-af','ebur128','-f','null','-'],capture_output=True).stderr.decode('utf-8','replace'))[-1])
g=Q.get('lufs',-15.7)-m(f'capa-{v}.mp4')+.2
corre(['ffmpeg','-v','error','-i',f'capa-{v}.mp4','-c:v','copy','-af',f'volume={g:.2f}dB,alimiter=limit=0.84:level=0','-c:a','aac','-b:a','256k',f'final-{v}.mp4']); print('volumen final',m(f'final-{v}.mp4'),'LUFS')
corre(['ffmpeg','-y','-v','error','-i',f'final-{v}.mp4','-ac','1','-ar','16000',f'final-{v}.wav'])
r=subprocess.run([PY,H+'/uniones.py','final',','.join(Q['palabras']),f'clip{s_}.json',f'final-{v}.wav'],env=env,capture_output=True); print(r.stdout.decode('utf-8','replace'),r.stderr.decode('utf-8','replace')[-400:])
os.remove('clip.tmp.json'); os.remove('frases.tmp.json'); print('LISTO' if not r.returncode else 'LISTO CON FALLAS DE VOZ: corrige antes de entregar',flush=True)
