"""soz.json'daki puanları güncel kurala göre yeniden hesaplar; iyi olanlar tekrar kaydedilmez."""
import sys,json,re; sys.argv=["x"]; sys.path.insert(0,"./ses/arac")
import ast
src=open("./ses/arac/uretim.py").read(); mod=ast.parse(src)
from olcum import harf,uzak,norm
ns=dict(re=re,harf=harf,uzak=uzak,norm=norm)
for n in mod.body:
    if getattr(n,"name","") and n.name in("puan","harf2","dogal") or isinstance(n,ast.Assign) and getattr(n.targets[0],"id","")=="DOGAL": exec(compile(ast.Module([n],[]),"x","exec"),ns)
Q="./ses/cikti/soz.json"; D=json.load(open(Q)); S=json.load(open("./ses/arac/sozler.json"))
def eski(u,h,sure,n,kesik,benzer):
    bek=.45+.068*n; return u+1.5*h+(1.5 if kesik else 0)+max(0,sure/bek-1.7)*1.2+max(0,.55-sure/bek)*3+max(0,.30-benzer)*2.5
once=sum(v["puan"]<.6 for v in D.values()); deg=[]
for a,v in list(D.items()):
    n=len(v["m"]); kesik=v["puan"]-eski(v["u"],v["h"],v["sure"],n,False,v["ben"])>1; h=ns["harf2"](v["m"],v["y"]); p=round(ns["puan"](v["u"],h,v["sure"],n,kesik,v["ben"]),2)
    if v["puan"]>=.6 and p<.6: deg.append((a,v["puan"],p,v["m"],v["y"]))
    v["puan"]=min(p,v["puan"]) if v["puan"]<.6 else p
print(once,"->",sum(v["puan"]<.6 for v in D.values()),"/",len(D))
for d in deg: print(*d,sep=" | ")
json.dump(D,open(Q,"w"),ensure_ascii=False)
