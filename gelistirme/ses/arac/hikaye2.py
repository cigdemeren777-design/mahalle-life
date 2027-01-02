"""Örnek sesleri ve bütün sözleri üretir. Durum json'da tutulur; durdurulup yeniden başlatılabilir.
hikâye sözleri; uretim.py'den türedi. eski kullanım: uretim.py ornek [tohum,tohum...] [ses,ses...]   |   uretim.py soz [ses,ses...]"""
import sys,json,re,time; sys.path.insert(0,"./ses/arac")
from hizli import *
from olcum import CTC,Kimlik,harf,uzak,norm,perde,resample_poly
from plan import SES,SOZ,TON
import soundfile as sf
C=R+"cikti/"; os.makedirs(C+"ornek",exist_ok=True); os.makedirs(C+"soz",exist_ok=True)
def oku_json(p,d): return json.load(open(p)) if os.path.exists(p) else d
def yaz_json(p,d): open(p+".t","w").write(json.dumps(d,ensure_ascii=False,indent=0)); os.replace(p+".t",p)
def ince(w): return resample_poly(w,1,3).astype("float32")
def sozler():
    """talk.js'teki sözler + oyuncunun hızlı sözleri + esnaf (sozler.json: node ile çıkarılır)"""
    return json.load(open(R+"arac/sozler.json"))
# Sansürlü yerler: söyletilen metin ve üstüne bip gelecek harfler sozler.json'da değil, burada.
SOYLE={("korku",0):"İmdaat!",("korku",3):"Anneee!",("kizgin",2):"Siktir lan!",("kizgin",8):"Amaan ya, burnum!",("kizgin",9):"Ulan serseri!",("kizgin",13):"Senin var ya, serseri!",("kizgin",17):"Sikerim böyle işi, gel!",
("yerde",6):"Siktir, çok fena.",("kacti",4):"Siktir git, uğraştırma!",("ezildi",4):"Yavaş lan, serseri!"}
# Tek sözcük tek başına bulanık çıkabiliyor: arkasına bir cümle eklenip söyletilir, sonra ek kesilir.
TASI={"selam":"Nasılsın, iyi misin?","tayfaSelam":"Gel otur şöyle yanıma.","WORDS":"Hadi gel, seni bekliyorum.","ESNAF":"Buyur, nasıl yardımcı olayım?","carpma":"Önüne bak biraz!","kizgin":"Defol git buradan!","bagiran":"Defol git buradan!",
"korku":"Yardım edin bana!","yerde":"Çok canım yanıyor benim.","izleyen":"Gelin bakın buraya!","tayfa":"Çabuk gelin buraya!","kacti":"Defol git buradan!","yendi":"Bir daha görmeyeyim seni.","ezildi":"Önüne bak biraz!","kilpayi":"Önüne bak biraz!",
"sofor":"Bekletme bizi burada!","zabita":"Herkes geri çekilsin!","polis":"Herkes geri çekilsin!","polisGitti":"Görev tamamlandı arkadaşlar.","bicakKorku":"Yardım edin bana!","bicakTayfa":"Çabuk olun hadi!","bicakPolis":"Herkes geri çekilsin!",
"kubra":"Hadi bakalım, göster kendini.","kubraSelam":"Hadi görüşürüz sonra.","kubraKizgin":"Defol git buradan!","kubraBicak":"Hadi bakalım, göster kendini.","kubraYol":"Hadi bakalım, göster kendini.","taksici":"Kusura bakma kardeşim."}
def ekikes(c,w,soz,ek):
    """Eklenen cümleyi keser: son harfin bittiği yerle ekin başladığı yer arasındaki en sessiz andan."""
    x=ince(w); ks,_=c.yer(x,soz+" "+ek); n=len(norm(soz).split()); a=max(0,ks[n-1][2]-.04); b=max(a+.03,ks[n][1]+.01); k=int(.01*48000)
    e=np.array([np.sqrt(np.mean(w[q:q+k]**2)+1e-12) for q in range(int(a*48000),max(int(a*48000)+1,int(b*48000)),k)]); q=int(a*48000)+int(e.argmin())*k+k//2
    y=w[:q].copy(); f=min(len(y),int(.03*48000)); y[-f:]*=np.linspace(1,0,f); return y
