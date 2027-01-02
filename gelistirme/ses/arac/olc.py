# her kaydın ses kalınlığı (Hz), hızı, süresi
import sys,glob,os,numpy as np,parselmouth as pm
from collections import defaultdict
g=defaultdict(list)
for f in sorted(glob.glob(sys.argv[1]+"/*.wav")):
    s=pm.Sound(f); p=s.to_pitch(None,60,520).selected_array["frequency"]; p=p[p>0]
    fm=s.to_formant_burg(None,5,5500)
    k=os.path.basename(f)[:-4].rsplit("_",1)[0]
    if len(p): g[k].append((np.median(p),np.percentile(p,90)-np.percentile(p,10),s.duration,20*np.log10(np.sqrt(np.mean(s.values**2))+1e-9)))
for k,v in g.items():
    a=np.array(v); print(k,"ses",round(np.median(a[:,0])),"Hz  oynama",round(np.median(a[:,1])),"süre",round(a[:,2].mean(),2),"sn  yükseklik",round(a[:,3].mean(),1),"dB  n",len(a))
