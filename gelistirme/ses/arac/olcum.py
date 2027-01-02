"""Kayıt denetimi: ne dediği (harf hatası), kalınlığı, pürüzü ve ses kimliği."""
import os,re,json,numpy as np,torch,soundfile as sf,parselmouth as pm
from scipy.signal import resample_poly
from math import gcd
R="./ses/"
torch.set_num_threads(int(os.environ.get("IP","4")))
def oku(f,hz=16000):
    w,sr=sf.read(f,dtype="float32",always_2d=True); w=w.mean(1); g=gcd(sr,hz); return resample_poly(w,hz//g,sr//g).astype("float32")
def norm(s):
    s=s.replace("I","ı").replace("İ","i").lower()
    for a,b in (("’",""),("'",""),("â","a"),("î","i"),("û","u"),("q","k"),("w","v"),("x","ks")): s=s.replace(a,b)
    return re.sub(r"[^a-zçğıöşü ]+"," ",s)
def sade(s): return re.sub(r"(.)\1+",r"\1",norm(s).replace(" ",""))      # boşluk ve uzatma farkı sayılmaz
def uzak(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
def harf(istenen,duyulan): a,b=sade(istenen),sade(duyulan); return uzak(a,b)/max(1,len(a))
class CTC:
    def __init__(s):
        from transformers import Wav2Vec2ForCTC,Wav2Vec2Config
        c=Wav2Vec2Config.from_pretrained(R+"model/ctc"); s.m=Wav2Vec2ForCTC(c)
        sd=torch.load(R+"model/ctc/pytorch_model.bin",map_location="cpu",weights_only=True)
        sd={k.replace("weight_g","parametrizations.weight.original0").replace("weight_v","parametrizations.weight.original1"):v for k,v in sd.items()}
        r=s.m.load_state_dict(sd,strict=False); 
        if r.missing_keys: print("eksik",r.missing_keys[:4])
        s.m.eval(); v=json.load(open(R+"model/ctc/vocab.json")); s.v={i:k for k,i in v.items()}; s.k=v; s.bos=c.pad_token_id
        s.m=torch.ao.quantization.quantize_dynamic(s.m,{torch.nn.Linear},dtype=torch.qint8)
    @torch.inference_mode()
    def yaz(s,w,ayrinti=False):
        w=np.concatenate([np.zeros(3200,"float32"),w,np.zeros(3200,"float32")]); x=(w-w.mean())/(w.std()+1e-6)
        L=s.m(torch.from_numpy(x)[None]).logits[0].log_softmax(-1); ids=L.argmax(-1).tolist(); out=[];zam=[]; son=None
        for t,i in enumerate(ids):
            if i!=son and i!=s.bos:
                c=s.v[i]; out.append(" " if c=="|" else c if len(c)==1 else ""); zam.append(t*.02-.2)
            son=i
        return ("".join(out),zam,L) if ayrinti else "".join(out).strip()
    @torch.inference_mode()
    def uyum(s,w,metin):
        """Ses bu metne ne kadar uyuyor: harf başına kayıp (0 = duyulan zaten bu), duyulan yazı, harf hatası."""
        y,_,L=s.yaz(w,True); ch=norm(metin).split(); h=[s.k["|"]] if False else []
        for i,q in enumerate(ch):
            if i: h.append(s.k["|"])
            h+= [s.k[c] for c in q if c in s.k]
        t=torch.tensor(h); kayip=torch.nn.functional.ctc_loss(L[:,None],t[None],torch.tensor([len(L)]),torch.tensor([len(t)]),blank=s.bos,reduction="sum",zero_infinity=True)
        en=-L.max(-1).values.sum(); return float((kayip-en)/max(1,len(t))),y.strip(),harf(metin,y)
    @torch.inference_mode()
    def yer(s,w,metin):
        """Zorunlu hizalama: her sözcüğün başladığı ve bittiği an (saniye)."""
        _,_,L=s.yaz(w,True); L=L.numpy(); ch=norm(metin).split(); h=[];soz=[]
        for i,q in enumerate(ch):
            if i: h.append(s.k["|"]); soz.append(-1)
            for c in q:
                if c in s.k: h.append(s.k[c]); soz.append(i)
        S=[s.bos]
        for x in h: S+=[x,s.bos]
        T,N=len(L),len(S); D=np.full((T,N),-1e9); B=np.zeros((T,N),int); D[0,0]=L[0,S[0]]; D[0,1]=L[0,S[1]]
        for t in range(1,T):
            for n in range(N):
                c=[(D[t-1,n],n)]+([(D[t-1,n-1],n-1)] if n else [])+([(D[t-1,n-2],n-2)] if n>1 and S[n]!=s.bos and S[n]!=S[n-2] else [])
                v,b=max(c); D[t,n]=v+L[t,S[n]]; B[t,n]=b
        n=N-1 if D[T-1,N-1]>D[T-1,N-2] else N-2; yol=[]
        for t in range(T-1,-1,-1): yol.append(n); n=B[t,n]
        yol=yol[::-1]; out={}
        for t,n in enumerate(yol):
            if n%2:
                q=soz[n//2]
                if q>=0: a=out.setdefault(q,[t,t]); a[1]=t
        harfler=[]
        for t,n in enumerate(yol):
            if n%2 and (not harfler or harfler[-1][2]!=n//2): harfler.append([t*.02-.2,s.v[S[n]],n//2])
        return [(ch[q],a*.02-.2,b*.02-.2+.03) for q,(a,b) in sorted(out.items())],[(a,c) for a,c,_ in harfler]
class Kimlik:
    def __init__(s):
        import onnxruntime as ort; o=ort.SessionOptions(); o.intra_op_num_threads=2
        s.o=ort.InferenceSession(R+"model/kimlik/voxceleb_resnet34_LM.onnx",o); s.ad=s.o.get_inputs()[0].name
    def __call__(s,w):
        import torchaudio.compliance.kaldi as K
        f=K.fbank(torch.from_numpy(w)[None]*32768,num_mel_bins=80,frame_length=25,frame_shift=10,sample_frequency=16000,window_type="hamming"); f=f-f.mean(0)
        e=s.o.run(None,{s.ad:f[None].numpy()})[0][0]; return e/np.linalg.norm(e)
def perde(w,hz=16000,alt=55,ust=520):
    s=pm.Sound(w.astype("float64"),hz); p=s.to_pitch_ac(None,alt,15,False,0.03,0.45,0.01,0.35,0.14,ust).selected_array["frequency"]; p=p[p>0]
    h=s.to_harmonicity().values; h=h[h>-100]
    return (float(np.median(p)) if len(p)>4 else 0., float(np.median(h)) if len(h) else 0.)
if __name__=="__main__":
    import glob,time
    c=CTC(); k=Kimlik(); D=["Eyvallah kardeşim.","Gel lan buraya!","Kaçın, deli bu!","Of… anam…","Bir daha gelme buralara!"]
    ref={a:k(oku(R+f"dene/kisi/{a}_ref.wav")) for a in ("h1","k8","e5","kb")}
    t=time.time(); n=0; sn=0; T={10:[],6:[]}
    for f in sorted(glob.glob(R+"dene/kisi/*_s*_*.wav")):
        w=oku(f); a=os.path.basename(f)[:-4]; y=c.yaz(w); want=D[int(a[-1])]; h=harf(want,y); e=k(w); T[10 if "s10" in a else 6].append(h); n+=1; sn+=len(w)/16000
        print(a.ljust(10),round(h,2),"|",want,"|",y,"| benzerlik "+" ".join(f"{q}:{float(e@v):.2f}" for q,v in ref.items()),flush=True)
    print("süre",round(time.time()-t,1),"kayıt",n,"ses",round(sn,1),{q:round(float(np.mean(v)),3) for q,v in T.items()})