# İlk sözcük bazen yutuluyor: önüne kısa bir seslenme konur, sonra o kesilir.
ONCE=dict(selam="Merhaba.",tayfaSelam="Merhaba.",WORDS="Merhaba.",ESNAF="Merhaba.",korku="Aman!",bicakKorku="Aman!",yerde="Of!",polis="Dikkat!",bicakPolis="Dikkat!",zabita="Dikkat!",
polisGitti="Bak şimdi.",izleyen="Bakın!",tayfa="Bakın!",bicakTayfa="Bakın!",kubra="Bak şimdi.",kubraSelam="Bak şimdi.",kubraBicak="Bak şimdi.",kubraYol="Bak şimdi.",taksici="Bak şimdi.")
def onkes(c,w,on,soz):
    """Öne konan seslenmeyi keser."""
    x=ince(w); ks,_=c.yer(x,on+" "+soz); n=len(norm(on).split()); a=max(0,ks[n-1][2]-.02); b=max(a+.03,ks[n][1]+.01); k=int(.01*48000)
    e=np.array([np.sqrt(np.mean(w[q:q+k]**2)+1e-12) for q in range(int(a*48000),max(int(a*48000)+1,int(b*48000)),k)])
    son=len(e)-1-int(e[::-1].argmin()); esik=max(e.min()*2.5,1e-3); q0=son   # sessizliğin söze en yakın ucu
    while q0+1<len(e) and e[q0+1]<esik: q0+=1
    q=max(0,int(a*48000)+q0*k-int(.03*48000)); y=w[q:].copy(); f=min(len(y),int(.012*48000)); y[:f]*=np.linspace(0,1,f); return y
def metin(g,i,S): return SOYLE.get((g,i)) or S[g][i].replace("’","'").replace("?!","?").replace("…",", ").replace(", ,",",").strip().rstrip(",") + ("" if S[g][i][-1]!="…" else "...")
# Konuşurken doğal olan kısalmalar yanlış sayılmaz: "görmeyeyim" -> "görmiyim", "burada" -> "burda", "vurdun lan" -> "vurdunnan"
DOGAL=((r"görm\w{0,2}y\w{0,3}m\b","görmiyim"),(r"yarma?ı?y?a?yım","yarmıyım"),("burada","burda"),(r"\b(bir daha|bidaha|bidaa?|bi daha)\b","bidaha"),(r"(vurdu|çarptı)[nm] ?[dlnm]a[nm]?\b",r"\1nlan"),(r"öldürüce(k|ğ)","öldürece\\1"))
def dogal(t):
    for x,y in DOGAL: t=re.sub(x,y,t)
    return t
def harf2(a,b):
    """Harf hatası; yumuşak g söylenmez ("lavuğu" -> "lavuu"), yutulan ahlar sayılmaz."""
    q=lambda t:re.sub(r"(.)\1+",r"\1",re.sub(r"\b(a+h*|o+f+|a+|o+y+)\b"," ",dogal(norm(t))).replace("ğ","").replace(" ","")); x,y=q(a),q(b); return min(harf(a,b),uzak(x,y)/max(1,len(x)))
def puan(u,h,sure,n,kesik,benzer):
    bek=.45+.068*n
    if h<=.085 and u<1.8: u=min(u,.35)   # harfleri doğru: "lan manyak" -> "lamman yak" gibi ulamalar kusur değil
    return u+1.5*h+(1.5 if kesik else 0)+max(0,sure/bek-1.7)*1.2+max(0,.55-sure/bek)*3+max(0,.30-benzer)*2.5
