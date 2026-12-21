import sys,json
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[3] if len(sys.argv)>3 else "medium",device="cpu",compute_type="int8")
import wave,numpy as np
w=wave.open(sys.argv[1]);A=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype("float32")/32768
s,i=m.transcribe(A,language="es",word_timestamps=True,beam_size=5,condition_on_previous_text=False)
W=[]
for x in s:
    print(f"[{x.start:.2f}-{x.end:.2f}] {x.text}",flush=True)
    W+= [(round(float(w.start),2),round(float(w.end),2),w.word,round(float(w.probability),2)) for w in x.words]
json.dump(W,open(sys.argv[2],"w",encoding="utf8"),ensure_ascii=False)
