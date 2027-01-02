"""Genç ses adayları: genc_ornek.py tohum,tohum  -> genc/ornek/*.wav, genc/ornek.json"""
import sys,json,time; sys.path.insert(0,"./ses/arac")
from hizli import *
from olcum import CTC,Kimlik,perde,resample_poly
import soundfile as sf
G=R+"genc/"; ince=lambda w:resample_poly(w,1,3).astype("float32")
KM="Ne bakıyon öyle hırt gibi? Motoru sürmeyi biliyor musun sen, yoksa hava mı atıyon?"; BM="Paket bende kardeşim, merak etme. Beş dakikaya kapındayım, çayı koy sen."
SES={"kbA":("A 20-year-old Turkish young woman, fresh youthful bright voice, cheeky and energetic tomboy, teasing, street accent",KM),
"kbB":("A Turkish female university student, 21 years old, light clear young voice with a slight rasp, cocky, playful, fast street talk",KM),
"bnA":("A 20-year-old Turkish young man, fresh youthful light tenor voice, energetic, friendly, slight street accent",BM),
"bnB":("A Turkish male university student, 21 years old, bright clear young voice, lively, cheerful, slight street accent",BM)}
if __name__=="__main__":
    toh=[int(x) for x in sys.argv[1].split(",")]; ad=sys.argv[2].split(",") if len(sys.argv)>2 else list(SES); m=ac(); c=CTC(); kim=Kimlik(); torch.set_num_threads(4); t0=time.time(); p=G+"ornek.json"; D=json.load(open(p)) if os.path.exists(p) else {}
    I=[dict(text=f"({SES[k][0]}){SES[k][1]}",want=SES[k][1],k=k,seed=q*101+7,ad=f"{k}_{q}") for q in toh for k in ad if f"{k}_{q}" not in D]
    def bitti(i,w,b):
        j=I[i]; sf.write(G+f"ornek/{j['ad']}.wav",w,48000); x=ince(w); u,y,h=c.uyum(x,j["want"]); f,q=perde(x)
        D[j["ad"]]=dict(u=round(u,2),h=round(h,2),hz=round(f),hnr=round(q,1),sure=round(len(w)/48000,2),kesik=b["kesildi"],e=[round(float(v),4) for v in kim(x)],y=y); json.dump(D,open(p,"w"),ensure_ascii=False)
        print(j["ad"],{a:v for a,v in D[j["ad"]].items() if a!="e"},round(time.time()-t0),flush=True)
    uret(m,I,B=12,steps=10,cfg=2.0,bitti=bitti,oran=5.0); print("BİTTİ",flush=True)
