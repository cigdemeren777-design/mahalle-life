import sys,json,re,ast; sys.path.insert(0,"./ses/arac")
from plan import SOZ
mod=ast.parse(open("./ses/arac/uretim.py").read())
def norm(s):
    s=s.replace("I","ı").replace("İ","i").lower()
    for a,b in (("’",""),("'",""),("â","a"),("î","i"),("û","u"),("q","k"),("w","v"),("x","ks")): s=s.replace(a,b)
    return re.sub(r"[^a-zçğıöşü ]+"," ",s)
def sade(s): return re.sub(r"(.)\1+",r"\1",norm(s).replace(" ",""))
def uzak(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
def harf(i,d): a,b=sade(i),sade(d); return uzak(a,b)/max(1,len(a))
ns=dict(re=re,harf=harf,uzak=uzak,norm=norm)
for n in mod.body:
    if getattr(n,"name","") in("harf2","dogal") or isinstance(n,ast.Assign) and getattr(n.targets[0],"id","")=="DOGAL": exec(compile(ast.Module([n],[]),"x","exec"),ns)
h2=ns["harf2"]; C="./ses/cikti/"; D=json.load(open(C+"soz.json")); O=json.load(open(C+"ikinci.json"))
hep=[f"{v}_{g}_{i}" for v,gs in SOZ.items() for g,l in gs.items() for i in l]
R=[(a,D[a],O[a]["y"],round(h2(D[a]["m"],O[a]["y"]),2)) for a in hep if a in O and O[a]["puan"]==D[a]["puan"]]
if __name__=="__main__":
    for ad,f in (("puan>=.6",lambda d:d["puan"]>=.6),(".35-.6",lambda d:.35<=d["puan"]<.6),("temiz örnek",lambda d:d["puan"]<.35)):
        r=[x for x in R if f(x[1])]; print("==",ad,len(r),"ikinci de aynı duydu (<=.15):",sum(x[3]<=.15 for x in r),"<=.3:",sum(x[3]<=.3 for x in r))
        for a,d,y,h in sorted(r,key=lambda x:-x[3]):
            if h>.15 or d["puan"]>=.6: print("  ",a.ljust(15),"1:",d["puan"],d["h"],"2:",h,"|",d["m"],"| 1:",d["y"],"| 2:",y)
