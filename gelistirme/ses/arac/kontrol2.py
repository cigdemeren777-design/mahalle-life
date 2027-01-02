"""Son dosyaların ikinci dinleyiciyle (whisper) denetimi: MP3'lerden kesilen her söz balondaki yazıyla karşılaştırılır.
kullanım: kontrol2.py <src> <parça/parça>   (ort ortamı)"""
import sys,json,subprocess,random,time,os,numpy as np; sys.path.insert(0,"./ses/arac")
from dinle2 import Kulak
from ikikarar import h2
src=sys.argv[1]; a,b=(int(x) for x in sys.argv[2].split("/")); C="./ses/cikti/"
BIPLI={("kizgin",i) for i in(2,8,9,13,17)}|{("yerde",6),("kacti",4),("ezildi",4)}
js=f'import("{src}/voicelist.js").then(async v=>{{const t=await import("{src}/talk.js");const o=[];for(const [s,g] of Object.entries(v.CLIPS))for(const [k,l] of Object.entries(g))for(const [i,c] of Object.entries(l))o.push([s,k,+i,...c,t.lineText(t.lineOf(k,+i))]);console.log(JSON.stringify(o))}})'
L=json.loads(subprocess.run(["node","-e",js],capture_output=True,text=True,check=True).stdout); random.seed(7); random.shuffle(L); L=L[a::b]; veri={}; k=Kulak(); out=[]; t=time.time()
def ses(s,off,n):
    d=veri.setdefault(s,open(f"{src}/voices/{s}.mp3","rb").read())[off:off+n]
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","-","-ar","16000","-ac","1","-f","f32le","-"],input=d,capture_output=True).stdout,"float32")
for s in range(0,len(L),12):
    g=L[s:s+12]; y=k.paket([(i,ses(x[0],x[3],x[4])) for i,x in enumerate(g)])
    for i,x in enumerate(g): out.append(dict(s=x[0],g=x[1],i=x[2],yazi=x[6],duyulan=y[i].strip(),h=round(h2(x[6],y[i]),2),bip=(x[1],x[2]) in BIPLI))
json.dump(out,open(f"{C}kontrol2_{a}.json","w"),ensure_ascii=False); n=[o for o in out if not o["bip"]]
print("söz",len(out),"aynı duyulan",sum(o["h"]<=.15 for o in n),"/",len(n),"süre",round(time.time()-t))
for o in sorted(n,key=lambda o:-o["h"]):
    if o["h"]>.2: print("  ",o["s"],o["g"],o["i"],o["h"],"|",o["yazi"],"|",o["duyulan"])
