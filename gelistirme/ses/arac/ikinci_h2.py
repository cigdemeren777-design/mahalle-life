import sys,json,time; sys.path.insert(0,"./ses/arac")
from dinle2 import Kulak,oku,denetle
C="./ses/cikti/"; D=json.load(open(C+"hikaye2.json")); p=int(sys.argv[1]); q=int(sys.argv[2])
L=sorted(D)[p::q]; t=time.time(); k=Kulak(2); R=denetle([(a,C+f"hikaye2/{a}.wav",D[a]["m"].replace("sıfır yedi","07")) for a in L],k)
json.dump(R,open(C+f"ikincih2_{p}.json","w"),ensure_ascii=False); print("bitti",len(R),round(time.time()-t),"sn"); 