ESIK=float(os.environ.get("ESIK",".6")); SEC=set(os.environ["SEC"].split(",")) if os.environ.get("SEC") else None   # yalnız bu sözler

# --- hikâye ---
import subprocess
_s=json.loads(subprocess.run(["node","-e",'import("./src/script.js").then(s=>console.log(JSON.stringify(Object.fromEntries(Object.entries(s.STORY_TALK).map(([k,v])=>[k,v[1]])))))'],capture_output=True,text=True,check=True).stdout)
def sozler(): return _s
SOZ={v:{g:list(range(len(_s[g])))} for v,g in (("kb","h2k"),("bn","h2b"),("h5","h2d"),("h2","h2v"),("h0","h2t"))}
SOYLE={("h2k",38):"Dur. En altta biri daha var. Sadece bir harf, be.",("h2k",40):"Bu mahallede be ile başlayan kırk kişi sayarım sana.",("h2b",28):"Kim bu be?"}
GENEL={"h2k":"tough street-smart, natural film dialogue","h2b":"calm, natural film dialogue","h2d":"gruff, heavy, proud blacksmith, natural film dialogue","h2v":"fast, playful, cocky show-off, natural film dialogue","h2t":"lazy, sly, natural film dialogue"}
STIL={"h2k":{0:"teasing, impatient",1:"serious, warning",2:"serious, lowered voice",3:"cool, confident",4:"serious, accusing",5:"angry, demanding, loud",6:"teasing",7:"shouting, excited, before a fight",8:"shouting a warning, alarmed",9:"laughing, excited",10:"scolding, loud",11:"encouraging, tough",12:"impressed, smiling",13:"commanding, out of breath",14:"tense, demanding",15:"calm, certain",16:"determined",17:"cold, serious",18:"warm advice, serious",19:"overjoyed, loud, proud",20:"comforting, calm",21:"tense, demanding",22:"shocked, quiet",23:"sad, touched, quiet",24:"determined, serious",25:"whispering",26:"whispering",27:"whispering, smiling",28:"whispering, teasing",29:"whispering, mocking",30:"whispering, warning",31:"cheerful, calling out loudly",32:"shouting, alarmed",33:"shouting, urgent",34:"relieved, calling out",35:"teasing, smiling",36:"reading a list, then surprised laugh",37:"moved, quiet",38:"suddenly serious, slow",39:"shocked, bitter",40:"mocking, bitter",41:"determined, warm",42:"bitter, firm",43:"sad, serious",44:"hopeful, serious",45:"warm, proud, smiling",46:"teasing, smiling",47:"calling out, advising",48:"alarmed, hushed shouting",49:"teasing, smiling"},
"h2b":{1:"smiling, confident",2:"cocky",3:"confident",4:"shouting a challenge",9:"cheerful, cocky",10:"threatening",12:"cocky, daring",13:"smiling, proud",14:"shouting, laughing",16:"gentle, worried",19:"whispering",20:"whispering, confident",21:"whispering",24:"dismissive",25:"whispering, relieved",26:"lowered voice",27:"shocked, quiet",28:"puzzled",29:"sincere, warm"},
"h2d":{0:"shouting a warning",1:"surprised, warm",2:"mocking",3:"threatening",4:"furious, shouting",5:"heavy, proud",6:"roaring an order",7:"straining, impressed",8:"laughing",9:"laughing, admiring",10:"out of breath, surrendering",11:"sincere, emotional",13:"angry, bitter",14:"calm, proud",16:"warning, half smiling"},
"h2v":{0:"mocking, cheerful",2:"mocking",3:"delighted",4:"sarcastic",7:"mocking, laughing",8:"impressed, delighted",10:"shouting, laughing",11:"shocked, shouting",12:"giving up, sincere",13:"defensive",14:"lowered voice, telling a secret",15:"lowered voice, telling a secret",17:"offended, sad",19:"mocking, laughing"},
"h2t":{2:"pleased",4:"shouting, suspicious",5:"suspicious, muttering",6:"shouting in panic",7:"shouting in panic"}}
class _T(dict):
    def __missing__(self,g): return GENEL[g]
