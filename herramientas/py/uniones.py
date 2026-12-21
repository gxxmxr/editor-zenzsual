"""Comprueba que ningún corte parta una palabra. OBLIGATORIO antes de renderizar y sobre el video final.
  uniones.py corte palabras.json cortes.json        revisa cada tramo {"tramos": [[a,b],...], "animacion": [[a,b],...]}
  uniones.py final palabras.json cortes.json|clip.json final.wav   transcribe el final y exige las mismas palabras, en orden
Sale con 2 si algo falla. Un tramo debe empezar y terminar FUERA de toda palabra (tolerancia 0.02 s)."""
import sys,json,re,unicodedata,difflib,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8'); TOL=.02
IGUAL={'peak':'pee','pig':'pee','pi':'pee','pea':'pee','pik':'pee','sensual':'zenzsual','cojosh':'cohosh','kosh':'cohosh'}
def n(t):
    t=re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',t.lower()).encode('ascii','ignore').decode()); return IGUAL.get(t,t)
def tramos(c): return [tuple(x) for x in c['tramos']+c.get('animacion',[])]
def dentro(P,a,b): return [w for w in P if w['i']>=a-TOL and w['f']<=b+TOL and (w['i']+w['f'])/2<b]
def corte(P,c):
    mal=0
    for a,b in tramos(c):
        q=dentro(P,a,b)
        if not q: print(f'FALLA {a}-{b}: no contiene ninguna palabra completa'); mal+=1; continue
        for x,lado in ((a,'empieza'),(b,'termina')):
            for w in P:
                if w['i']+TOL<x<w['f']-TOL:
                    print(f"FALLA {a}-{b}: {lado} en {x} a media palabra «{w['t']}» ({w['i']}-{w['f']}). Usa {w['i']:.2f} o {w['f']:.2f}"); mal+=1
        print(f"  {a:7.2f}-{b:7.2f}  «{q[0]['t']} … {q[-1]['t']}»  aire: {q[0]['i']-a:+.2f} / {b-q[-1]['f']:+.2f}")
    return mal
def final(P,c,wav):
    from palabras import audio,nivel,transcribe,bordes
    if 'piezas' in c:  # clip.json: en orden de salida, con las voces generadas completas
        esp=[]
        for z in c['piezas']:
            if 'wav_palabras' in z: esp+=[n(w['t']) for w in json.load(open(z['wav_palabras'],encoding='utf-8'))]
            else: esp+=[n(w['t']) for a,b in ([(z['a'],z['b'])] if 'a' in z else z['voz']) for w in dentro(P,a,b)]
    else: esp=[n(w['t']) for a,b in tramos(c) for w in dentro(P,a,b)]
    x=audio(wav); F=bordes(transcribe(x,0),nivel(x),len(x)/16000); json.dump(F,open(os.path.splitext(wav)[0]+'-palabras.json','w',encoding='utf-8'),ensure_ascii=False)
    esp=[e for e in esp if e]; got=[g for g in (n(w['t']) for w in F) if g]; mal=0
    for op,i,j,k,l in difflib.SequenceMatcher(None,esp,got,autojunk=False).get_opcodes():
        if op=='equal': continue
        e,g=''.join(esp[i:j]),''.join(got[k:l]); r=difflib.SequenceMatcher(None,e,g).ratio()
        t=F[min(k,len(F)-1)]['i']; est='aviso' if r>=.6 else 'FALLA'; mal+=est=='FALLA'
        print(f"{est} en {t:.2f} s: se esperaba «{' '.join(esp[i:j])}» y se oye «{' '.join(got[k:l])}»")
    return mal
if __name__=='__main__':
    P=sorted((w for q in sys.argv[2].split(',') for w in json.load(open(q,encoding='utf-8'))),key=lambda w:w['i']); c=json.load(open(sys.argv[3],encoding='utf-8'))
    m=corte(P,c) if sys.argv[1]=='corte' else final(P,c,sys.argv[4]); print('TODO LIMPIO' if not m else f'{m} unión(es) con falla'); sys.exit(2 if m else 0)
