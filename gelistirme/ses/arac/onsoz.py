"""Seçilen her sesin önsözünü (örnek kaydın modeldeki hafızası, ~2 MB) dosyaya yazar; kayıt programı onları okur.
kullanım: onsoz.py [ses,ses...]   - bellek geri verilsin diye MALLOC_* ayarlarıyla çalıştırılır"""
import sys; sys.path.insert(0,"./ses/arac")
from hizli import *
import json,gc
def rss(): return round(int(open("/proc/self/statm").read().split()[1])*4096/1e9,2)
C=R+"cikti/"; os.makedirs(C+"onsoz",exist_ok=True); s=json.load(open(C+"secim.json")); ad=sys.argv[1].split(",") if len(sys.argv)>1 else list(s)
ad=[k for k in ad if not os.path.exists(C+f"onsoz/{s[k]}.pt")]; m=ac(); gc.collect(); print("model",rss(),"kalan",len(ad),flush=True)
for k in ad:
    t=time.time(); o=onsoz(m,m._encode_wav(C+f"ornek/{s[k]}.wav")); torch.save(o,C+f"onsoz/{s[k]}.t"); os.replace(C+f"onsoz/{s[k]}.t",C+f"onsoz/{s[k]}.pt"); gc.collect(); print(k,o["n"],"bellek",rss(),round(time.time()-t,1),flush=True)
print("BİTTİ")
