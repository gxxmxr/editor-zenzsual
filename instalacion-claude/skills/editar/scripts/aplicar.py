"""Uso: python aplicar.py original.mp4 plan.json salida.mp4  (ver SKILL.md, paso 4)"""
import sys, json, os, subprocess, tempfile, wave
from fractions import Fraction
import numpy as np
from PIL import Image, ImageFilter

src, plan, out = sys.argv[1:4]
if os.path.exists(out): sys.exit(f"Ya existe {out}; usa otro nombre.")
P = json.load(open(plan, encoding="utf8"))
info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", src]))
v = next(s for s in info["streams"] if s["codec_type"] == "video")
if v.get("color_transfer") in ("smpte2084", "arib-std-b67"):
    sys.exit("El video es HDR: conviértelo a SDR (Rec. 709) antes.")
fps = Fraction(v["r_frame_rate"]); dur = float(info["format"]["duration"])
keep = P.get("conservar") or [[0, dur]]
for a, b in keep + P.get("silenciar", []):
    if not a < b: sys.exit(f"Tramo inválido: {a}-{b}")
# a cuadros exactos, para que audio e imagen duren lo mismo
K = [(round(a * fps), round(min(b, dur) * fps)) for a, b in keep]

tmp = tempfile.mkdtemp()
png = os.path.join(tmp, "f.png")
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", src, "-frames:v", "1", png])
W, H = Image.open(png).size  # ya con la rotación aplicada

R = 44100
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", src, "-vn", "-ac", "2", "-ar", str(R), "-f", "s16le", "-"])
A = np.frombuffer(raw, np.int16).reshape(-1, 2).astype("float32")
for a, b in P.get("silenciar", []): A[int(a * R):int(b * R)] = 0
parts = []
for a, b in K:
    n = round((b - a) / fps * R); s = A[round(a / fps * R):][:n]
    s = np.concatenate([s, np.zeros((n - len(s), 2), "float32")])
    f = min(220, n // 2); g = np.linspace(0, 1, f)[:, None]
    s[:f] *= g; s[n - f:] *= g[::-1]  # evita chasquidos
    parts.append(s)
wav = os.path.join(tmp, "a.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(R)
    w.writeframes(np.concatenate(parts).astype(np.int16).tobytes())

def caja(claves, t):
    c = sorted(claves); ts = [k[0] for k in c]
    if not ts[0] - 1e-6 <= t <= ts[-1] + 1e-6: return None
    return [float(np.interp(t, ts, [k[i] for k in c])) for i in range(1, 5)]

def tapar(im, c):
    x, y, w, h = c; m = 16
    x0, y0 = max(0, int(x) - m), max(0, int(y) - m)
    x1, y1 = min(W, int(x + w) + m), min(H, int(y + h) + m)
    if x1 - x0 < 3 or y1 - y0 < 3: return
    r = im.crop((x0, y0, x1, y1))
    mask = Image.new("L", r.size, 0)
    mask.paste(255, (int(x) - x0 - m // 2, int(y) - y0 - m // 2, int(x + w) - x0 + m // 2, int(y + h) - y0 + m // 2))
    im.paste(r.filter(ImageFilter.GaussianBlur(max(26, min(w, h) / 6))), (x0, y0), mask.filter(ImageFilter.GaussianBlur(4)))

rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-an", "-vf", f"fps={fps}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
wr = subprocess.Popen(["ffmpeg", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-i", wav,
    "-map", "0:v", "-map", "1:a", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
n = done = 0; last = max(b for _, b in K)
while n < last:
    buf = rd.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    if any(a <= n < b for a, b in K):
        t = float(n / fps)
        cs = [c for d in P.get("desenfocar", []) if (c := caja(d["claves"], t))]
        if cs:
            im = Image.frombytes("RGB", (W, H), buf)
            for c in cs: tapar(im, c)
            buf = im.tobytes()
        wr.stdin.write(buf); done += 1
    n += 1
rd.kill(); wr.stdin.close()
if wr.wait(): sys.exit("ffmpeg falló al escribir el video.")
print(f"Listo: {out} - {float(done / fps):.2f} s - {W}x{H}")
