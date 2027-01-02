"""Oyuna giden dosyaların denetimi: her sözün baytları kesilir, çözülür, dinlenir; balondaki yazıyla karşılaştırılır.
kullanım: kontrol.py <src klasörü> [parça/parça sayısı]"""
import sys,json,subprocess,io,os; sys.path.insert(0,"./ses/arac")
from olcum import *
from cins import Cins
from paket import BIP
src=sys.argv[1]; a,b=(int(x) for x in (sys.argv[2] if len(sys.argv)>2 else "0/1").split("/"))
js=f'import("{src}/voicelist.js").then(async v=>{{const t=await import("{src}/talk.js");const o=[];for(const [s,g] of Object.entries(v.CLIPS))for(const [k,l] of Object.entries(g))for(const [i,c] of Object.entries(l))o.push([s,k,+i,...c,t.lineText(t.lineOf(k,+i))]);console.log(JSON.stringify(o))}})'
L=json.loads(subprocess.run(["node","-e",js],capture_output=True,text=True,check=True).stdout); L=[x for x in L if x[0].endswith("-2")]; L=[x for x in L if (x[1],x[2]) in {("h2b",0),("h2v",2),("h2v",0),("h2v",14),("h2d",8),("h2v",19),("h2d",16),("h2b",30)}]; L=[x for i,x in enumerate(L) if i%b==a]
c=CTC(); cins=Cins(); kotu=[]; veri={}; out=[]
ERKEK=lambda s:s[0] in "ehzptd" or s in("kivircik-2","ors-2","vites-2","veresiye-2","murat-1","bn","s0","s3","s4","s5","s6","s8")
for s,g,i,off,n,ms,yazi in L:
    d=veri.setdefault(s,open(f"{src}/voices/{s}.mp3","rb").read())[off:off+n]
    p=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","-","-ar","16000","-ac","1","-f","f32le","-"],input=d,capture_output=True); w=np.frombuffer(p.stdout,"float32")
    metin=BIP[(g,i)][0] if (g,i) in BIP else yazi
    u,y,h=c.uyum(w,metin); k=cins(w); r=dict(s=s,g=g,i=i,yazi=yazi,duyulan=y,u=round(u,2),h=round(h,2),ms=ms,gercek=round(len(w)/16),kadin=round(k,2),bip=(g,i) in BIP,hata=p.stderr.decode()[:80],tepe=round(float(np.abs(w).max()),2)); out.append(r)
json.dump(out,open(f"{R}cikti/kontrolh2sec_{a}.json","w"),ensure_ascii=False)
n=[r for r in out if not r["bip"]]; print("söz",len(out),"temiz",sum(r["u"]<.6 for r in n),"/",len(n),"ortalama harf hatası",round(float(np.mean([r["h"] for r in n])),3),"süre sapması en çok ms",max(abs(r["gercek"]-r["ms"]) for r in out),"cins yanlış",sum((r["kadin"]>.5)==ERKEK(r["s"]) for r in out),"çözülemeyen",sum(bool(r["hata"]) for r in out))
