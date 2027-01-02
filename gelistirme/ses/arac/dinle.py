# kullanım: dinle.py klasör cümle_listesi.json   -> her kaydı yazıya çevirir, istenen sözle karşılaştırır
import sys,json,re,os,time,glob
from faster_whisper import WhisperModel
from difflib import SequenceMatcher as SM
import numpy as np,soundfile as sf
from scipy.signal import resample_poly
from math import gcd
def oku(f):
    w,sr=sf.read(f,dtype='float32',always_2d=True); w=w.mean(1); g=gcd(sr,16000)
    return resample_poly(w,16000//g,sr//g).astype('float32')
R="./ses/"
def norm(s):
    s=s.replace("I","ı").replace("İ","i").lower().replace("’","").replace("'","")
    s=s.replace("â","a").replace("î","i").replace("û","u")
    return re.sub(r"[^a-zçğıöşü0-9 ]+"," ",s).split()
if __name__=="__main__":
    d,L=sys.argv[1],json.load(open(sys.argv[2]))
    m=WhisperModel(R+"model/whisper",device="cpu",compute_type="int8",cpu_threads=4)
    t=time.time(); res={}
    fs=sorted(glob.glob(d+"/*.wav"))
    a,b=(int(x) for x in (sys.argv[3].split("/") if len(sys.argv)>3 else (0,1)))
    for f in fs[a::b]:
        k=os.path.basename(f)[:-4]; i=int(k.rsplit("_",1)[1]); want=L[i]
        seg,_=m.transcribe(oku(f),language="tr",beam_size=3,condition_on_previous_text=False,without_timestamps=True)
        got=" ".join(s.text.strip() for s in seg)
        r=SM(None," ".join(norm(want))," ".join(norm(got))).ratio()
        res[k]=[round(r,2),want,got]; print(k,round(r,2),"|",want,"|",got,flush=True)
    print("ORT",round(sum(v[0] for v in res.values())/max(1,len(res)),3),"tam",sum(v[0]>=.999 for v in res.values()),"/",len(res),"süre",round(time.time()-t))
