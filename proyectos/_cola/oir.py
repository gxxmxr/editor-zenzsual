"""Oye solo un tramo de varios audios (para comparar variantes de una unión). Uso: oir.py desde hasta a.wav [b.wav ...]"""
import sys,subprocess,os,tempfile
d,h=map(float,sys.argv[1:3])
for f in sys.argv[3:]:
    t=os.path.join(tempfile.mkdtemp(),'t.wav'); subprocess.run(['ffmpeg','-y','-v','error','-ss',str(d),'-to',str(h),'-i',f,'-af','adelay=300|300,apad=pad_dur=0.8','-ac','1','-ar','16000',t])
    r=subprocess.run([os.environ['EDITOR_WHISPER_CLI'],'-m','C:/Users/GIOMAR/.cache/video-editor/modelos/ggml-large-v3-turbo-q5_0.bin','-l','es','-nt','-t','6','-f',t],capture_output=True); print(os.path.basename(f),'->',r.stdout.decode('utf-8','ignore').strip(),flush=True)
