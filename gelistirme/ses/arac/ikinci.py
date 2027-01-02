"""İkinci dinleyici (whisper): şüpheli kayıtları ve rastgele temizleri dinler. kullanım: ikinci.py <en az puan> <rastgele sayısı> [parça/parça]"""
import sys,json,random,os,time; sys.path.insert(0,"./ses/arac")
from dinle2 import Kulak,oku
from plan import SOZ
C="./ses/cikti/"; D=json.load(open(C+"soz.json")); Q=C+"ikinci.json"; O=json.load(open(Q)) if os.path.exists(Q) else {}
hep=[f"{v}_{g}_{i}" for v,gs in SOZ.items() for g,l in gs.items() for i in l]; es=float(sys.argv[1]); sup=[a for a in hep if D[a]["puan"]>=es]; random.seed(4); tem=random.sample([a for a in hep if D[a]["puan"]<es],int(sys.argv[2]))
L=[a for a in sup+tem if O.get(a,{}).get("puan")!=D[a]["puan"]]; p,q=(int(x) for x in (sys.argv[3] if len(sys.argv)>3 else "0/1").split("/")); L=L[p::q]
print("dinlenecek",len(L),"şüpheli",len(sup),flush=True); t=time.time(); k=Kulak()
# aynı paketteki sözler birbirini etkilemesin diye karışık sırada
random.shuffle(L)
for s in range(0,len(L),12):
    y=k.paket([(a,oku(C+f"soz/{a}.wav")) for a in L[s:s+12]])
    for a,v in y.items(): O[a]=dict(puan=D[a]["puan"],y=v.strip())
    json.dump(O,open(Q,"w"),ensure_ascii=False); print(s+12,round(time.time()-t),flush=True)
print("BİTTİ",flush=True)
