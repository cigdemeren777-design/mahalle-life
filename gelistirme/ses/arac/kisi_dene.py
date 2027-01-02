import sys; sys.path.insert(0,"./ses/arac")
from hizli import *
import soundfile as sf
m=ac(); print("açıldı",flush=True)
K={"h1":("A huge Turkish gang tough guy, 32 years old, very deep menacing rough growling voice","Bak güzel kardeşim, burası bizim mahalle. Buraya gelen önce bir selam verir, sonra işine bakar."),
"k8":("A shy gentle young Turkish woman, 20 years old, thin soft high-pitched voice","Merhaba, kolay gelsin. Ben de tam eve gidiyordum, hava bugün çok güzel değil mi?"),
"e5":("An old Turkish uncle in his sixties, hoarse smoker's voice, slow, fatherly and grumpy","Evladım, bizim zamanımızda bu sokakta herkes birbirini tanırdı, şimdi kimse selam vermiyor."),
"kb":("A 23-year-old Turkish street-tough tomboy woman, husky low voice, cocky, teasing, street accent","Ne bakıyon öyle hırt gibi? Motoru sürmeyi biliyor musun sen, yoksa hava mı atıyon?")}
os.makedirs(R+"dene/kisi",exist_ok=True)
ref={}
def r(i,w,b): k=list(K)[i]; sf.write(R+f"dene/kisi/{k}_ref.wav",w,48000); ref[k]=w; print(k,"örnek",round(len(w)/48000,2),b,flush=True)
t0=time.time(); uret(m,[dict(text=f"({a}){b}",seed=5) for a,b in K.values()],B=4,steps=10,bitti=r,ayrinti=True); print("örnekler",round(time.time()-t0,1),flush=True)
D=[("friendly, casual greeting","Eyvallah kardeşim."),("very angry, shouting, aggressive","Gel lan buraya!"),("terrified, screaming in panic","Kaçın, deli bu!"),("in pain, groaning, weak voice","Of… anam…"),("smug, mocking, contemptuous","Bir daha gelme buralara!")]
on={k:onsoz(m,m._encode_wav(R+f"dene/kisi/{k}_ref.wav")) for k in K}
for S in (10,6):
    top=[0]; isler=[dict(text=f"({a}){b}",seed=31+q,on=on[k],ad=f"{k}_s{S}_{q}") for k in K for q,(a,b) in enumerate(D)]
    def bitti(i,w,b): sf.write(R+"dene/kisi/"+isler[i]["ad"]+".wav",w,48000); top[0]+=len(w)/48000
    t0=time.time(); uret(m,isler,B=16,steps=S,bitti=bitti,ayrinti=True); s=time.time()-t0; print("adım",S,"ses",round(top[0],1),"süre",round(s,1),"oran",round(s/top[0],2),flush=True)
print("BİTTİ",flush=True)
