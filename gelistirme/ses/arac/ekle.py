"""Elde yapılan örnekleri (kaydırılmış) ölçüp ornek.json'a ekler, son seçimi yazar."""
import sys,json; sys.path.insert(0,"./ses/arac")
from olcum import *
from plan import SES
C=R+"cikti/"; O=json.load(open(C+"ornek.json")); c=CTC(); kim=Kimlik()
for y in sys.argv[1:]:
    k,_=y.split("_"); x=oku(C+f"ornek/{y}.wav"); u,d,h=c.uyum(x,SES[k][1]); f,p=perde(x)
    O[y]=dict(u=round(u,2),h=round(h,2),hz=round(f),hnr=round(p,1),sure=round(len(x)/16000,2),kesik=False,e=[round(float(v),4) for v in kim(x)],y=d); print(y,{q:v for q,v in O[y].items() if q!="e"})
json.dump(O,open(C+"ornek.json","w"),ensure_ascii=False)
s=json.load(open(C+"secim_ham.json")); s.update({y.split("_")[0]:y for y in sys.argv[1:]},h4="h4_6"); json.dump(s,open(C+"secim.json","w")); E={k:np.array(O[a]["e"]) for k,a in s.items()}
b=sorted(((round(float(E[a]@E[q]),2),a,q) for a in E for q in E if a<q),reverse=True)[:10]; print("ses",len(s),"en benzerler",b)
