"""Bulanık çıkan iki sözü birkaç kez yeniden söyletir; seçimi ikinci program yapar. Sonuç: ses/dene/yeni_*.wav, yeni.json"""
import sys
kod=open("./ses/arac/zeka.py").read().rsplit("\nmain()",1)[0]; exec(kod)
E="./ses/dene/"
IS={"e0_haberYaya_3":[("worried, asking, clear slow speech",[0,1,3,4,0,1,3,4]),("curious, clear voice",[0,1,3,4,0,1,3,4])]}
m=ac(); c=CTC(); kim=Kimlik(); torch.set_num_threads(4); S=sozler(); sec=json.load(open(C+"secim.json")); O=oku_json(C+"ornek.json",{}); t0=time.time(); print("açıldı",flush=True)
isler=[]
for a,l in IS.items():
    k,g,i=a.split("_"); i=int(i); on=torch.load(C+f"onsoz/{sec[k]}.pt",weights_only=False)
    for ton,tl in l:
        for q,tur in enumerate(tl):
            want=metin(g,i,S); soy=["Silah sesi miydi, o?","Silah sesi miydi o öyle?","Silah sesi, miydi o?","Silah sesi miydi o?"][(q//4+len(isler)//8)%2 if tur!=1 else 2]; ek=TASI[g] if tur in(2,5) else ""; oe=ONCE[g] if tur in(3,4,5) else ""
            isler.append(dict(k=k,g=g,i=i,ad=a,q=len(isler),want=want,tur=tur,ek=ek,on_ek=oe,on=on,seed=9000+len(isler)*271+sum(map(ord,a)),text=(f"({ton})" if tur in(0,4,5) else "")+(oe+" " if oe else "")+soy+(" "+ek if ek else "")))
uz=max(j["on"]["n"]+len(m.text_tokenizer(j["text"]))*5+20 for j in isler); R=[]
def bitti(i,w,b):
    j=isler[i]
    try:
        if j["ek"]: w=ekikes(c,w,(j["on_ek"]+" "+j["want"]).strip(),j["ek"])
        if j["on_ek"]: w=onkes(c,w,j["on_ek"],j["want"])
    except Exception as h: print("kesilemedi",repr(h)[:80],flush=True); return
    x=ince(w); u,y,h=c.uyum(x,j["want"]); ref=np.array(O[sec[j["k"]]]["e"]); e=kim(x) if len(x)>6400 else ref*0; f=f"{E}yeni_{j['ad']}_{j['q']}.wav"; sf.write(f,w,48000)
    R.append(dict(f=f,ad=j["ad"],u=round(float(u),2),h=round(float(harf2(j["want"],y)),2),ben=round(float(e@ref),2),sure=round(len(w)/48000,2),y=y,m=j["want"])); print(R[-1]["f"][-24:],R[-1]["u"],R[-1]["h"],R[-1]["ben"],R[-1]["sure"],y,round(time.time()-t0),flush=True); yaz_json(E+"yeni.json",R)
uret(m,isler,B=18,steps=8,cfg=2.2,bitti=bitti,oran=4.0,ayrinti=True,M=uz+4); print("BİTTİ",round(time.time()-t0))
