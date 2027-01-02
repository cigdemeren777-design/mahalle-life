"""Genç sesleri oyuna koyar: kb, bn, kubra-1…4, kivircik-1…4 dosyaları ve voicelist.js'teki girişleri yenilenir, ötekilere dokunulmaz."""
import sys,os,re; sys.path.insert(0,"./ses/arac")
from paket import hazirla,mp3
SRC="./src/"; G="./ses/genc/soz/"
AD={"kb":"kb","bn":"bn",**{f"kubra-{q}":"kb" for q in range(1,5)},**{f"kivircik-{q}":"bn" for q in range(1,5)}}
s=open(SRC+"voicelist.js",encoding="utf8").read(); yaz={}; yok=[]; say=0
for ses,k in AD.items():
    m=re.search(rf'^  "?{re.escape(ses)}"?: \{{\n(.*?)^  \}},\n',s,re.S|re.M); assert m,ses
    d=bytearray(); yeni=""
    for g,ic in re.findall(r"^    (\w+): \{(.*?)\},\n",m[1],re.M):
        T=[]
        for i in map(int,re.findall(r"(\d+): \[",ic)):
            a=f"{k}_{'WORDS' if g=='oyuncu' else g}_{i}"; p=G+a+".wav"
            if not os.path.exists(p): yok.append(a); continue
            w=hazirla(p,g,i,None); b=mp3(w,56); T.append(f"{i}: [{len(d)}, {len(b)}, {round(len(w)/24)}]"); d+=b; say+=1
        yeni+=f"    {g}: {{ "+", ".join(T)+" },\n"
    s=s[:m.start(1)]+yeni+s[m.end(1):]; yaz[ses]=bytes(d); print(ses,round(len(d)/1e3),"KB")
print("söz",say,"eksik",yok)
if yok: sys.exit("eksik var, hiçbir şey yazılmadı")
for ses,d in yaz.items(): open(f"{SRC}voices/{ses}.mp3","wb").write(d)
open(SRC+"voicelist.js","w",encoding="utf8").write(s)
