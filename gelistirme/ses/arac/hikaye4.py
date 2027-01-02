"""Örnek sesleri ve bütün sözleri üretir. Durum json'da tutulur; durdurulup yeniden başlatılabilir.
4. parçanın sözleri; hikaye3.py'den türedi. eski kullanım: uretim.py ornek [tohum,tohum...] [ses,ses...]   |   uretim.py soz [ses,ses...]"""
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
_s=json.loads(subprocess.run(["node","-e",'import("./src/script.js").then(s=>console.log(JSON.stringify(Object.fromEntries(Object.entries(s.STORY_TALK_4).map(([k,v])=>[k,v[1]])))))'],capture_output=True,text=True,check=True).stdout)
def sozler(): return _s
SOZ={v:{g:list(range(len(_s[g]))) for g in l} for v,l in (("kb",["h4k"]),("bn",["h4b"]),("s3",["h4z"]),("sr",["h4s","h4r"]),("nr",["h4n"]),("h5",["h4d"]),("h2",["h4v"]),("h1",["h4p"]),("h0",["h4t"]))}
SOYLE={("h4k",20):"Yirmi bini, iki yıla böl Barış. Abimin bir günü, kaç lira etmiş?"}
GENEL={"h4k":"tough street-smart, natural film dialogue","h4b":"calm, natural film dialogue","h4z":"tense, angry, natural film dialogue","h4s":"warm, sincere, tired, natural film dialogue","h4r":"calm, wise, sincere, natural film dialogue","h4n":"witty old man, natural film dialogue","h4d":"deep, firm, natural film dialogue","h4v":"cocky, natural film dialogue","h4p":"cheerful, natural film dialogue","h4t":"generous, joking, natural film dialogue"}
STIL={"h4k":{0:"low voice, impatient",1:"low voice, planning, firm",2:"low voice, determined",3:"dry humor, teasing",4:"serious, warning",5:"teasing, smiling",6:"proud, quiet",7:"low voice, serious",8:"whispering, tense, urgent",9:"whispering, tense",10:"triumphant, ironic, loud",11:"bitter, restrained anger",12:"whispering, urgent",13:"alarmed, annoyed",14:"shouting, urgent",15:"pleading, encouraging, loud",16:"shouting with joy, moved",17:"shouting, encouraging",18:"shouting, urgent",19:"shouting, confident",20:"cold, bitter, slow",21:"cold, restrained",22:"proud, calm",23:"scolding, soft",24:"relieved, sincere",25:"shouting, stubborn",26:"loud, surprised, pleased",27:"cheerful, commanding",28:"cheerful, warm",29:"laughing, loud, commanding",30:"laughing, teasing, loud",31:"impressed, amused",32:"low voice, warm, shy",33:"sincere, proud",34:"sincere, soft",35:"smiling, shy, soft",36:"sincere, warm, moved",37:"shy, tender, soft",38:"serious, warm",39:"teasing",40:"playful threat",41:"happy, warm",42:"shouting with joy",43:"warm, content",44:"shy, commanding, smiling",45:"playful, competitive",46:"cheerful, energetic",47:"cold, sarcastic",48:"cold",49:"cold, proud",50:"shouting, taunting",51:"taunting, bitter",52:"cold, triumphant",53:"serious, softening",54:"cold, hurt",55:"cold, suspicious",56:"cold, dry",57:"hurt, dry",58:"cold, quiet, tired",59:"quiet, less angry",60:"quiet, firm",61:"dry, ironic",62:"sarcastic",63:"surprised, quiet",64:"moved, quiet",65:"soft, stern, moved",66:"warm, playful warning"},
"h4b":{0:"joking, nervous",1:"worried",2:"sincere",3:"surprised, amused",4:"curious",5:"cold, accusing",6:"ironic, accusing",7:"firm, triumphant",8:"firm",9:"stern, loud",10:"cold, firm",11:"calm, respectful",12:"firm, angry",13:"cold",14:"modest, smiling",15:"warm, happy",16:"warm, moved",17:"shy, embarrassed",18:"excited, loud, happy",19:"stunned, moved",20:"moved, quiet",21:"sincere, moved",22:"sincere, promising",23:"quiet, curious",24:"alarmed, loud",25:"hesitant, ashamed",26:"shouting, urgent warning",27:"evasive, quiet",28:"firm, cold",29:"defensive",30:"hesitant",31:"ashamed, quiet",32:"ashamed, sincere",33:"sincere, relieved",34:"ashamed",35:"worried, sincere",36:"curious",37:"determined",38:"ashamed, sincere, quiet",39:"ashamed",40:"hesitant, hopeful",41:"proud, sincere"},
"h4z":{0:"startled, nervous, lying",1:"panicked, shouting",2:"angry, defensive, loud",3:"angry, bitter, loud",4:"shouting, defiant",5:"shouting, mocking, desperate",6:"shouting, desperate, breaking down",7:"alarmed, suspicious",8:"threatening",9:"shouting, furious",10:"smug, friendly",11:"sly, quiet, evil",12:"sly, satisfied",13:"desperate, pleading"},
"h4s":{0:"welcoming, warm",1:"moved, happy",2:"proud, moved",3:"dry humor, smiling",4:"kind, wise",5:"kind, calm"},
"h4r":{0:"dry humor, calm",1:"serious, hurt",2:"calm, firm",3:"wise, kind",4:"amused, advising",5:"advising, warm",6:"cheerful, welcoming"},
"h4n":{0:"playful, ironic",1:"excited, loud, playful",2:"playful, innocent"},
"h4d":{0:"stern, deep, threatening",1:"firm, proud",2:"warm, firm",3:"friendly, gruff",4:"proud, gruff",5:"warm, gruff",6:"serious warning"},
"h4v":{0:"angry, determined",1:"cocky, joking"},"h4p":{0:"cheerful, sweet"},"h4t":{0:"generous, joking, loud"}}
class _T(dict):
    def __missing__(self,g): return GENEL[g]
