"""Modeli 8 bite indirir: aşırı büyük birkaç sütun tam hassasiyette kalır, kalanı satır satır ölçeklenip 8 bit çarpılır."""
from toplu import *
import torch.nn as nn, torch.ao.quantization as Q, gc
qc=Q.QConfig(activation=Q.PlaceholderObserver.with_args(dtype=torch.quint8,quant_min=0,quant_max=255,is_dynamic=True,reduce_range=False),weight=Q.default_per_channel_weight_observer)
class QLin(nn.Module):
    def __init__(s,lin,x,k):
        super().__init__(); W=lin.weight.detach()
        s.ix=x.abs().reshape(-1,x.size(-1)).mean(0).topk(k).indices.sort().values
        s.Wo=W[:,s.ix].clone().t().contiguous()
        L=nn.Linear(W.size(1),W.size(0),bias=False); w=W.clone(); w[:,s.ix]=0; L.weight=nn.Parameter(w,requires_grad=False)
        s.q=Q.quantize_dynamic(nn.Sequential(L),{nn.Linear:qc},dtype=torch.qint8)[0]
        s.maske=torch.ones(W.size(1)); s.maske[s.ix]=0
    def forward(s,x):
        o=x.index_select(-1,s.ix)@s.Wo; y=x*s.maske; a=y.abs().amax(-1,keepdim=True).clamp_min_(1e-9)
        return torch.addcmul(o,s.q(y/a),a)
def parcalar(m): return dict(base=m.base_lm,resid=m.residual_lm,dit=m.feat_decoder.estimator.decoder,enc=m.feat_encoder.encoder)
def ornekle(m,isler,adet=6):
    yak={}; hk=[]
    def kanca(k):
        def h(s,i,o):
            l=yak.setdefault(k,[])
            if len(l)<adet: l.append(i[0].detach().reshape(-1,i[0].size(-1))[:96].clone())
        return h
    for ad,p in parcalar(m).items():
        for n,l in p.named_modules():
            if isinstance(l,nn.Linear): hk.append(l.register_forward_hook(kanca((ad,n))))
    uret(m,isler,B=len(isler),steps=5,bitti=lambda *a:None)
    for h in hk: h.remove()
    return {k:torch.cat(v) for k,v in yak.items()}
@torch.inference_mode()
def indir(m,yak,k=24,olc=False,neler=("base","resid","dit","enc")):
    E={}
    for ad,p in parcalar(m).items():
        if ad not in neler: continue
        for n,l in list(p.named_modules()):
            if not isinstance(l,nn.Linear): continue
            x=yak[(ad,n)]; q=QLin(l,x,k)
            if olc:
                y=F.linear(x,l.weight); E.setdefault((ad,n.split(".")[-1]),[]).append(((q(x)-y).norm(dim=-1)/y.norm(dim=-1)).median().item())
            u=p.get_submodule(n.rsplit(".",1)[0]) if "." in n else p; setattr(u,n.rsplit(".",1)[-1],q)
        gc.collect()
    return E
KAL=[dict(text="(A 45-year-old Turkish woman, loud, indignant)Terbiyesiz! Polisi arıyorum!",seed=1,max=4),dict(text="(A young Turkish man, angry)Lan manyak mısın?!",seed=2,max=4),dict(text="(An old Turkish man, slow, calm)Hayırlı günler evladım.",seed=3,max=4),dict(text="(A Turkish man, scared)İmdaaat!",seed=4,max=4)]
def ac():
    """Hazır 8 bitlik modeli açar."""
    import __main__; __main__.QLin=QLin
    from voxcpm.model.utils import mask_multichar_chinese_tokens
    from transformers import LlamaTokenizerFast
    m=torch.load(R+"model/vox8.pt",weights_only=False); m.text_tokenizer=mask_multichar_chinese_tokens(LlamaTokenizerFast.from_pretrained(R+"model/vox32")); return m
if __name__=="__main__":
    t0=time.time(); m=yukle(); print("yüklendi",round(time.time()-t0),flush=True)
    yak=ornekle(m,KAL); print("örnekler",round(time.time()-t0),flush=True)
    E=indir(m,yak,olc=True); print("8 bit",round(time.time()-t0),flush=True)
    for k,v in E.items(): print(k,"hata",round(float(np.mean(v)),3),"en kötü",round(float(np.max(v)),3),flush=True)
    m.text_tokenizer=None; torch.save(m,R+"model/vox8.pt"); print("kaydedildi",round(time.time()-t0),round(os.path.getsize(R+"model/vox8.pt")/1e9,2),"GB",flush=True)
