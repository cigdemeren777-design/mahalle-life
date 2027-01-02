"""4. parçanın seslerini oyuna ekler: dokuz dosya ve voicelist.js'e dokuz giriş. Öteki ses dosyalarına ve girişlere dokunmaz."""
import sys,os,re; sys.path.insert(0,"./ses/arac")
from paket import hazirla,mp3
SRC="./src/"; C="./ses/cikti/"
AD={"kubra-5":("kb",{"h5k":15}),"kivircik-5":("bn",{"h5b":8}),"serkan-5":("sr",{"h5s":4,"h5r":7})}
js=""; yok=[]
for ses,(k,G) in AD.items():
    d=bytearray(); L=[]
    for g,n in G.items():
        T=[]
        for i in range(n):
            y=f"{C}hikaye5/{k}_{g}_{i}.wav"
            if not os.path.exists(y): yok.append((k,g,i)); continue
            w=hazirla(y,g,i,None); m=mp3(w,40); T.append(f"{i}: [{len(d)}, {len(m)}, {round(len(w)/24)}]"); d+=m
        L.append(f"    {g}: {{ "+", ".join(T)+" },\n")
    open(f"{SRC}voices/{ses}.mp3","wb").write(d); js+=f'  "{ses}": {{\n'+"".join(L)+"  },\n"; print(ses,sum(G.values()),"söz",round(len(d)/1e3),"KB")
s=open(SRC+"voicelist.js").read(); s=re.sub(r'  // hikâye, 5\. parça\n.*?(?=^\};)','',s,flags=re.S|re.M); i=s.rindex("};"); open(SRC+"voicelist.js","w").write(s[:i]+"  // hikâye, 5. parça\n"+js+s[i:]); print("eksik",yok)
