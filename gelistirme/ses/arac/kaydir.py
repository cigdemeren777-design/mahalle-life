"""Örnek sesin kalınlığını ve gırtlak boyunu değiştirir (Praat). kullanım: kaydir.py <örnek> <yarım ses> [biçim oranı] [yeni ad]"""
import sys,json; sys.path.insert(0,"./ses/arac")
import numpy as np,soundfile as sf,parselmouth
from parselmouth.praat import call
C="./ses/cikti/"
def kaydir(w,sr,yarim,oran=1.,hz=150):
    s=parselmouth.Sound(w.astype("float64"),sr); lo,hi=max(50,hz*.45),min(700,hz*2.8)
    p=call(s,"To Pitch",0,lo,hi); med=call(p,"Get quantile",0,0,.5,"Hertz"); return call([s,p],"Change gender",oran,med*2**(yarim/12),1.,1.).values[0].astype("float32")
if __name__=="__main__":
    ad,y=sys.argv[1],float(sys.argv[2]); o=float(sys.argv[3]) if len(sys.argv)>3 else 1.; yeni=sys.argv[4] if len(sys.argv)>4 else ad+"9"
    O=json.load(open(C+"ornek.json")); w,sr=sf.read(C+f"ornek/{ad}.wav",dtype="float32"); v=kaydir(w,sr,y,o,O[ad]["hz"]); sf.write(C+f"ornek/{yeni}.wav",v,sr); print(yeni,len(v)/sr)
