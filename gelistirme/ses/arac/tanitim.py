"""Seçilen seslerden kısa bir dinleme kaydı yapar."""
import sys,json,subprocess; sys.path.insert(0,"./ses/arac")
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt
C="./ses/cikti/"; s=json.load(open(C+"secim.json")); L=sys.argv[2].split(","); par=[]
hp=butter(2,75,"hp",fs=48000,output="sos")
for k in L:
    w,sr=sf.read(C+f"ornek/{s[k]}.wav"); w=sosfiltfilt(hp,w); n=960; f=np.sqrt(np.mean(w[:len(w)//n*n].reshape(-1,n)**2,1)); a=np.nonzero(f>f.max()*.035)[0]; w=w[max(0,(a[0]-1)*n):(a[-1]+4)*n]
    r=np.sqrt(np.mean(f[f>f.max()*.12]**2)); w=w*10**(-18/20)/r; w=np.where(abs(w)>.7,np.sign(w)*(.7+.25*np.tanh((abs(w)-.7)/.25)),w); par+=[w,np.zeros(int(.7*sr))]
w=np.concatenate(par); sf.write(sys.argv[1]+".wav",w,48000); subprocess.run(["ffmpeg","-y","-v","error","-i",sys.argv[1]+".wav","-ac","1","-b:a","96k",sys.argv[1]+".mp3"],check=True); print(round(len(w)/48000),"sn")
