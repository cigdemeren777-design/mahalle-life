from faster_whisper import WhisperModel
import glob,wave,numpy as np
m=WhisperModel("./ses/model/whisper",device="cpu",compute_type="int8",cpu_threads=4)
for f in sorted(glob.glob("./ses/dene/yeni_*.wav")):
    w=wave.open(f); a=np.frombuffer(w.readframes(w.getnframes()),'int16').astype('float32')/32768; sr=w.getframerate(); a=a.reshape(-1,3).mean(1) if sr==48000 and len(a)%3==0 else (a[:len(a)//3*3].reshape(-1,3).mean(1) if sr==48000 else a)
    for b in (1,5):
        s,_=m.transcribe(a,language="tr",beam_size=b); print(f.split("/")[-1],b," ".join(q.text.strip() for q in s))
