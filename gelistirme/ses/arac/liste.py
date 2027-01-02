"""Kayıtlar bitmeden kuralları denemek için: plandaki sözlerin çizelgesini yazar (ses dosyası yok).
kullanım: liste.py <klasör>"""
import sys,json; sys.path.insert(0,"./ses/arac")
from plan import SOZ
ESNAF={0:0,20:1,21:2,1:3,3:4,4:5,5:6,6:7,8:8}
S=json.load(open("./ses/arac/sozler.json")); T={}
for v,gs in SOZ.items():
    for g,l in gs.items():
        for i in l:
            G,I=("oyuncu",i) if g=="WORDS" else ("esnaf",ESNAF[i]) if g=="ESNAF" else (g,i); T.setdefault(v,{}).setdefault(G,{})[I]=[0,1,int(450+66*len(S[g][i]))]
open(sys.argv[1]+"/voicelist.js","w").write("export const CLIPS = "+json.dumps(T)+";\n")
