"""Kadın gibi duyulan erkek kayıtlarını kalınlaştırır: en az değişiklikle, sözü bozmadan. kullanım: erkeklestir.py <parça/parça> """
import sys,json,glob,os,shutil; sys.path.insert(0,"./ses/arac")
from olcum import *
from cins import Cins
from kaydir import kaydir
from uretim_yardim import harf2
C=R+"cikti/"; a,b=(int(x) for x in sys.argv[1].split("/"))
E=lambda s:s[0] in "ehzptd" or s in("bn","s0","s3","s4","s5","s6","s8")
L=[r for f in sorted(glob.glob(C+"kontrol_*.json")) for r in json.load(open(f)) if E(r["s"]) and r["kadin"]>.4][a::b]
AD={"oyuncu":"WORDS"}; D=json.load(open(C+"soz.json")); O=json.load(open(C+"ornek.json")); sec=json.load(open(C+"secim.json")); c=CTC(); cins=Cins(); kim=Kimlik(); kay={}
for r in L:
    ad=f"{r['s']}_{AD.get(r['g'],r['g'])}_{r['i']}"; y=C+f"soz/{ad}.wav"; asil=C+f"soz-asil/{ad}.wav"
    if not os.path.exists(asil): shutil.copy(y,asil)
    w,sr=sf.read(asil,dtype="float32"); ref=np.array(O[sec[r["s"]]]["e"]); x=resample_poly(w,1,3).astype("float32"); f0,_=perde(x); m=D[ad]["m"]; en=None; p0=cins(x)
    for st,o in ((0,.96),(-1.5,.96),(-2.5,.94),(-3.5,.92),(-4.5,.91),(-6,.9),(-7.5,.88)):
        v=kaydir(w,sr,st,o,max(90,f0)); q=resample_poly(v,1,3).astype("float32"); p=cins(q); u,yz,h=c.uyum(q,m); h=harf2(m,yz); ben=float(kim(q)@ref); skor=p+max(0,h-D[ad]["h"]-.05)*3
        if en is None or skor<en[0]: en=(skor,st,o,p,h,ben,v,yz)
        if skor<.35: break
    kay[ad]=dict(st=en[1],o=en[2],once=round(p0,2),kadin=round(en[3],2),h=round(en[4],2)); print(ad.ljust(16),"Hz",round(f0),"kadın",round(p0,2),"->",round(en[3],2),"kaydırma",en[1],en[2],"harf",D[ad]["h"],"->",round(en[4],2),"benzer",round(en[5],2),"|",m,"|",en[7],flush=True)
    if en[3]<p0-.2: sf.write(y,en[6],sr)
json.dump(kay,open(C+f"erkek_{a}.json","w"),ensure_ascii=False)
