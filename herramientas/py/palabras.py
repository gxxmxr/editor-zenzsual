"""Tiempos REALES por palabra (Whisper con DTW + volumen). Los tiempos normales de Whisper se adelantan hasta 0.6 s: no sirven para cortar.
Uso: python palabras.py audio16k.wav palabras.json [desde hasta]
Cada palabra: {"t": texto, "i": inicio, "f": fin, "p": pico}. `i` y `f` se buscan en el valle de volumen entre los picos de palabras vecinas."""
import sys,json,os,subprocess,wave,tempfile,numpy as np
MODELO=os.environ.get('EDITOR_WHISPER_MODELO') or 'C:/Users/GIOMAR/.cache/video-editor/modelos/ggml-large-v3-turbo-q5_0.bin'
def audio(p):
    w=wave.open(p); assert (w.getframerate(),w.getnchannels())==(16000,1),'usa wav mono a 16 kHz'; return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)
def nivel(x,paso=160,v=320):
    """dB cada 10 ms (ventana de 20 ms), centrada."""
    y=np.pad(x,(v//2,v)); c=np.cumsum(np.r_[0,y.astype(np.float64)**2]); n=len(x)//paso; i=np.arange(n)*paso
    return 10*np.log10((c[i+v]-c[i])/v+1e-3)-90
def transcribe(x,base):
    d=tempfile.mkdtemp(); f=os.path.join(d,'a.wav'); w=wave.open(f,'wb'); w.setparams((1,2,16000,0,'NONE','')); w.writeframes(x.astype(np.int16).tobytes()); w.close()
    subprocess.run([os.environ['EDITOR_WHISPER_CLI'],'-m',MODELO,'-l','es','-t','8','-nfa','-dtw','large.v3.turbo','-ojf','-of',os.path.join(d,'a'),'-f',f],capture_output=True,check=True)
    P=[]; j=json.loads(open(os.path.join(d,'a.json'),'rb').read().decode('utf-8','replace'))
    for s in j['transcription']:
        # los trozos pueden partir una letra con tilde: se toma el texto del segmento y se reparte por palabras
        toks=[k for k in s['tokens'] if not k['text'].startswith('[') and k.get('t_dtw',-1)>=0]; g=[]
        for k in toks:
            if k['text'].startswith(' ') or not g: g.append([])
            g[-1].append(k)
        txt=s['text'].split()
        for n,q in enumerate(g):
            t=txt[n] if len(txt)==len(g) else ''.join(k['text'] for k in q).strip(); voz=[k for k in q if k['text'].strip(' .,;:¿?¡!…')] or q
            P.append({'t':t,'a':base+voz[0]['t_dtw']/100,'p':base+voz[-1]['t_dtw']/100})
    return P
def bordes(P,db,fin):
    """Fin de cada palabra e inicio de la siguiente: el punto más callado entre sus picos; si hay pausa, sus dos orillas."""
    for k,w in enumerate(P):
        lo=w['p']; hi=P[k+1]['a'] if k+1<len(P) else min(fin,lo+.6)
        a,b=int(lo*100),max(int(lo*100)+3,int(hi*100)); z=db[a:b+1]
        if not len(z): z=db[-3:]
        m=a+int(np.argmin(z)); calla=max(-42.0,float(z.min())+6); i=m
        while i>a and db[i-1]<=calla: i-=1
        j=m
        while j<b and j+1<len(db) and db[j+1]<=calla: j+=1
        w['f']=round(i/100,2)
        if k+1<len(P): P[k+1]['i']=round(j/100,2)
    if P:
        a=int(P[0]['a']*100); i=a
        while i>0 and db[i-1]>-42: i-=1
        P[0]['i']=round(i/100,2)
    for w in P: w['p']=round(w['p'],2); w.pop('a')
    return P
if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8'); x=audio(sys.argv[1]); d,h=(float(v) for v in sys.argv[3:5]) if len(sys.argv)>4 else (0,len(x)/16000)
    P=bordes(transcribe(x[int(d*16000):int(h*16000)],d),nivel(x),h); json.dump(P,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False)
    print(' '.join(f"{w['t']}[{w['i']:.2f}-{w['f']:.2f}]" for w in P))
