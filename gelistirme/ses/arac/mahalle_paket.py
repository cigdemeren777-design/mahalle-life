"""0.32'nin mahalle sözlerini oyuna ekler: ses dosyalarının sonuna ve voicelist.js'e. İki dinleyicinin de anlayamadığı, sesi sahibine benzemeyen kayıt girmez.
kullanım: yeni_paket.py <src klasörü> [kbps]"""
import sys,os,re,json; sys.path.insert(0,"./ses/arac")
from paket import hazirla,mp3,BIP
from olcum import CTC
from concurrent.futures import ThreadPoolExecutor
SRC=sys.argv[1]+"/"; KB=int(sys.argv[2]) if len(sys.argv)>2 else 40; C="./ses/cikti/"
D=json.load(open(C+"mahalle.json")); W={}
for p in (0,1): W.update(json.load(open(f"{C}ikincimahalle_{p}.json")))
def kadin(q): m=re.search(r"\[kadın ([\d.]+)\]",q["y"]); return float(m[1]) if m else None
atla=[k for k,q in D.items() if W[k][0]<.86 or q["ben"]<.2 or (kadin(q) is not None and abs(kadin(q)-(k[0]=="k" or k[:3]=="s1_"))>.5) or (q["h"]>.3 and W[k][0]<.95)]
YENI={"k6":"n0"}; ESKI={b:a for a,b in YENI.items()}; G={}
for k in D:
    if k in atla: continue
    v,g,i=k.split("_"); G.setdefault(YENI.get(v,v),{}).setdefault(g,[]).append(int(i))
ctc=CTC(); s=open(SRC+"voicelist.js",encoding="utf8").read(); top=0; say=0
for v,gs in G.items():
    p=f"{SRC}voices/{v}.mp3"; d=bytearray(open(p,"rb").read()); asil=len(d); L=""
    isler=[(g,i) for g,l in gs.items() for i in sorted(l)]
    ham=[hazirla(f"{C}mahalle/{ESKI.get(v,v)}_{g}_{i}.wav",g,i,ctc if (g,i) in BIP else None) for g,i in isler]
    with ThreadPoolExecutor(4) as ex: M=list(ex.map(lambda w:mp3(w,KB),ham))
    T={}
    for (g,i),w,m in zip(isler,ham,M): T.setdefault(g,[]).append(f"{i}: [{len(d)}, {len(m)}, {round(len(w)/24)}]"); d+=m; say+=1
    for g,l in T.items(): L+=f"    {g}: {{ {', '.join(l)} }},\n"
    m=re.search(rf"^  {v}: \{{\n(.*?)^  \}},\n",s,re.S|re.M); assert m,v
    for g in gs: assert not re.search(rf"^    {g}: ",m[1],re.M),f"zaten ekli {v} {g}"
    s=s[:m.end(1)]+L+s[m.end(1):]; open(p,"wb").write(d); top+=len(d)-asil
open(SRC+"voicelist.js","w",encoding="utf8").write(s); print("eklenen",say,"söz",round(top/1e6,2),"MB, atlanan",len(atla),atla)
