"""Paketlemenin sözü ne kadar bozduğu: kırpma payı ve MP3 hızı denenir."""
import sys,json,glob,io,subprocess; sys.path.insert(0,"./ses/arac")
import paket; from paket import *; from olcum import CTC; from uretim_yardim import harf2
D=json.load(open(C+"soz.json")); L=[r for f in glob.glob(C+"kontrol_*.json") for r in json.load(open(f)) if not r["bip"]]
E={0:0,1:20,2:21,3:1,4:3,5:4,6:5,7:6,8:8}
ad=lambda r:(r["s"],"WORDS",r["i"]) if r["g"]=="oyuncu" else (r["s"],"ESNAF",E[r["i"]]) if r["g"]=="esnaf" else (r["s"],r["g"],r["i"])
S=sorted(L,key=lambda r:-(r["h"]-D["%s_%s_%d"%ad(r)]["h"]))[:40]+sorted(L,key=lambda r:hash(r["yazi"]+r["s"]))[:24]
c=CTC()
def coz(b): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","-","-ar","16000","-ac","1","-f","f32le","-"],input=b,capture_output=True).stdout,"float32")
def genis(w,sr,esik,on,son):
    w=sosfiltfilt(HP,w); _,f,n=duzey(w,sr); ak=np.nonzero(f>f.max()*esik)[0]; a=max(0,ak[0]*n-int(on*sr)); b=min(len(w),(ak[-1]+1)*n+int(son*sr)); w=w[a:b].copy()
    k=int(.008*sr); w[:k]*=np.linspace(0,1,k); k=int(.06*sr); w[-k:]*=np.linspace(1,0,k)**1.5
    rms,_,_=duzey(w,sr); w*=10**(-17/20)/rms; t=.72; u=np.abs(w); w=np.where(u>t,np.sign(w)*(t+(.94-t)*np.tanh((u-t)/(.94-t))),w); return resample_poly(w,1,2)
V={"şimdiki 40":((.035,.02,.09),40),"geniş 40":((.012,.05,.11),40),"geniş 56":((.012,.05,.11),56),"geniş 64":((.012,.05,.11),64),"geniş ham":((.012,.05,.11),0)}
top={}
for v,(k,kb) in V.items():
    T=[]
    for r in S:
        s,g,i=ad(r); w,sr=sf.read(C+f"soz/{s}_{g}_{i}.wav",dtype="float64"); q=genis(w,sr,*k); x=coz(mp3(q,kb)) if kb else resample_poly(q,2,3).astype("float32")
        m=D[f"{s}_{g}_{i}"]["m"]; u,y,h=c.uyum(x,m); T.append((harf2(m,y),u,y,m,len(q)/24000))
    top[v]=T; print(v.ljust(12),"bozulanlar h",round(np.mean([t[0] for t in T[:40]]),3),"u",round(np.mean([t[1] for t in T[:40]]),2),"| rastgele h",round(np.mean([t[0] for t in T[40:]]),3),"u",round(np.mean([t[1] for t in T[40:]]),2),"süre",round(sum(t[4] for t in T),1),flush=True)
for j,r in enumerate(S[:12]): print(r["s"],r["g"],r["i"],"|",r["yazi"],"|",[top[v][j][2] for v in V])
