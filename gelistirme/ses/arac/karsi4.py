"""Yeniden okunan sözlerin eski ve yeni hâlini ikinci dinleyiciye dinletir."""
import sys,json,filecmp; sys.path.insert(0,"./ses/arac")
from dinle2 import Kulak,denetle
C="./ses/cikti/"; D=json.load(open(C+"hikaye4.json")); L=[a for a in D if not filecmp.cmp(C+f"hikaye4/{a}.wav",C+f"hikaye4_ilk/{a}.wav",False)]
k=Kulak(4); f=lambda a:D[a]["m"].replace("Sıfır yedi","07").replace("sıfır yedi","07")
Y=denetle([(a,C+f"hikaye4/{a}.wav",f(a)) for a in L],k); E=denetle([(a,C+f"hikaye4_ilk/{a}.wav",f(a)) for a in L],k)
for a in L: print(a,"| yeni",Y[a],"| eski",E[a][0],E[a][2],"| ilk dinleyici",D[a]["puan"],D[a]["y"])
