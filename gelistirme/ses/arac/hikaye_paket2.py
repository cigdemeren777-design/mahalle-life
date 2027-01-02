"""2. parçanın seslerini oyuna ekler: beş dosya ve voicelist.js'e beş giriş. Öteki ses dosyalarına ve girişlere dokunmaz."""
import sys,os,re; sys.path.insert(0,"./ses/arac")
from paket import hazirla,mp3
SRC="./src/"; C="./ses/cikti/"
AD={"kb_h2k":("kubra-2","h2k",50),"bn_h2b":("kivircik-2","h2b",31),"h5_h2d":("ors-2","h2d",17),"h2_h2v":("vites-2","h2v",20),"h0_h2t":("veresiye-2","h2t",8)}
js=""; yok=[]
for k,(ses,g,n) in AD.items():
    d=bytearray(); T=[]
    for i in range(n):
        y=f"{C}hikaye2/{k}_{i}.wav"
        if not os.path.exists(y): yok.append((k,i)); continue
        w=hazirla(y,g,i,None); m=mp3(w,56); T.append(f"{i}: [{len(d)}, {len(m)}, {round(len(w)/24)}]"); d+=m
    open(f"{SRC}voices/{ses}.mp3","wb").write(d); js+=f'  "{ses}": {{\n    {g}: {{ '+", ".join(T)+" },\n  },\n"; print(ses,len(T),"söz",round(len(d)/1e3),"KB")
s=open(SRC+"voicelist.js").read(); s=re.sub(r'  // hikâye, 2\. parça\n.*?(?=^\};)','',s,flags=re.S|re.M); i=s.rindex("};"); open(SRC+"voicelist.js","w").write(s[:i]+"  // hikâye, 2. parça\n"+js+s[i:]); print("eksik",yok)
