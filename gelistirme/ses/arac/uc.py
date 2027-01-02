import sys,json; sys.path.insert(0,"./ses/arac")
from olcum import *
from cins import Cins
from kaydir import kaydir
from uretim_yardim import harf2
import paket
C=R+"cikti/"; D=json.load(open(C+"soz.json")); K={**json.load(open(C+"erkek_0.json")),**json.load(open(C+"erkek_1.json"))}; c=CTC(); cins=Cins()
def son(w,g,i): return np.frombuffer(paket.subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","-","-ar","16000","-ac","1","-f","f32le","-"],input=paket.mp3(w,56),capture_output=True).stdout,"float32")
for ad in ("e4_bicakKorku_5","e4_kacti_1","e4_tayfa_3","e4_bicakKorku_4"):
    v,g,i=ad.split("_"); i=int(i); k=K[ad]; w,sr=sf.read(C+f"soz-asil/{ad}.wav",dtype="float32"); f0,_=perde(resample_poly(w,1,3).astype("float32")); en=None
    for ek in (1,2,3,4):
        st,o=k["st"]-ek,max(.88,k["o"]-.015*ek); q=kaydir(w,sr,st,o,max(90,f0)); sf.write(C+"dene_uc.wav",q,sr); x=son(paket.hazirla(C+"dene_uc.wav",g,i,c),g,i); p=cins(x); u,y,h=c.uyum(x,D[ad]["m"]); h=harf2(D[ad]["m"],y); s=p+3*max(0,h-.1)
        if en is None or s<en[0]-.02: en=(s,st,o,p,h,y,q)
        if s<.25: break
    print(ad,"Hz",round(f0),"kaydırma",en[1],round(en[2],3),"kadın",round(en[3],2),"harf",round(en[4],2),en[5],flush=True); sf.write(C+f"soz/{ad}.wav",en[6],sr)
