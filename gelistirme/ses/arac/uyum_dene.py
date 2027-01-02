import sys; sys.path.insert(0,"./ses/arac")
from olcum import *
import glob
torch.set_num_threads(2); c=CTC(); D=["Eyvallah kardeşim.","Gel lan buraya!","Kaçın, deli bu!","Of… anam…","Bir daha gelme buralara!"]
for f in sorted(glob.glob(R+"dene/kisi/*_s10_*.wav"))+[R+"dene/kisi/%s_ref.wav"%k for k in("h1","k8")]:
    a=os.path.basename(f)[:-4]; w=oku(f); want=D[int(a[-1])] if a[-1].isdigit() else {"h1_ref":"Bak güzel kardeşim, burası bizim mahalle. Buraya gelen önce bir selam verir, sonra işine bakar.","k8_ref":"Merhaba, kolay gelsin. Ben de tam eve gidiyordum, hava bugün çok güzel değil mi?"}[a]
    u,y,h=c.uyum(w,want); print(a.ljust(10),f"kayıp {u:5.2f} harf {h:.2f}",want,"|",y)
print(c.yer(oku(R+"dene/kisi/h1_ref.wav"),"Bak güzel kardeşim, burası bizim mahalle. Buraya gelen önce bir selam verir, sonra işine bakar.")[0][:6])
