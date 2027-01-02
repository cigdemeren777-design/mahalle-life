"""Seçilen kayıtları oyuna hazırlar: bip, kırpma, ses düzeyi, MP3; her ses için tek dosya ve yer çizelgesi.
kullanım: paket.py [kaynak klasör] [hedef src klasörü]"""
import sys,json,os,subprocess,tempfile,io; sys.path.insert(0,"./ses/arac")
os.environ.setdefault("IP","2")
import numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter,sosfiltfilt,resample_poly
from plan import SES,SOZ
R="./ses/"; C=R+"cikti/"
ESNAF={0:0,20:1,21:2,1:3,3:4,4:5,5:6,6:7,8:8}
AD=lambda g,i:("oyuncu",i) if g=="WORDS" else ("esnaf",ESNAF[i]) if g=="ESNAF" else (g,i)
# Sansür: (söyletilen metin, sözcük sırası, ilk harf, son harf) - o aralığın üstüne bip gelir
BIP={("kizgin",2):("siktir lan",0,1,3),("kizgin",8):("amaan ya burnum",0,1,5),("kizgin",9):("ulan serseri",1,0,99),("kizgin",13):("senin var ya serseri",3,0,99),
("kizgin",17):("sikerim böyle işi gel",0,1,3),("yerde",6):("siktir çok fena",0,1,3),("kacti",4):("siktir git uğraştırma",0,1,3),("ezildi",4):("yavaş lan serseri",2,0,99),("kizgin2",15):("siktir lan sen kimsin",0,1,3)}
HP=butter(2,75,"hp",fs=48000,output="sos")
def duzey(w,sr):
    n=int(.02*sr); f=np.sqrt(np.mean(w[:len(w)//n*n].reshape(-1,n)**2,1)+1e-12); return np.sqrt(np.mean(f[f>f.max()*.12]**2)),f,n
def biple(w,sr,a,b,rms):
    a,b=max(0,int(a*sr)),min(len(w),int(b*sr)); k=int(.006*sr); m=np.ones(len(w)); m[a:b]=0; e=np.ones(k)/k; m=np.convolve(np.pad(m,(k,k),"edge"),e,"same")[k:-k]
    t=np.arange(len(w))/sr; return w*m+(1-m)*np.sin(2*np.pi*1000*t)*rms*.95
def hazirla(yol,g,i,ctc):
    w,sr=sf.read(yol,dtype="float64"); w=sosfiltfilt(HP,w); rms,_,_=duzey(w,sr)
    if (g,i) in BIP:
        m,soz,ilk,son=BIP[(g,i)]; ks,hs=ctc.yer(resample_poly(w,1,3).astype("float32"),m); kel=m.split(); bas=sum(len(x) for x in kel[:soz])
        har=[h for h in hs if h[1]!="|"]; a=har[bas+ilk][0]-.03; q=bas+min(son,len(kel[soz])); b=(har[q][0]-.02) if son<99 else len(w)/sr-.02
        if son==99:   # sözcük sona kadar bipli; kuyruğu kısa tut
            _,f,n=duzey(w,sr); ak=np.nonzero(f>f.max()*.08)[0]; b=min(b,(ak[-1]+1)*n/sr+.02); a=ks[soz][1]-.05
        w=biple(w,sr,a,b,rms)
    _,f,n=duzey(w,sr); ak=np.nonzero(f>f.max()*.012)[0]; a=max(0,ak[0]*n-int(.05*sr)); b=min(len(w),(ak[-1]+1)*n+int(.11*sr))   # p, t, k patlaması sessizdir: dar kırpma sözün başını yiyordu
    w=w[a:b].copy()
    k=int(.008*sr); w[:k]*=np.linspace(0,1,k); k=int(.06*sr); w[-k:]*=np.linspace(1,0,k)**1.5
    rms,_,_=duzey(w,sr); w*=10**(-17/20)/rms; t=.72; u=np.abs(w); w=np.where(u>t,np.sign(w)*(t+(.94-t)*np.tanh((u-t)/(.94-t))),w)   # yumuşak sınır
    return resample_poly(w,1,2)
def mp3(w,kb):
    b=io.BytesIO(); sf.write(b,w,24000,format="WAV",subtype="PCM_16")
    return subprocess.run(["ffmpeg","-v","error","-i","-","-ac","1","-ar","24000","-c:a","libmp3lame","-b:a",f"{kb}k","-write_xing","0","-id3v2_version","0","-map_metadata","-1","-f","mp3","-"],input=b.getvalue(),capture_output=True,check=True).stdout
def main(kay,hedef,kb=56):
    from olcum import CTC
    os.makedirs(hedef+"/voices",exist_ok=True); isler=[]; yok=[]
    gir=set(json.load(open(C+"girecek.json"))) if os.path.normpath(kay)==os.path.normpath(C+"soz") else None   # karar.py'nin seçtikleri
    for v,gs in SOZ.items():
        for g,l in gs.items():
            for i in l:
                if gir is not None and f"{v}_{g}_{i}" not in gir: yok.append((v,g,i,"")); continue
                y=f"{kay}/{v}_{g}_{i}.wav"; (isler if os.path.exists(y) else yok).append((v,g,i,y))
    ctc=CTC() if any((g,i) in BIP for _,g,i,_ in isler) else None
    ses=[hazirla(y,g,i,ctc) for v,g,i,y in isler]
    with ThreadPoolExecutor(4) as ex: par=list(ex.map(lambda w:mp3(w,kb),ses))
    T={}; dosya={}
    for (v,g,i,_),w,m in zip(isler,ses,par):
        d=dosya.setdefault(v,bytearray()); G,I=AD(g,i); T.setdefault(v,{}).setdefault(G,{})[I]=[len(d),len(m),round(len(w)/24)]; d+=m
    for v,d in dosya.items(): open(f"{hedef}/voices/{v}.mp3","wb").write(d)
    js="// Kayıtların yeri: ses -> söz grubu -> sıra -> [dosyadaki başlangıç, bayt, süre (ms)].\n// arac/paket.py yazar; sözlerin metni talk.js'tedir.\n\n/** Dosyalarda bir saniyenin kapladığı bayt. */\nexport const RATE = "+str(kb*125)+";\nexport const CLIPS = {\n"
    for v in SOZ:
        if v in T: js+=f"  {v}: {{\n"+"".join(f"    {g}: {{ "+", ".join(f"{i}: [{a}, {b}, {c}]" for i,(a,b,c) in sorted(l.items()))+" },\n" for g,l in T[v].items())+"  },\n"
    open(hedef+"/voicelist.js","w").write(js+"};\n")
    print("kayıt",len(isler),"eksik",len(yok),"ses",len(dosya),"toplam MB",round(sum(map(len,dosya.values()))/1e6,2),"süre sn",round(sum(map(len,ses))/24000))
if __name__=="__main__": main(sys.argv[1] if len(sys.argv)>1 else C+"soz",sys.argv[2] if len(sys.argv)>2 else "./src")
