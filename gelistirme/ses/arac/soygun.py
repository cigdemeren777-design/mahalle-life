"""Örnek sesleri ve bütün sözleri üretir. Durum json'da tutulur; durdurulup yeniden başlatılabilir.
3. parçanın sözleri; hikaye2.py'den türedi. eski kullanım: uretim.py ornek [tohum,tohum...] [ses,ses...]   |   uretim.py soz [ses,ses...]"""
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

# --- v0.31: soygun sözleri ---
import subprocess
GR="soygun soygunMarket soygunBanka evSahibi kostebek maskeKorku soygunPolis".split()
_s=json.loads(subprocess.run(["node","-e",'import("./src/talk.js").then(s=>console.log(JSON.stringify(Object.fromEntries('+json.dumps(GR)+'.map(k=>[k,s.TALK[k][1]])))))'],capture_output=True,text=True,check=True).stdout)
def sozler(): return _s
E=["e%d"%q for q in range(6)]; K=["k%d"%q for q in range(10)]
SOZ={v:{} for v in E+K+["bn","kb","s1","z0","p0","p1"]}
_r=lambda g:list(range(len(_s[g])))
for v in E+["bn","kb"]: SOZ[v]["soygun"]=_r("soygun")
SOZ["s1"]["soygunMarket"]=_r("soygunMarket")
SOZ["e1"]["soygunBanka"]=[0,1,2]; SOZ["k3"]["soygunBanka"]=[3,4,5]; SOZ["k9"]["soygunBanka"]=[6]; SOZ["e4"]["soygunBanka"]=[7]
for v in ("e5","k0","e3"): SOZ[v]["evSahibi"]=_r("evSahibi")
SOZ["z0"]["kostebek"]=_r("kostebek")
for n,v in enumerate(E+K): SOZ[v]["maskeKorku"]=sorted({n%4,(n+2)%4 if n%3 else (n+1)%4})
for v in ("p0","p1"): SOZ[v]["soygunPolis"]=_r("soygunPolis")
SOYLE={("evSahibi",0):"Hımm... Kim o?",("evSahibi",1):"Rüzgârdır, rüzgâr..."}
TON.update(soygun="threatening, shouting orders",soygunMarket="frightened, pleading",soygunBanka="frightened, trembling voice",evSahibi="angry and alarmed, shouting",kostebek="low secretive voice, sly, quiet",maskeKorku="panicked, shouting",soygunPolis="commanding, shouting orders through a megaphone")
TON1={("soygunMarket",0):"suspicious, uneasy",("soygunMarket",3):"defiant, shouting",("soygunMarket",4):"shocked, telling a neighbor, gossiping",("soygunMarket",5):"angry, complaining",
("soygunBanka",0):"polite, official greeting",("soygunBanka",1):"stern, warning",("soygunBanka",2):"calming, tense, low",("soygunBanka",3):"polite, friendly bank clerk",("soygunBanka",5):"shouting, alarmed",("soygunBanka",6):"horrified, screaming",
("evSahibi",0):"sleepy, mumbling, half asleep",("evSahibi",1):"sleepy, mumbling, half asleep",("evSahibi",2):"startled, shouting into the dark",("evSahibi",4):"furious, shouting",
("kostebek",1):"dismissive, bored",("kostebek",3):"satisfied, counting money",("kostebek",4):"friendly, giving in",("kostebek",5):"annoyed, cold",("kostebek",6):"warning, whispering",("maskeKorku",1):"suspicious, uneasy",("maskeKorku",3):"worried, asking"}
stil=lambda g,i:TON1.get((g,i),TON[g])
TASI.update(soygun="Hadi, çabuk olun!",soygunMarket="Yardım edin bana!",soygunBanka="Lütfen kimseye bir şey yapma.",evSahibi="Defol git buradan!",kostebek="Hadi görüşürüz sonra.",maskeKorku="Yardım edin bana!",soygunPolis="Herkes geri çekilsin!")
ONCE.update(soygun="Dinleyin!",soygunMarket="Aman!",soygunBanka="Bakın!",evSahibi="Hey!",kostebek="Bak şimdi.",maskeKorku="Aman!",soygunPolis="Dikkat!")
os.makedirs(C+"soygun",exist_ok=True)
if len(sys.argv)>1 and sys.argv[1]=="liste":
    say={}
    for v,gs in SOZ.items():
        for g,l in gs.items():
            for i in l: say[(g,i)]=say.get((g,i),0)+1
    print("kayıt",sum(len(l) for gs in SOZ.values() for l in gs.values())); print({v:sum(map(len,gs.values())) for v,gs in SOZ.items()})
    print("hiç kimsenin söylemediği:",[(g,i,_s[g][i]) for g in GR for i in _r(g) if (g,i) not in say]); print("en çok:",sorted(say.items(),key=lambda q:-q[1])[:8]); sys.exit()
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
        sec=json.load(open(C+"secim.json")); ad=sys.argv[2].split(",") if len(sys.argv)>2 else list(SOZ); D=oku_json(C+"soygun.json",{}); O=oku_json(C+"ornek.json",{})
        cins=None
        if os.environ.get("CINS"):
            from cins import Cins; cins=Cins()   # erkek kadın, kadın erkek gibi duyulmasın
        GC=R+"genc/"; GO=json.load(open(GC+"ornek.json")); GS=json.load(open(GC+"secim.json"))
        on={k:torch.load((GC+f"onsoz/{GS[k]}.pt") if k in GS else C+f"onsoz/{sec[k]}.pt",weights_only=False) for k in ad}; ref={k:np.array(GO[GS[k]]["e"] if k in GS else O[sec[k]]["e"]) for k in ad}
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
            if cins: er=j["k"][0] in "ehzptd" or j["k"] in("bn","sr","nr","s0","s3","s4","s5","s6","s8"); kd=cins(x); p+=1.2*((kd>.5)==er); y+=f" [kadın {kd:.2f}]"
            olc[0]+=time.time()-tt; esk=D.get(j["ad"]); j["den"]+=1; biten[0]+=1; biten[1]+=len(w)/48000
            if not esk or p<esk["puan"]:
                sf.write(C+f"soygun/{j['ad']}.wav",w,48000); D[j["ad"]]=dict(puan=round(p,2),u=round(u,2),h=round(h,2),ben=round(ben,2),sure=round(len(w)/48000,2),y=y,den=j["den"],m=j["want"])
            else: esk["den"]=j["den"]
            if D[j["ad"]]["puan"]>=ESIK and j["den"]<int(os.environ.get("DEN","4")): isler.append(kur({q:v for q,v in j.items()})); biten[2]+=1
            yaz_json(C+"soygun.json",D); print(j["ad"],"tür",j["tur"],"den",j["den"],round(p,2),round(u,2),round(h,2),round(ben,2),round(len(w)/48000,2),"|",j["want"],"|",y,file=open(C+"soygun.txt","a"))
            if biten[0]%20==0: iyi=sum(v["puan"]<.6 for v in D.values()); print(f"{biten[0]}/{len(isler)} iyi {iyi}/{len(D)} ses {biten[1]:.0f} süre {time.time()-t0:.0f} | {' '.join(f'{q}:{v:.0f}' for q,v in uret.T.items())} denetim:{olc[0]:.0f} | bellek {int(open('/proc/self/statm').read().split()[1])*4096/1e9:.1f}",flush=True)
        uret(m,isler,B=int(os.environ.get("BB","20")),steps=7,cfg=2.2,bitti=bitti,oran=4.0,ayrinti=True,M=uz+4); yaz_json(C+"soygun.json",D)
    print("BİTTİ",round(time.time()-t0),flush=True)
main()
