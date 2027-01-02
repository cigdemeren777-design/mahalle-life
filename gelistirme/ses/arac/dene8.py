import sys; sys.path.insert(0,"./ses/arac")
from hizli import *
import soundfile as sf
t0=time.time(); m=ac(); print("açıldı",round(time.time()-t0,1),flush=True)
from vox_metin import V
S=int(sys.argv[1]); out=sys.argv[2]; top=[0]
isler=[dict(text=f"({a}){b}",seed=11+i) for i,(a,b) in enumerate(V)]
def bitti(i,w,b):
    sf.write(R+f"dene/{out}_{i}.wav",w,48000); top[0]+=len(w)/48000; print(i,V[i][1],"ses",round(len(w)/48000,2),b,flush=True)
t0=time.time(); uret(m,isler,B=8,steps=S,bitti=bitti,ayrinti=True); s=time.time()-t0
print("toplam ses",round(top[0],1),"süre",round(s,1),"oran",round(s/top[0],2),flush=True)
