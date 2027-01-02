import sys,time; sys.path.insert(0,"./ses/arac")
from toplu import *
import soundfile as sf
t0=time.time(); Q8=len(sys.argv)>2; m=yukle(int8=Q8,neler=sys.argv[2].split(",") if Q8 else ()); print("yüklendi",round(time.time()-t0,1),flush=True)
V=[("A 22-year-old Turkish street-tough young man, rough husky voice, angry, shouting","Lan manyak mısın?!"),
("A cheeky 23-year-old Turkish woman, slightly husky, street-smart, teasing tone","Ne bakıyon hırt?"),
("A 70-year-old Turkish grandfather, thin, raspy, kind, slow voice","Hayırlı günler evladım."),
("A 45-year-old Turkish woman, loud, indignant, scolding","Terbiyesiz! Polisi arıyorum!"),
("A 30-year-old Turkish man, terrified, screaming, high pitched, panicking","İmdaaat!"),
("A Turkish police officer in his 40s, deep commanding voice, shouting orders","Polis! Olduğun yerde kal!"),
("A 50-year-old Turkish man with a thick moustache, deep hoarse smoker voice, friendly","Aleykümselam!"),
("A 28-year-old Turkish man, in pain, groaning, weak voice","Ahh… kaburgam…")]
S=int(sys.argv[1]) if len(sys.argv)>1 else 10
isler=[dict(text=f"({a}){b}",seed=11+i) for i,(a,b) in enumerate(V)]
top=[0]
def bitti(i,w,b):
    sf.write(R+f"dene/{sys.argv[3] if Q8 else chr(116)+str(S)}_{i}.wav",w,48000); top[0]+=len(w)/48000; print(i,V[i][1],"ses",round(len(w)/48000,2),b,flush=True)
t0=time.time(); uret(m,isler,B=8,steps=S,bitti=bitti,ayrinti=True); s=time.time()-t0
print("toplam ses",round(top[0],1),"süre",round(s,1),"oran",round(s/top[0],2))
