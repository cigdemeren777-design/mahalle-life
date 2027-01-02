import sys,json,time; sys.path.insert(0,"./ses/arac")
from dinle2 import Kulak,oku,denetle
C="./ses/cikti/"; D=json.load(open(C+"mahalle.json")); p=int(sys.argv[1]); q=int(sys.argv[2])
L=sorted(D)[p::q]; t=time.time(); k=Kulak(2); R=denetle([(a,C+f"mahalle/{a}.wav",D[a]["m"].replace("sıfır yedi","07")) for a in L],k)
json.dump(R,open(C+f"ikincimahalle_{p}.json","w"),ensure_ascii=False); print("bitti",len(R),round(time.time()-t),"sn"); 
