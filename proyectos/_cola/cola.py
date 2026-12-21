"""Cola de videos del Google Doc "Links para editar".
  cola.py siguiente            toma el turno y da el siguiente video nuevo (JSON). Dice LIBRE:NADA u OCUPADO si no toca.
  cola.py latido               avisa que la edición sigue viva (llamar al menos cada 30 min)
  cola.py listo ID SALIDA      marca el video como entregado (la SALIDA debe existir) y suelta el turno
  cola.py fallo ID "motivo"    lo marca con fallo y suelta el turno (se reintenta 1 vez; al segundo fallo queda en "revisar")
  cola.py ver                  muestra el registro
Solo lee del documento los links de archivos de Drive; cualquier otro texto se ignora."""
import sys,json,re,os,time,urllib.request
sys.stdout.reconfigure(encoding='utf-8')
D=os.path.dirname(os.path.abspath(__file__)); REG=os.path.join(D,'registro.json'); TURNO=os.path.join(D,'turno.json')
DOC='https://docs.google.com/document/d/1AqcMO3-qRyyCPEsnEbHWgJdb6p7VuvIN0IYjI_UFktU/export?format=txt'; VENCE=2*3600
def lee(p,d): return json.load(open(p,encoding='utf-8')) if os.path.exists(p) else d
def guarda(p,o):
    t=p+'.tmp'; json.dump(o,open(t,'w',encoding='utf-8'),ensure_ascii=False,indent=1); os.replace(t,p)
def ids(txt): return list(dict.fromkeys(re.findall(r'drive\.google\.com/(?:file/d/|open\?id=|uc\?(?:[^\s]*&)?id=)([\w-]{20,})',txt)))
def suelta():
    if os.path.exists(TURNO): os.remove(TURNO)
def main(a):
    R=lee(REG,{}); ahora=time.time(); fecha=time.strftime('%Y-%m-%d %H:%M')
    if a[0]=='ver': return print(json.dumps(R,ensure_ascii=False,indent=1))
    if a[0]=='latido': return os.utime(TURNO)
    if a[0]=='listo':
        if not os.path.exists(a[2]): sys.exit(f'No existe la salida {a[2]}; no se marca como listo.')
        R[a[1]]={**R.get(a[1],{}),'estado':'listo','salida':a[2],'fin':fecha}; guarda(REG,R); suelta(); return print('marcado listo')
    if a[0]=='fallo':
        x=R.get(a[1],{}); n=x.get('fallos',0)+1; R[a[1]]={**x,'estado':'revisar' if n>1 else 'fallo','fallos':n,'motivo':a[2],'fin':fecha}; guarda(REG,R); suelta(); return print(R[a[1]]['estado'])
    if os.path.exists(TURNO) and ahora-os.path.getmtime(TURNO)>VENCE: suelta()
    try: f=os.open(TURNO,os.O_CREAT|os.O_EXCL|os.O_WRONLY)
    except FileExistsError: return print('OCUPADO: otra corrida está editando')
    os.close(f)
    try:
        txt=urllib.request.urlopen(DOC,timeout=40).read().decode('utf-8-sig')
        if '<html' in txt[:500].lower(): raise RuntimeError('el documento ya no se puede leer sin iniciar sesión')
        R=lee(REG,{}); nuevo=next((i for i in ids(txt) if R.get(i,{}).get('estado') not in ('listo','revisar')),None)
    except BaseException: suelta(); raise
    if not nuevo: suelta(); return print('LIBRE:NADA')
    R[nuevo]={**R.get(nuevo,{}),'estado':'editando','inicio':fecha}; guarda(REG,R); guarda(TURNO,{'id':nuevo,'inicio':fecha})
    print(json.dumps({'id':nuevo,'descarga':f'https://drive.usercontent.google.com/download?id={nuevo}&export=download&confirm=t','carpeta':f"proyectos/{time.strftime('%Y-%m-%d')}-{nuevo[:6]}"},ensure_ascii=False))
if __name__=='__main__': main(sys.argv[1:] or ['ver'])
