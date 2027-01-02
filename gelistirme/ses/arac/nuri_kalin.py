"""Nuri'nin bütün sözlerini aynı oranda kalınlaştırıp dener: nuri_kalin.py <yarım ses> <oran> [yaz]"""
import sys,json,os; sys.path.insert(0,"./ses/arac")
from olcum import *
from cins import Cins
from kaydir import kaydir
from uretim_yardim import harf2
C=R+"cikti/"; st,o=float(sys.argv[1]),float(sys.argv[2]); D=json.load(open(C+"hikaye3.json")); c=CTC(); cins=Cins(); out=[]
os.makedirs(C+"nr_dene",exist_ok=True)
for i in range(24):
    ad=f"nr_h3n_{i}"; w,sr=sf.read(C+f"hikaye3/{ad}.wav",dtype="float32"); x=resample_poly(w,1,3).astype("float32"); f0,_=perde(x)
    v=kaydir(w,sr,st,o,max(90,f0)); q=resample_poly(v,1,3).astype("float32"); p=cins(q); u,yz,h=c.uyum(q,D[ad]["m"]); out.append((i,round(f0),round(p,2),round(harf2(D[ad]["m"],yz),2),D[ad]["h"]))
    sf.write(C+f"nr_dene/{st}_{o}_{i}.wav",v,sr)
print(st,o,"kadın sayılan",[(a[0],a[1],a[2]) for a in out if a[2]>.5],"ortalama",round(sum(a[2] for a in out)/24,2),"harf",round(sum(a[3] for a in out)/24,3),"önce",round(sum(a[4] for a in out)/24,3),"en kötü harf",max(out,key=lambda a:a[3]-a[4]))
