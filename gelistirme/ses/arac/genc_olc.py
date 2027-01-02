"""Sesin inceliği (perde), ağız-boğaz boyu tahmini (kısaysa daha genç duyulur), parlaklık, temizlik, kadın olasılığı: genc_olc.py dosya…"""
import sys; sys.path.insert(0,"./ses/arac")
from cins import *
from olcum import perde
from scipy.linalg import solve_toeplitz
from scipy.signal import resample_poly
def boy(w):
    x=resample_poly(w,11,16); sr=11000; x=np.append(x[0],x[1:]-.97*x[:-1]); n=int(.03*sr); F=[]; e0=np.abs(x).max()
    for a in range(0,len(x)-n,n//2):
        f=x[a:a+n]
        if np.abs(f).max()<.15*e0: continue
        f=f*np.hamming(n); r=np.correlate(f,f,"full")[n-1:n+12]; r[0]*=1.0001; q=solve_toeplitz(r[:12],r[1:13]); z=np.roots(np.r_[1,-q]); z=z[z.imag>0.01]; h=np.angle(z)*sr/2/np.pi; bw=-np.log(np.abs(z))*sr/np.pi; h=np.sort(h[(bw<450)&(h>200)&(h<5200)])
        if len(h)>=4: F.append(h[:4])
    F=np.array(F); return 35000/4*np.mean([(2*i+1)/2/np.median(F[:,i])*2 for i in range(4)])/1 if len(F)>5 else 0
def parlak(w):
    s=np.abs(np.fft.rfft(w*np.hanning(len(w))))**2; f=np.fft.rfftfreq(len(w),1/16000); return 10*np.log10(s[(f>2000)&(f<7500)].sum()/s[(f>100)&(f<1000)].sum())
if __name__=="__main__":
    c=Cins()
    for f in sys.argv[1:]:
        w=oku(f); h,p=perde(w); print(f"{os.path.basename(f)[:-4]:8} perde {h:4.0f}  boy {boy(w):5.1f}  parlak {parlak(w):6.1f}  temiz {p:4.1f}  kadın {c(w):.2f}",flush=True)