TON=_T(); stil=lambda g,i:STIL.get(g,{}).get(i,GENEL[g])
_b="Gel otur şöyle yanıma."
TASI.update({g:_b for g in _s},h4k="Hadi bakalım, göster kendini.",h4b="Hadi gel, seni bekliyorum.",h4z="Defol git buradan!")
ONCE.update({g:"Bak şimdi." for g in _s})
os.makedirs(C+"hikaye4",exist_ok=True)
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
        sec=json.load(open(C+"secim.json")); ad=sys.argv[2].split(",") if len(sys.argv)>2 else list(SOZ); D=oku_json(C+"hikaye4.json",{}); O=oku_json(C+"ornek.json",{})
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
            if cins: er=j["k"][0] in "ehzptd" or j["k"] in("bn","sr","nr","s0","s3","s4","s5","s6","s8","h0","h1","h2","h5"); kd=cins(x); p+=1.2*((kd>.5)==er); y+=f" [kadın {kd:.2f}]"
            olc[0]+=time.time()-tt; esk=D.get(j["ad"]); j["den"]+=1; biten[0]+=1; biten[1]+=len(w)/48000
            if not esk or p<esk["puan"]:
                sf.write(C+f"hikaye4/{j['ad']}.wav",w,48000); D[j["ad"]]=dict(puan=round(p,2),u=round(u,2),h=round(h,2),ben=round(ben,2),sure=round(len(w)/48000,2),y=y,den=j["den"],m=j["want"])
            else: esk["den"]=j["den"]
            if D[j["ad"]]["puan"]>=ESIK and j["den"]<int(os.environ.get("DEN","4")): isler.append(kur({q:v for q,v in j.items()})); biten[2]+=1
            yaz_json(C+"hikaye4.json",D); print(j["ad"],"tür",j["tur"],"den",j["den"],round(p,2),round(u,2),round(h,2),round(ben,2),round(len(w)/48000,2),"|",j["want"],"|",y,file=open(C+"hikaye4.txt","a"))
            if biten[0]%20==0: iyi=sum(v["puan"]<.6 for v in D.values()); print(f"{biten[0]}/{len(isler)} iyi {iyi}/{len(D)} ses {biten[1]:.0f} süre {time.time()-t0:.0f} | {' '.join(f'{q}:{v:.0f}' for q,v in uret.T.items())} denetim:{olc[0]:.0f} | bellek {int(open('/proc/self/statm').read().split()[1])*4096/1e9:.1f}",flush=True)
        uret(m,isler,B=int(os.environ.get("BB","20")),steps=7,cfg=2.2,bitti=bitti,oran=4.0,ayrinti=True,M=uz+4); yaz_json(C+"hikaye4.json",D)
    print("BİTTİ",round(time.time()-t0),flush=True)
main()
