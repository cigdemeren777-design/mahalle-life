"""Kübra'nın iki yeni sözünü kubra-2 ve kubra-3 dosyalarının sonuna ekler."""
import sys,re; sys.path.insert(0,"./ses/arac")
from paket import hazirla,mp3
SRC="./src/"; C="./ses/cikti/"
s=open(SRC+"voicelist.js").read()
for ses,g,i,kl in (("kubra-2","h2k",50,"hikaye2"),("kubra-3","h3k",47,"hikaye3")):
    p=f"{SRC}voices/{ses}.mp3"; d=open(p,"rb").read(); w=hazirla(f"{C}{kl}/kb_{g}_{i}.wav",g,i,None); m=mp3(w,56)
    r=re.search(rf'("{ses}": \{{\n    {g}: \{{ .*?)( \}},\n)',s); assert r and f" {i}: [" not in r[1]
    s=s[:r.end(1)]+f", {i}: [{len(d)}, {len(m)}, {round(len(w)/24)}]"+s[r.end(1):]; open(p,"wb").write(d+m); print(ses,len(m))
open(SRC+"voicelist.js","w").write(s)
