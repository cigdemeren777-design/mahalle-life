"""Haberleşme sözlerini oyuna ekler: her ses için ayrı küçük dosya (ör. e0-s.mp3). Öteki dosyalara dokunmaz."""
import sys,os,re,json; sys.path.insert(0,"./ses/arac")
from paket import hazirla,mp3
SRC="./src/"; C="./ses/cikti/"
D=json.load(open(C+"zeka.json")); G={}
for k in D:
    v,g,i=k.split("_"); G.setdefault(v,{}).setdefault(g,[]).append(int(i))
s=open(SRC+"voicelist.js").read(); top=0
for v,gs in G.items():
    p=f"{SRC}voices/{v}.mp3"; d=bytearray(open(p,"rb").read()); asil=len(d); L=""
    for g,l in gs.items():
        T=[]
        for i in sorted(l):
            w=hazirla(f"{C}zeka/{v}_{g}_{i}.wav",g,i,None); m=mp3(w,56); T.append(f"{i}: [{len(d)}, {len(m)}, {round(len(w)/24)}]"); d+=m
        L+=f"    {g}: {{ {', '.join(T)} }},\n"
    m=re.search(rf"^  {v}: \{{\n(.*?)^  \}},\n",s,re.S|re.M); assert m,v; assert "haber" not in m[1].lower(),"zaten ekli "+v
    s=s[:m.end(1)]+L+s[m.end(1):]; open(p,"wb").write(d); top+=len(d)-asil
open(SRC+"voicelist.js","w").write(s); print("eklenen KB",round(top/1e3),"ses",len(G))
