"""Oyundaki bütün kayıtları asıl wav dosyalarından yeniden sıkıştırır (KB kbps). Oyundaki kayıtla aynı olduğu dalga dalga karşılaştırılır:
aslı bulunamayan söz, oyundaki mp3'ten çevrilir. kullanım: kucult.py <kaynak src> <hedef src> [kbps]"""
import sys,os,re,json,subprocess,glob; sys.path.insert(0,"./ses/arac")
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from paket import hazirla,mp3,BIP
from scipy.signal import fftconvolve
K,H=sys.argv[1],sys.argv[2]; KB=int(sys.argv[3]) if len(sys.argv)>3 else 48
R="./ses/"
KIM={"kubra-1":"kb","kubra-2":"kb","kubra-3":"kb","kubra-4":"kb","kivircik-1":"bn","kivircik-2":"bn","kivircik-3":"bn","kivircik-4":"bn","baris-3":"s3","baris-4":"s3","serkan-3":"sr","serkan-4":"sr","nuri-3":"nr","nuri-4":"nr","ors-4":"h5","vites-4":"h2","pamuk-4":"h1","veresiye-4":"h0","murat-1":"s0","pamuk-1":"h1","ors-2":"h5","vites-2":"h2","veresiye-2":"h0"}
ESNAF={0:0,1:20,2:21,3:1,4:3,5:4,6:5,7:6,8:8}
from olcum import CTC
ctc=CTC()   # bipli sözlerde harflerin yeri
import threading; kilit=threading.Lock()
js=f'import("{K}/voicelist.js").then(v=>{{const o=[];for(const [s,g] of Object.entries(v.CLIPS))for(const [k,l] of Object.entries(g))for(const [i,c] of Object.entries(l))o.push([s,k,+i,...c]);console.log(JSON.stringify(o))}})'
L=json.loads(subprocess.run(["node","-e",js],capture_output=True,text=True,check=True).stdout)
D={}
for f in [*glob.glob(R+"cikti/*/*.wav"),*glob.glob(R+"genc/*/*.wav")]: D.setdefault(os.path.basename(f)[:-4],[]).append(f)
HAM={os.path.basename(f)[:-4]:open(f,"rb").read() for f in glob.glob(K+"/voices/*.mp3")}
def coz(b): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","-","-ar","24000","-ac","1","-f","f32le","-"],input=b,capture_output=True,check=True).stdout,"float32").astype(float)
def ayni(a,b):
    """İki kaydın en iyi hizadaki benzerliği (1 = aynı)."""
    n=min(len(a),len(b)); a,b=a[:n],b[:n]; c=fftconvolve(b,a[::-1]); m=len(a)-1; c=c[max(0,m-300):m+2600]; return float(c.max()/(np.linalg.norm(a)*np.linalg.norm(b)+1e-9))
def is_(q):
    s,g,i,off,n,ms=q; eski=coz(HAM[s][off:off+n]); k=KIM.get(s,s); ad=f"{k}_"+("WORDS_%d"%i if g=="oyuncu" else "ESNAF_%d"%ESNAF.get(i,i) if g=="esnaf" else f"{g}_{i}"); enc=None; iyi=0
    if True:
        for f in D.get(ad,[]):
            if "sahte" in f: continue
            if (g,i) in BIP:
                try:
                    with kilit: w=hazirla(f,g,i,ctc)
                except Exception: continue
            else: w=hazirla(f,g,i,None)
            if abs(len(w)/24-ms)>3: continue
            r=ayni(w,eski)
            if r>iyi: iyi,enc=r,w
    if iyi<.9: # aslı yok ya da başka kayıt: oyundaki ses çevrilir (kodlayıcının başta bıraktığı boşluk kesilir)
        w=eski[1105:1105+round(ms*24)] if len(eski)>=1105+round(ms*24) else eski[-round(ms*24):]; return q,mp3(w,KB),len(w),iyi,0
    return q,mp3(enc,KB),len(enc),iyi,1
with ThreadPoolExecutor(4) as ex: S=list(ex.map(is_,L))
Y={}; T={}
for (s,g,i,*_),m,n,r,k in S:
    d=Y.setdefault(s,bytearray()); T.setdefault(s,{}).setdefault(g,{})[i]=[len(d),len(m),round(n/24)]; d+=m
json.dump({"T":T,"bulunamayan":[[*q[:3],round(r,3)] for q,_,_,r,k in S if not k]},open(R+"cikti/kucult.json","w"),ensure_ascii=False)
os.makedirs(H+"/voices",exist_ok=True)
for s,d in Y.items(): open(f"{H}/voices/{s}.mp3","wb").write(d)
t=open(K+"/voicelist.js",encoding="utf8").read(); t=re.sub(r"RATE = \d+",f"RATE = {KB*125}",t)
def yer(m):
    s=m[1].strip('"'); 
    def grup(x): g=x[1]; return f"    {g}: {{ "+", ".join(f"{i}: [{a}, {b}, {c}]" for i,(a,b,c) in T[s][g].items())+" },\n"
    return f"  {m[1]}: {{\n"+re.sub(r"^    (\w+): \{.*?\},\n",grup,m[2],flags=re.M)+"  },\n"
t=re.sub(r'^  ("?[\w-]+"?): \{\n(.*?)^  \},\n',yer,t,flags=re.S|re.M); open(H+"/voicelist.js","w",encoding="utf8").write(t)
b=[x for x in S if not x[4]]
print("söz",len(S),"aslı bulunan",len(S)-len(b),"çevrilen",len(b),"| eski MB",round(sum(map(len,HAM.values()))/1e6,2),"yeni MB",round(sum(map(len,Y.values()))/1e6,2))
from collections import Counter; print(Counter((x[0][0],x[0][1]) for x in b).most_common(40))
