"""p1 ve e0'ın haberleşme sözlerini yeniden paketler: canlıdaki dosyanın sonuna eklenir. e0'ın bulanık 3. sözü girmez."""
import sys,re,json; sys.path.insert(0,"./ses/arac")
from paket import hazirla,mp3
K="./"; C=K+"ses/cikti/"; D=json.load(open(C+"zeka.json")); s=open(K+"src/voicelist.js").read()
for v in ("p1","e0"):
    d=bytearray(open(f"{K}live-v0251/voices/{v}.mp3","rb").read()); G={}
    for k in D:
        w,g,i=k.split("_")
        if w==v and k!="e0_haberYaya_3": G.setdefault(g,[]).append(int(i))
    for g,l in G.items():
        T=[]
        for i in sorted(l):
            w=hazirla(f"{C}zeka/{v}_{g}_{i}.wav",g,i,None); m=mp3(w,56); T.append(f"{i}: [{len(d)}, {len(m)}, {round(len(w)/24)}]"); d+=m
        b=re.search(rf"^  {v}: \{{\n(.*?)^  \}},\n",s,re.S|re.M); q=re.sub(rf"^    {g}: \{{.*\}},\n",f"    {g}: {{ {', '.join(T)} }},\n",b[1],flags=re.M); assert q!=b[1]; s=s[:b.start(1)]+q+s[b.end(1):]
    open(f"{K}src/voices/{v}.mp3","wb").write(d); print(v,len(d))
open(K+"src/voicelist.js","w").write(s)
