"""Hangi kayıt oyuna girer: temizler girer, kötüler elenir. Eleme yüzünden sözsüz kalan grup varsa söyler.
cikti/kabul.json: elle bakılıp yine de anlaşılır bulunanlar. Sonuç: cikti/girecek.json"""
import json,os,sys; sys.path.insert(0,"./ses/arac")
from plan import SOZ
C="./ses/cikti/"; D=json.load(open(C+"soz.json")); K=set(json.load(open(C+"kabul.json"))) if os.path.exists(C+"kabul.json") else set()
S=json.load(open("./ses/arac/sozler.json")); gir=[];el=[];az=[];yok=[]
SABIT={"WORDS","ESNAF","kubra","kubraSelam","kubraKizgin","kubraBicak","kubraYol","taksici"}   # sırası önemli: eksiksiz olmalı
for v,gs in SOZ.items():
    for g,l in gs.items():
        iyi=[]
        for i in l:
            a=f"{v}_{g}_{i}"; d=D.get(a)
            if not d: yok.append(a); continue
            (iyi.append(i) or gir.append(a)) if d["puan"]<.6 or a in K else el.append((a,d))
        if g in SABIT and len(iyi)<len(l): az.append(("SABİT",v,g,sorted(set(l)-set(iyi))))
        elif len(iyi)<min(2,len(l)): az.append(("AZ",v,g,iyi,"/",l))
# oyunun sırasıyla söylediği sözler: bunların her birinin kaydı olmalı
sart=[f"{v}_bagiran_4" for v in SOZ if v[0] in "ek" and v[1].isdigit()]+[f"{v}_tayfaSelam_{i}" for v in SOZ if v[0]=="h" for i in range(5)]+["p0_polis_6","p1_polis_6","z0_zabita_4","z0_zabita_5"]+[f"{v}_{x}_2" for v in("z0","p0","p1") for x in("polisGitti","bicakPolis")]
eks=[a for a in sart if a not in gir]
json.dump(gir,open(C+"girecek.json","w")); print("girecek",len(gir),"elenen",len(el),"hiç yok",len(yok),yok[:12])
print("şart olup eksik:",len(eks),"/",len(sart),*[f"{a}({D[a]['puan'] if a in D else '-'})" for a in eks]); print("dikkat:"); [print("  ",*x) for x in az]
if len(sys.argv)>1: [print(a.ljust(16),d["puan"],d["u"],d["h"],d["ben"],d["sure"],"den",d["den"],"|",d["m"],"|",d["y"]) for a,d in el]
