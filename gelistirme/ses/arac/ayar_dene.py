import sys; sys.path.insert(0,"./ses/arac")
from hizli import *
from olcum import CTC,harf,resample_poly
m=ac(); c=CTC(); torch.set_num_threads(4); print("açıldı",flush=True)
D=[("angry, shouting","Lan manyak mısın?!"),("angry, scolding loudly","Terbiyesiz! Polisi arıyorum!"),("hurt, weak voice","Dişim gitti…"),("scared, crying out","Vurma abi, vurma!"),("angry, threatening","Ağzını burnunu dağıtırım!"),("dizzy, weak voice","Başım dönüyor…")]
K=["h1","k8","e5","kb"]; on={k:onsoz(m,m._encode_wav(R+f"dene/kisi/{k}_ref.wav")) for k in K}
for S,cfg,stil in ((10,2.0,1),(10,2.8,1),(7,2.0,1),(7,2.8,1),(10,2.0,0)):
    isler=[dict(text=(f"({a})" if stil else "")+b,want=b,seed=77+q,on=on[k],ad=f"{k}{q}") for k in K for q,(a,b) in enumerate(D)]
    H={}; top=[0]
    def bitti(i,w,b): H[i]=harf(isler[i]["want"],c.yaz(resample_poly(w,1,3).astype("float32"))); top[0]+=len(w)/48000
    t0=time.time(); uret(m,isler,B=16,steps=S,cfg=cfg,bitti=bitti,oran=4.0); s=time.time()-t0
    v=np.array(list(H.values())); print(f"adım {S} cfg {cfg} stil {stil}: harf hatası {v.mean():.3f}  temiz(<0.15) {(v<.15).sum()}/{len(v)}  ses {top[0]:.0f}sn süre {s:.0f}  oran {s/top[0]:.2f}",{isler[i]["ad"]:round(h,2) for i,h in H.items() if h>=.3},flush=True)
print("BİTTİ",flush=True)