TON=_T(); stil=lambda g,i:STIL.get(g,{}).get(i,GENEL[g])
TASI.update(h2k="Hadi bakalım, göster kendini.",h2b="Hadi gel, seni bekliyorum.",h2d="Gel otur şöyle yanıma.",h2v="Gel otur şöyle yanıma.",h2t="Gel otur şöyle yanıma.")
ONCE.update(h2k="Bak şimdi.",h2b="Bak şimdi.",h2d="Bak şimdi.",h2v="Bak şimdi.",h2t="Bak şimdi.")
os.makedirs(C+"hikaye2",exist_ok=True)
def main():
    kip=sys.argv[1]; m=ac(); c=CTC(); kim=Kimlik(); torch.set_num_threads(4); S=sozler(); print("açıldı",flush=True); t0=time.time()
    if kip=="ornek":
        toh=[int(x) for x in sys.argv[2].split(",")]; ad=sys.argv[3].split(",") if len(sys.argv)>3 else list(SES); D=oku_json(C+"ornek.json",{})
        isler=[dict(text=f"({SES[k][0]}){SES[k][1]}",want=SES[k][1],k=k,seed=q*101+7,ad=f"{k}_{q}") for q in toh for k in ad if f"{k}_{q}" not in D]
        def bitti(i,w,b):
            j=isler[i]; sf.write(C+f"ornek/{j['ad']}.wav",w,48000); x=ince(w); u,y,h=c.uyum(x,j["want"]); f,p=perde(x)
            D[j["ad"]]=dict(u=round(u,2),h=round(h,2),hz=round(f),hnr=round(p,1),sure=round(len(w)/48000,2),kesik=b["kesildi"],e=[round(float(v),4) for v in kim(x)],y=y); yaz_json(C+"ornek.json",D)
            print(len(D),j["ad"],{q:v for q,v in D[j["ad"]].items() if q not in("e","y")},round(time.time()-t0),flush=True)
        uret(m,isler,B=12,steps=10,cfg=2.0,bitti=bitti,oran=5.0)
    else:
        sec=json.load(open(C+"secim.json")); ad=sys.argv[2].split(",") if len(sys.argv)>2 else list(SOZ); D=oku_json(C+"hikaye2.json",{}); O=oku_json(C+"ornek.json",{})
        cins=None
        if os.environ.get("CINS"):
            from cins import Cins; cins=Cins()   # erkek kadın, kadın erkek gibi duyulmasın
        on={k:torch.load(C+f"onsoz/{sec[k]}.pt",weights_only=False) for k in ad}; ref={k:np.array(O[sec[k]]["e"]) for k in ad}
        # sesler karışık sırada: yarıda kalsa da herkesin sözü olur
        isler=[]; L={k:[(g,i) for g,l in SOZ[k].items() for i in l] for k in ad}
        for q in range(max(map(len,L.values()))):
            for k in ad:
                if q<len(L[k]):
                    g,i=L[k][q]; a=f"{k}_{g}_{i}"
                    if SEC and a not in SEC or a in D and D[a]["puan"]<ESIK: continue
                    isler.append(dict(k=k,g=g,i=i,ad=a,want=metin(g,i,S),den=D.get(a,{}).get("den",0)))
        def kur(j):
            d=j["den"]; stil_=stil(j["g"],j["i"]); kisa=len(norm(j["want"]).replace(" ",""))<=13; unlu=j["want"][0] in "aeıioöuüAEIİOÖUÜ"; tur=((4,0,2,5) if unlu else (4,5,3,2) if kisa else (4,3,0,1))[d%4]; j["tur"]=tur   # 0 tarifli, 1 sade, 2 sonu ekli, 3 başı ekli, 4 başı ekli+tarifli, 5 iki yanı ekli
            j["ek"]=TASI[j["g"]] if tur in(2,5) else ""; j["on_ek"]=ONCE.get(j["g"],"Hey, baksana!")+(" ..." if unlu else "") if tur in(3,4,5) else ""
            j["text"]=(f"({stil_})" if tur in(0,4,5) else "")+(j["on_ek"]+" " if j["on_ek"] else "")+j["want"]+(" "+j["ek"] if j["ek"] else ""); j["seed"]=1000*d+sum(map(ord,j["ad"]))*7%997; j["on"]=on[j["k"]]
            return j
        isler=[kur(j) for j in isler]; ilk=len(isler); biten=[0,0.,0]; olc=[0.]
        uz=0
        for j in isler:
            n=len(m.text_tokenizer(f"({stil(j['g'],j['i'])})"+"Hey, sana diyorum! "+j["want"]+" "+TASI[j["g"]])); uz=max(uz,j["on"]["n"]+n+1+int(n*4+10))
        print("iş",ilk,"en uzun",uz,flush=True)
        def bitti(i,w,b):
            j=isler[i]; tt=time.time()
            if j["ek"] or j["on_ek"]:
                try:
                    if j["ek"]: w=ekikes(c,w,(j["on_ek"]+" "+j["want"]).strip(),j["ek"])
                    if j["on_ek"]: w=onkes(c,w,j["on_ek"],j["want"])
                except Exception as h: print("kesilemedi",j["ad"],repr(h)[:80],flush=True)
            x=ince(w); u,y,h=c.uyum(x,j["want"]); h=harf2(j["want"],y); e=kim(x) if len(x)>6400 else ref[j["k"]]*0; ben=float(e@ref[j["k"]]); p=puan(u,h,len(w)/48000,len(j["want"]),b["kesildi"],ben)
            if cins: er=j["k"][0] in "ehzptd" or j["k"] in("bn","s0","s3","s4","s5","s6","s8"); kd=cins(x); p+=1.2*((kd>.5)==er); y+=f" [kadın {kd:.2f}]"
            olc[0]+=time.time()-tt; esk=D.get(j["ad"]); j["den"]+=1; biten[0]+=1; biten[1]+=len(w)/48000
            if not esk or p<esk["puan"]:
                sf.write(C+f"hikaye2/{j['ad']}.wav",w,48000); D[j["ad"]]=dict(puan=round(p,2),u=round(u,2),h=round(h,2),ben=round(ben,2),sure=round(len(w)/48000,2),y=y,den=j["den"],m=j["want"])
            else: esk["den"]=j["den"]
            if D[j["ad"]]["puan"]>=ESIK and j["den"]<int(os.environ.get("DEN","4")): isler.append(kur({q:v for q,v in j.items()})); biten[2]+=1
            yaz_json(C+"hikaye2.json",D); print(j["ad"],"tür",j["tur"],"den",j["den"],round(p,2),round(u,2),round(h,2),round(ben,2),round(len(w)/48000,2),"|",j["want"],"|",y,file=open(C+"hikaye2.txt","a"))
            if biten[0]%20==0: iyi=sum(v["puan"]<.6 for v in D.values()); print(f"{biten[0]}/{len(isler)} iyi {iyi}/{len(D)} ses {biten[1]:.0f} süre {time.time()-t0:.0f} | {' '.join(f'{q}:{v:.0f}' for q,v in uret.T.items())} denetim:{olc[0]:.0f} | bellek {int(open('/proc/self/statm').read().split()[1])*4096/1e9:.1f}",flush=True)
        uret(m,isler,B=int(os.environ.get("BB","20")),steps=7,cfg=2.2,bitti=bitti,oran=4.0,ayrinti=True,M=uz+4); yaz_json(C+"hikaye2.json",D)
    print("BİTTİ",round(time.time()-t0),flush=True)
main()
