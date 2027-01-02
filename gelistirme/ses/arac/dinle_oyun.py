"""dinle.cjs'nin kaydettiği oyun sesini dinler: her söz çalarken duyulan, balondaki yazı mı?  kullanım: dinle_oyun.py <bölüm...>"""
import sys,json; sys.path.insert(0,"./ses/arac")
from olcum import *
from paket import BIP
c=CTC()
for b in sys.argv[1:]:
    J=json.load(open(R+f"dene/oyun_{b}.json")); w=np.fromfile(R+f"dene/oyun_{b}.f32","float32"); sr=J["sr"]; iyi=0; n=0
    x=resample_poly(w,16000,int(sr)) if sr!=48000 else resample_poly(w,1,3)
    for e in J["ev"]:
        if not e["ok"]: continue
        a=int((e["t"]-J["t0"]-.05)*16000); z=a+int((e["ms"]/1000/e["rate"]+.15)*16000); q=x[max(0,a):z].astype("float32")
        if len(q)<2000: continue
        oc=x[max(0,a-6400):max(1,a)]; db=lambda v:20*np.log10(np.sqrt(np.mean(v**2))+1e-6) if len(v) else -120
        u,y,h=c.uyum(q,e["text"].replace("*","i")); n+=1; ok=h<=.34; iyi+=ok; print("   " if ok else "!! ",e["key"].ljust(5),e["voice"],f"{db(q):.0f} dB (önce {db(oc):.0f})",round(u,2),round(h,2),"|",e["text"],"|",y)
    print(b,"duyulan sözler yazıyla aynı:",iyi,"/",n,"| en yüksek",round(float(np.abs(w).max()),2))
