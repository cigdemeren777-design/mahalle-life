import sys,json,time; sys.path.insert(0,"./ses/arac")
from dinle2 import Kulak,denetle
G="./ses/genc/"; D=json.load(open(G+"soz.json")); p,q=int(sys.argv[1]),int(sys.argv[2]); L=sys.argv[3].split(",") if len(sys.argv)>3 else sorted(D)[p::q]
R=denetle([(a,G+f"soz/{a}.wav",D[a]["m"].replace("sıfır yedi","07").replace("Sıfır yedi","07")) for a in L],Kulak(2)); json.dump(R,open(G+f"ikinci_{p}.json","w"),ensure_ascii=False); print("bitti",len(R))
