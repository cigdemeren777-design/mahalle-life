"""Kübra'nın (kb) ve Kıvırcık'ın (bn) bütün sözlerini genç sesle yeniden okutur. Sözler, üsluplar ve kesme kuralları asıl
kaydedicilerden (uretim, silah, hikaye…hikaye4) alınır; sonuç genc/soz ve genc/soz.json'a yazılır.
kullanım: genc.py soz [kb,bn] | genc.py onsoz ; ESIK, DEN, SEC, CINS ortamdan"""
import sys,re; A="./ses/arac/"; sys.path.insert(0,A)
NS={}
for f in ("uretim","silah","hikaye","hikaye2","hikaye3","hikaye4"):
    s=open(A+f+".py",encoding="utf8").read(); n={"__name__":f}; exec(compile(s[:s.index("\ndef main")],f,"exec"),n); NS[f]=n
SAHIP={}; SOZ={"kb":{},"bn":{}}
for f,n in NS.items():
    for k in SOZ:
        for g,l in n["SOZ"].get(k,{}).items():
            if g not in SOZ[k]: SOZ[k][g]=list(l); SAHIP[g]=n
globals().update({k:v for k,v in NS["hikaye4"].items() if not k.startswith("__") and k not in("SOZ","TON","stil","metin","TASI","ONCE","sozler","C")})
C=R+"genc/"
_S={id(n):n["sozler"]() for n in NS.values()}
def sozler(): return None
def metin(g,i,S): n=SAHIP[g]; return n["metin"](g,i,_S[id(n)])
def stil(g,i): n=SAHIP[g]; return n["stil"](g,i) if "stil" in n else n["TON"][g]
class _D(dict):
    def __init__(s,ad): s.ad=ad
    def __missing__(s,g): return SAHIP[g][s.ad][g]
    def get(s,g,d=None): return SAHIP[g][s.ad].get(g,d)
TASI=_D("TASI"); ONCE=_D("ONCE")
s=open(A+"hikaye4.py",encoding="utf8").read(); s=s[s.index("\ndef main"):].replace('C+"hikaye4.json"','C+"soz.json"').replace("hikaye4/{j['ad']}","soz/{j['ad']}").replace('C+"hikaye4.txt"','C+"soz.txt"')
assert "hikaye4" not in s,re.findall(".{40}hikaye4.{40}",s)
if sys.argv[1]=="liste": print({k:{g:len(l) for g,l in v.items()} for k,v in SOZ.items()},sum(len(l) for v in SOZ.values() for l in v.values())); [print(g,stil(g,0),"|",metin(g,0,None),"|",TASI[g],"|",ONCE.get(g)) for v in SOZ.values() for g in v]
elif sys.argv[1]=="onsoz":
    m=ac(); sec=json.load(open(C+"secim.json"))
    for k,a in sec.items(): torch.save(onsoz(m,m._encode_wav(C+f"ornek/{a}.wav")),C+f"onsoz/{a}.pt"); print(k,a,flush=True)
else: exec(compile(s,"genc_main","exec"))
