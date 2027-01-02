# Aynı kayıtların başka sıkıştırmalarla kapladığı yer ve asla uzaklığı (log-mel farkı)
import sys,os,glob,subprocess,io,random; sys.path.insert(0,"./ses/arac")
import numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from paket import hazirla
random.seed(3); C="./ses/cikti/"
F=[f for f in glob.glob(C+"zeka/*.wav")+glob.glob(C+"soz/k*_selam_*.wav")]; F=random.sample(F,60)
W=[hazirla(f,"x",0,None) for f in F]
def enc(w,ek):
    b=io.BytesIO(); sf.write(b,w,24000,format="WAV",subtype="PCM_16")
    m=subprocess.run(["ffmpeg","-v","error","-i","-","-ac","1","-ar","24000","-c:a","libmp3lame",*ek,"-write_xing","0","-id3v2_version","0","-map_metadata","-1","-f","mp3","-"],input=b.getvalue(),capture_output=True,check=True).stdout
    y=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","-","-ac","1","-ar","24000","-f","f32le","-"],input=m,capture_output=True,check=True).stdout
    return len(m),np.frombuffer(y,np.float32)
import scipy.signal as ss
def spec(x): _,_,z=ss.stft(x,24000,nperseg=512,noverlap=384); return np.log10(np.abs(z)**2+1e-7)
def fark(a,b):
    # kodlayıcının gecikmesi hizalanır
    n=min(len(a),len(b)); c=ss.fftconvolve(b[:n+3000],a[:n][::-1])[n-1-200:n-1+2600]; d=int(c.argmax())-200
    b=b[max(0,d):max(0,d)+n]; n=min(len(a),len(b)); A,B=spec(a[:n]),spec(b[:n]); k=A>A.max()-6; return float(np.sqrt(np.mean((10*(A-B)[k])**2)))
top=sum(len(w) for w in W)/24000
for ad,ek in [("56k",["-b:a","56k"]),("48k",["-b:a","48k"]),("40k",["-b:a","40k"]),("V3",["-q:a","3"]),("V4",["-q:a","4"]),("V5",["-q:a","5"]),("V6",["-q:a","6"])]:
    with ThreadPoolExecutor(4) as ex: r=list(ex.map(lambda w:enc(w,ek),W))
    print(ad,"KB/kayıt %.1f"%(sum(q[0] for q in r)/len(r)/1e3),"kbps %.0f"%(sum(q[0] for q in r)*8/top/1e3),"fark dB %.2f"%np.mean([fark(w.astype(np.float32),q[1]) for w,q in zip(W,r)]))
