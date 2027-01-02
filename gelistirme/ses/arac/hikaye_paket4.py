"""4. parçanın seslerini oyuna ekler: dokuz dosya ve voicelist.js'e dokuz giriş. Öteki ses dosyalarına ve girişlere dokunmaz."""
import sys,os,re; sys.path.insert(0,"./ses/arac")
from paket import hazirla,mp3
SRC="./src/"; C="./ses/cikti/"
AD={"kubra-4":("kb",{"h4k":67}),"kivircik-4":("bn",{"h4b":42}),"baris-4":("s3",{"h4z":14}),"serkan-4":("sr",{"h4s":6,"h4r":7}),"nuri-4":("nr",{"h4n":3}),"ors-4":("h5",{"h4d":7}),"vites-4":("h2",{"h4v":2}),"pamuk-4":("h1",{"h4p":1}),"veresiye-4":("h0",{"h4t":1})}
js=""; yok=[]
for ses,(k,G) in AD.items():
    d=bytearray(); L=[]
    for g,n in G.items():
        T=[]
        for i in range(n):
            y=f"{C}hikaye4/{k}_{g}_{i}.wav"
            if not os.path.exists(y): yok.append((k,g,i)); continue
            w=hazirla(y,g,i,None); m=mp3(w,56); T.append(f"{i}: [{len(d)}, {len(m)}, {round(len(w)/24)}]"); d+=m
        L.append(f"    {g}: {{ "+", ".join(T)+" },\n")
    open(f"{SRC}voices/{ses}.mp3","wb").write(d); js+=f'  "{ses}": {{\n'+"".join(L)+"  },\n"; print(ses,sum(G.values()),"söz",round(len(d)/1e3),"KB")
s=open(SRC+"voicelist.js").read(); s=re.sub(r'  // hikâye, 4\. parça\n.*?(?=^\};)','',s,flags=re.S|re.M); i=s.rindex("};"); open(SRC+"voicelist.js","w").write(s[:i]+"  // hikâye, 4. parça\n"+js+s[i:]); print("eksik",yok)
