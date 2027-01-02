import sys,json; sys.path.insert(0,"./ses/arac")
from dinle2 import Kulak,denetle
C="./ses/cikti/"; D=json.load(open(C+"hikaye4.json")); L=sys.argv[1].split(",")
k=Kulak(4); R=denetle([(a,C+f"hikaye4/{a}.wav",D[a]["m"].replace("Sıfır yedi","07").replace("sıfır yedi","07")) for a in L],k)
print(json.dumps(R,ensure_ascii=False,indent=0)); O=json.load(open(C+"hikaye4.ilk.json"))
for a in L: print(a,"önce",O[a]["puan"],"şimdi",D[a]["puan"],D[a]["y"])
