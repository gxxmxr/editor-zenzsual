"""Evidencia para el revisor de audio. Uso: revisar-audio.py final.mp4 uniones-VERSION.json [informe.json]
Por cada unión: qué debía oírse a los dos lados, qué se oye de verdad (transcripción aislada de ±3 s, dos lecturas) y el volumen en la unión.
También la transcripción completa del video final frente al guion que se conservó. No decide: el revisor lee y juzga."""
import sys,json,os,subprocess,tempfile,wave,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from palabras import nivel,MODELO
sys.stdout.reconfigure(encoding='utf-8'); f,u=sys.argv[1:3]; U=json.load(open(u,encoding='utf-8')); d=tempfile.mkdtemp(); W=os.path.join(d,'a.wav')
subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-ac','1','-ar','16000',W],check=True); w=wave.open(W); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float); db=nivel(x)
def oye(a,b):
    q=os.path.join(d,'t.wav'); o=wave.open(q,'wb'); o.setparams((1,2,16000,0,'NONE','')); o.writeframes(np.concatenate([np.zeros(4800),x[max(0,int(a*16000)):int(b*16000)],np.zeros(12800)]).astype(np.int16).tobytes()); o.close()
    r=subprocess.run([os.environ['EDITOR_WHISPER_CLI'],'-m',MODELO,'-l','es','-nt','-t','8','-f',q],capture_output=True); return ' '.join(r.stdout.decode('utf-8','ignore').split())
R=[]
for k in U['uniones']:
    t=k['t']; i=int(t*100); fin='fin' in k['tipo']
    e={**k,'se_oye':oye(t-3,t+(0.15 if fin else 3)),'se_oye_antes':oye(t-3.2,t),'volumen_200ms_antes':round(float(db[max(0,i-20):i].max()),1),'minimo_en_la_union':round(float(db[max(0,i-18):i+18].min()),1)}; R.append(e)
    print(f"\n[{t:.2f} s] {k['tipo']}\n  debía: …{k['antes']} | {k['despues']}…\n  se oye (los dos lados): {e['se_oye']}\n  se oye (solo antes):    {e['se_oye_antes']}\n  volumen mínimo en la unión: {e['minimo_en_la_union']} dB",flush=True)
T=oye(0,U['uniones'][-1]['t']+.2); print('\nGUION CONSERVADO:\n ',U['guion'],'\nVIDEO FINAL, COMPLETO:\n ',T)
if len(sys.argv)>3: json.dump(dict(uniones=R,guion=U['guion'],final=T),open(sys.argv[3],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
