import sys; sys.path.insert(0,"./ses/arac")
from dinle2 import Kulak,denetle
G="./ses/genc/ornek/"
KM="Ne bakıyon öyle hırt gibi? Motoru sürmeyi biliyor musun sen, yoksa hava mı atıyon?"; BM="Paket bende kardeşim, merak etme. Beş dakikaya kapındayım, çayı koy sen."
for a,v in denetle([(a,G+a+".wav",KM if a[0]=="k" else BM) for a in sys.argv[1:]],Kulak(4)).items(): print(a,v[0],v[2])
