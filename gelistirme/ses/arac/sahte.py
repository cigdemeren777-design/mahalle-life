# Oyunun ses yolunu denemek için: her söz için uzunluğu metne uyan uydurma kayıt
import os,sys,json,numpy as np,soundfile as sf; sys.path.insert(0,"./ses/arac")
from plan import SOZ; from paket import BIP
S=json.load(open("./ses/arac/sozler.json")); n=0
for v,gs in SOZ.items():
    for g,l in gs.items():
        for i in l:
            if (g,i) in BIP or os.path.exists(f"./ses/dene/sahte2/{v}_{g}_{i}.wav"): continue
            t=np.arange(int(48000*(.45+.066*len(S[g][i]))))/48000; f=130+(hash((v,g,i))%200); sf.write(f"./ses/dene/sahte2/{v}_{g}_{i}.wav",.4*np.sin(2*np.pi*f*t)*(.6+.4*np.sin(2*np.pi*4*t)),48000,subtype="PCM_16"); n+=1
print(n)
