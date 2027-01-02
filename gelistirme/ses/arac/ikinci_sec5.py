import sys,json; sys.path.insert(0,"./ses/arac")
from dinle2 import Kulak,denetle
C="./ses/cikti/"; D=json.load(open(C+"zeka.json")); L=sys.argv[1].split(",")
k=Kulak(4); R=denetle([(a,C+f"zeka/{a}.wav",D[a]["m"]) for a in L],k); print(json.dumps(R,ensure_ascii=False,indent=0))
