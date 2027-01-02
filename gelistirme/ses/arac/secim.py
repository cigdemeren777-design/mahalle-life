"""Her ses için en uygun örneği seçer: anlaşılır, doğru cinsiyet, tarife uygun kalınlık, ötekilerden farklı."""
import sys,json,math,os; os.environ["IP"]="4"; sys.path.insert(0,"./ses/arac")
import numpy as np
from plan import SES
C="./ses/cikti/"
O=json.load(open(C+"ornek.json")); ad=list(SES)
K=json.load(open(C+"cins.json")) if os.path.exists(C+"cins.json") else {}
yok=[a for a in O if a not in K]
if yok:
    from cins import Cins,oku; c=Cins()
    for a in yok: K[a]=round(c(oku(C+f"ornek/{a}.wav")[:16000*4]),3); json.dump(K,open(C+"cins.json","w"))
aday={k:[a for a in O if a.rsplit("_",1)[0]==k] for k in ad}; E={a:np.array(v["e"]) for a,v in O.items()}
KADIN=lambda k:k[0]=="k" or k=="s1"
def disi(k,a):
    lo,hi=SES[k][2]; f=O[a]["hz"] or 1; return 12*math.log2(lo/f) if f<lo else -12*math.log2(f/hi) if f>hi else 0.   # yarım ses: + yükselt, - alçalt
def mal(k,a):
    v=O[a]; ters=abs(float(KADIN(k))-K[a]); return (12*(ters-.25) if ters>.25 else 0)+2.5*max(0,v["u"])+5*v["h"]+.28*abs(disi(k,a))+max(0,10-v["hnr"])*.12+(3 if v["kesik"] else 0)+max(0,3.4-v["sure"])*.4
def benzer(s,k,a): return sum(4*max(0,float(E[a]@E[b])-.55) for q,b in s.items() if q!=k)
if __name__=="__main__":
    s={k:min(aday[k],key=lambda a:mal(k,a)) for k in ad if aday[k]}
    for _ in range(20):
        es=dict(s)
        for k in s: s[k]=min(aday[k],key=lambda a:mal(k,a)+benzer(s,k,a))
        if es==s: break
    for k,a in s.items():
        v=O[a]; yk=max(((float(E[a]@E[b]),q) for q,b in s.items() if q!=k),default=(0,"")); m=mal(k,a); print("!!" if m>1.6 else "  ",a.ljust(5),f"kadın {K[a]:.2f} hz {v['hz']:3d} hedef {SES[k][2]} kayma {disi(k,a):+.1f} u {v['u']} h {v['h']} hnr {v['hnr']} benzer {yk[1]} {yk[0]:.2f} maliyet {m:.2f} | "+" ".join(f"{b[-1]}:{O[b]['hz']}/{K[b]:.1f}/{mal(k,b):.1f}" for b in aday[k]))
    json.dump(s,open(C+"secim_ham.json","w")); print("eksik",[k for k in ad if k not in s])
