import sys; sys.path.insert(0,"./ses/arac")
from toplu import *
import torch.ao.quantization as Q, torch.nn as nn, time
from collections import defaultdict
m=yukle(); print("yüklendi",flush=True)
yak=defaultdict(list)
def kanca(k):
    def h(s,i,o):
        if len(yak[k])<2: yak[k].append(i[0].detach().clone())
    return h
def takin(ad,mod):
    for n,l in mod.named_modules():
        if isinstance(l,nn.Linear):
            l.register_forward_hook(kanca((ad,n)))
takin("base",m.base_lm); takin("resid",m.residual_lm); takin("dit",m.feat_decoder.estimator.decoder)
isler=[dict(text="(A 45-year-old Turkish woman, loud, indignant)Terbiyesiz! Polisi arıyorum!",seed=1,max=3),dict(text="(A young Turkish man, angry)Lan manyak mısın?!",seed=2,max=3)]
uret(m,isler,B=2,steps=4,bitti=lambda *a:None)
print("girdi toplandı",flush=True)
qc=Q.QConfig(activation=Q.PlaceholderObserver.with_args(dtype=torch.quint8,quant_min=0,quant_max=255,is_dynamic=True,reduce_range=False),weight=Q.default_per_channel_weight_observer)
E=defaultdict(list); t0=time.time()
with torch.inference_mode():
    for (ad,n),xs in yak.items():
        lin=dict(( {"base":m.base_lm,"resid":m.residual_lm,"dit":m.feat_decoder.estimator.decoder}[ad]).named_modules())[n]
        i=int(n.split(".")[1]) if n.startswith("layers") else -1
        if i%4 and ad!="resid": continue
        q=Q.quantize_dynamic(nn.Sequential(nn.Linear(lin.in_features,lin.out_features,bias=False)),{nn.Linear:qc},dtype=torch.qint8)
        L=nn.Sequential(nn.Linear(lin.in_features,lin.out_features,bias=False)); L[0].weight=lin.weight; q=Q.quantize_dynamic(L,{nn.Linear:qc},dtype=torch.qint8)
        for x in xs[:1]:
            y=F.linear(x,lin.weight); d=lambda z:((z-y).norm(dim=-1)/y.norm(dim=-1)).median().item()
            s=x.abs().amax(-1,keepdim=True).clamp_min(1e-9)
            k=(x.abs().amax(-1)/x.pow(2).mean(-1).sqrt()).median().item()
            E[(ad,n.split(".")[-1])].append((d(q(x)),d(q(x/s)*s),k))
        if time.time()-t0>45: break
for k,v in E.items():
    a=np.array(v); print(k,"tüm tablo",a[:,0].mean().round(3),"en kötü",a[:,0].max().round(2)," satır satır",a[:,1].mean().round(3),"en kötü",a[:,1].max().round(2)," sivrilik",a[:,2].mean().round(1),"n",len(a))
