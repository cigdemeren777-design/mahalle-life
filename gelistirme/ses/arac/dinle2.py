"""Kayıtları yazıya çevirir. Kısa kayıtlar 27 saniyelik paketlere dizilir (hızlı), tutmayanlar tek tek yeniden dinlenir."""
import sys,json,os,time,numpy as np
sys.path.insert(0,"./ses/arac")
from dinle import oku,norm,SM,WhisperModel,R
def oran(a,b): return SM(None," ".join(norm(a))," ".join(norm(b))).ratio()
class Kulak:
    def __init__(s,n=4): s.m=WhisperModel(R+"model/whisper",device="cpu",compute_type="int8",cpu_threads=n)
    def tek(s,w):
        seg,_=s.m.transcribe(np.concatenate([np.zeros(4800,'float32'),w,np.zeros(8000,'float32')]),language="tr",beam_size=3,condition_on_previous_text=False,without_timestamps=True)
        return " ".join(x.text.strip() for x in seg)
    def paket(s,L):
        """L: [(anahtar, 16 kHz ses)] -> {anahtar: yazı}"""
        out={}; i=0
        while i<len(L):
            buf=[np.zeros(4000,'float32')]; t=4000; yer=[]
            while i<len(L) and (t+len(L[i][1])+14400<16000*27 or not yer):
                w=L[i][1]; w=w/max(.05,np.abs(w).max())*.7; yer.append((L[i][0],t/16000,(t+len(w))/16000)); buf+=[w,np.zeros(14400,'float32')]; t+=len(w)+14400; i+=1
            seg,_=s.m.transcribe(np.concatenate(buf),language="tr",beam_size=2,condition_on_previous_text=False,word_timestamps=True)
            for k,_,_ in yer: out[k]=""
            for g in seg:
                for w in g.words or []:
                    c=(w.start+w.end)/2; k=min(yer,key=lambda y:0 if y[1]-.25<=c<=y[2]+.35 else min(abs(c-y[1]),abs(c-y[2])))[0]; out[k]+=w.word
        return out
def denetle(isler,kulak,esik=.86):
    """isler: [(anahtar, dosya, istenen)] -> {anahtar: [oran, istenen, duyulan]}"""
    S={k:(oku(f),want) for k,f,want in isler}; P=kulak.paket([(k,v[0]) for k,v in S.items()]); res={}
    for k,(w,want) in S.items():
        r=oran(want,P[k]); d=P[k].strip()
        if r<esik:
            t=kulak.tek(w); r2=oran(want,t)
            if r2>r: r,d=r2,t
        res[k]=[round(r,3),want,d]
    return res
if __name__=="__main__":
    import glob
    D=["Eyvallah kardeşim.","Gel lan buraya!","Kaçın, deli bu!","Of… anam…","Bir daha gelme buralara!"]
    k=Kulak(); t=time.time(); isler=[(os.path.basename(f)[:-4],f,D[int(f[-5])]) for f in sorted(glob.glob(R+"dene/kisi/*_s*_*.wav"))]
    if len(sys.argv)>1: isler=[x for x in isler if sys.argv[1] in x[0]]
    res=denetle(isler,k)
    for a,v in res.items(): print(a,v)
    print("ortalama",round(np.mean([v[0] for v in res.values()]),3),"süre",round(time.time()-t,1),"kayıt",len(res))
