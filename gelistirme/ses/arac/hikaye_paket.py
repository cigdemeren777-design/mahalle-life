"""Hikâye seslerini oyuna ekler: dört dosya ve voicelist.js'e dört giriş. Öteki 36 ses dosyasına dokunmaz."""
import sys,os,re,glob; sys.path.insert(0,"./ses/arac")
from paket import hazirla,mp3
SRC="./src/"; C="./ses/cikti/"
AD={"s0_h1m":("murat-1","h1m",7),"kb_h1k":("kubra-1","h1k",41),"bn_h1b":("kivircik-1","h1b",40),"h1_h1p":("pamuk-1","h1p",18)}
js=""; yok=[]
for k,(ses,g,n) in AD.items():
    d=bytearray(); T=[]
    for i in range(n):
        y=f"{C}hikaye/{k}_{i}.wav"
        if not os.path.exists(y): yok.append((k,i)); continue
        w=hazirla(y,g,i,None); m=mp3(w,56); T.append(f"{i}: [{len(d)}, {len(m)}, {round(len(w)/24)}]"); d+=m
    open(f"{SRC}voices/{ses}.mp3","wb").write(d); js+=f'  "{ses}": {{\n    {g}: {{ '+", ".join(T)+" },\n  },\n"; print(ses,len(T),"söz",round(len(d)/1e3),"KB")
s=open(SRC+"voicelist.js").read(); s=re.sub(r'  // hikâye\n.*?(?=^\};)','',s,flags=re.S|re.M); i=s.rindex("};"); open(SRC+"voicelist.js","w").write(s[:i]+"  // hikâye\n"+js+s[i:]); print("eksik",yok)
