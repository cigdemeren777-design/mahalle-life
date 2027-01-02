"""VoxCPM2'yi işlemcide toplu çalıştırır: B cümle aynı anda ilerler, biten yuvaya sıradaki girer.
Modelin kendi parçaları kullanılır; değişen yalnızca hafıza (kısa, yuva başına ayrı konum) ve döngüdür."""
import os,sys,time,numpy as np,torch,torch.nn.functional as F
if not hasattr(torch.jit,"script"): torch.jit.script=lambda f=None,*a,**k:f
torch.set_num_threads(4); torch.set_flush_denormal(True)
R="./ses/"
from voxcpm.model.voxcpm2 import VoxCPM2Model
from voxcpm.modules.minicpm4.model import rotate_half

def yukle(int8=False,neler=("base_lm","residual_lm","dit","enc")):
    m=VoxCPM2Model.from_local(R+"model/vox32",optimize=False,device="cpu"); m.eval()
    if int8:
        import torch.ao.quantization as Q
        qc=Q.QConfig(activation=Q.PlaceholderObserver.with_args(dtype=torch.quint8,quant_min=0,quant_max=255,is_dynamic=True,reduce_range=False),weight=Q.default_per_channel_weight_observer)
        qz=lambda x:Q.quantize_dynamic(x,{torch.nn.Linear:qc},dtype=torch.qint8,inplace=True)
        if "base_lm" in neler: m.base_lm=qz(m.base_lm)
        if "residual_lm" in neler: m.residual_lm=qz(m.residual_lm)
        if "dit" in neler: m.feat_decoder.estimator.decoder=qz(m.feat_decoder.estimator.decoder)
        if "enc" in neler: m.feat_encoder.encoder=qz(m.feat_encoder.encoder)
        import gc; gc.collect()
    return m

class Hafiza:
    def __init__(s,lm,B,M):
        c=lm.config; hd=c.kv_channels or c.hidden_size//c.num_attention_heads
        s.k=[torch.zeros(B,c.num_key_value_heads,M,hd) for _ in lm.layers]; s.v=[torch.zeros_like(x) for x in s.k]
    def koy(s,b,kv):
        n=kv[0][0].size(2)
        for i,(k,v) in enumerate(kv): s.k[i][b,:,:n]=k[0]; s.v[i][b,:,:n]=v[0]
        return n

def adim(lm,x,pos,H):
    """Bütün yuvalar için bir adım. x:[B,H], pos:[B] her yuvanın kendi konumu."""
    B=x.size(0); M=int(pos.max())+1; ar=torch.arange(B)
    mask=(torch.arange(M)[None]<=pos[:,None])[:,None,None,:]
    rope=lm.rope_emb is not None
    if rope: cos,sin=(t[:,None,None,:] for t in lm.rope_emb(pos))
    h=x
    for i,L in enumerate(lm.layers):
        a=L.self_attn; y=L.input_layernorm(h)
        q=a.q_proj(y).view(B,1,a.num_heads,a.head_dim).transpose(1,2)
        k=a.k_proj(y).view(B,1,a.num_key_value_heads,a.head_dim).transpose(1,2)
        v=a.v_proj(y).view(B,1,a.num_key_value_heads,a.head_dim).transpose(1,2)
        if rope: q=q*cos+rotate_half(q)*sin; k=k*cos+rotate_half(k)*sin
        H.k[i][ar,:,pos]=k[:,:,0]; H.v[i][ar,:,pos]=v[:,:,0]
        o=F.scaled_dot_product_attention(q,H.k[i][:,:,:M],H.v[i][:,:,:M],attn_mask=mask,enable_gqa=True)
        h=h+a.o_proj(o.transpose(1,2).reshape(B,-1))
        h=h+L.mlp(L.post_attention_layernorm(h))
    return lm.norm(h)

def devam(lm,x,n,H,b):
    """b yuvasında n konumundan başlayarak x'in [1,T,H] bütün kelimelerini işler."""
    T=x.size(1); M=n+T; pos=torch.arange(n,M); rope=lm.rope_emb is not None
    if rope: cos,sin=(t[None,None] for t in lm.rope_emb(pos))
    mask=(torch.arange(M)[None]<=pos[:,None])[None,None]; h=x
    for i,L in enumerate(lm.layers):
        a=L.self_attn; y=L.input_layernorm(h)
        q=a.q_proj(y).view(1,T,a.num_heads,a.head_dim).transpose(1,2)
        k=a.k_proj(y).view(1,T,a.num_key_value_heads,a.head_dim).transpose(1,2)
        v=a.v_proj(y).view(1,T,a.num_key_value_heads,a.head_dim).transpose(1,2)
        if rope: q=q*cos+rotate_half(q)*sin; k=k*cos+rotate_half(k)*sin
        H.k[i][b:b+1,:,n:M]=k; H.v[i][b:b+1,:,n:M]=v
        o=F.scaled_dot_product_attention(q,H.k[i][b:b+1,:,:M],H.v[i][b:b+1,:,:M],attn_mask=mask,enable_gqa=True)
        h=h+a.o_proj(o.transpose(1,2).reshape(1,T,-1)); h=h+L.mlp(L.post_attention_layernorm(h))
    return lm.norm(h)

@torch.inference_mode()
def onsoz(m,ref):
    """Örnek sesin hafızası: aynı kişinin bütün cümlelerinde bir kez hesaplanır."""
    rt,rf,rtm,ram=m._make_ref_prefix(ref,torch.device("cpu"))
    tok,ft,tm,am=rt.long()[None],rf[None].float(),rtm.float()[None],ram.float()[None]
    fe=m.enc_to_lm_proj(m.feat_encoder(ft)); sc=m.config.lm_config.scale_emb if m.config.lm_config.use_mup else 1.0
    o,kv=m.base_lm(inputs_embeds=tm[...,None]*m.base_lm.embed_tokens(tok)*sc+am[...,None]*fe,is_causal=True)
    o=m.fsq_layer(o)*am[...,None]+o*tm[...,None]
    _,kv2=m.residual_lm(inputs_embeds=m.fusion_concat_proj(torch.cat((o,am[...,None]*fe),-1)),is_causal=True)
    return dict(kv=kv,kv2=kv2,n=tok.size(1))

@torch.inference_mode()
def uret(m,isler,B=8,steps=10,cfg=2.0,oran=6.0,bitti=None,ayrinti=False,M=640):
    """isler: [{text, ref(None ya da [T,P,D]), seed, max}] -> bitti(sıra, ses, bilgi) her biten için çağrılır"""
    P,D=m.patch_size,m.audio_vae.latent_dim; dt=torch.float32
    ts=torch.linspace(1,0,steps+1); ts=ts+1.0*(torch.cos(torch.pi/2*ts)-1+ts)
    H1,H2=Hafiza(m.base_lm,B,M),Hafiza(m.residual_lm,B,M)
    yuva=[None]*B; hw=m.config.lm_config.hidden_size
    lmh=torch.zeros(B,hw); resh=torch.zeros(B,hw); cond=torch.zeros(B,P,D); pos=torch.zeros(B,dtype=torch.long)
    sira=0; T=uret.T=dict(giris=0.,dit=0.,lm=0.,ses=0.); adet=0
    def doldur(b):
        nonlocal sira
        j=isler[sira]; t0=time.time()
        tok=torch.LongTensor(m.text_tokenizer(j["text"])); n=len(tok)
        tok=torch.cat([tok,torch.tensor([m.audio_start_token])])
        ft=torch.zeros(len(tok),P,D); tm=torch.ones(len(tok)); am=torch.zeros(len(tok))
        if j.get("on") is not None:
            O=j["on"]; H1.koy(b,O["kv"]); H2.koy(b,O["kv2"]); z0=torch.zeros(1,len(tok),hw); sc=m.config.lm_config.scale_emb if m.config.lm_config.use_mup else 1.0
            o=devam(m.base_lm,m.base_lm.embed_tokens(tok[None])*sc,O["n"],H1,b); r=devam(m.residual_lm,m.fusion_concat_proj(torch.cat((o,z0),-1)),O["n"],H2,b)
            lmh[b]=o[0,-1]; resh[b]=r[0,-1]; cond[b]=0; pos[b]=O["n"]+len(tok)
            yuva[b]=dict(j=j,i=sira,out=[],g=torch.Generator().manual_seed(j.get("seed",0)),max=j.get("max") or int(n*oran+10),L=int(pos[b])); sira+=1; T["giris"]+=time.time()-t0; return
        if j.get("ref") is not None:
            rt,rf,rtm,ram=m._make_ref_prefix(j["ref"],torch.device("cpu"))
            tok=torch.cat([rt.long(),tok]); ft=torch.cat([rf,ft]); tm=torch.cat([rtm.float(),tm]); am=torch.cat([ram.float(),am])
        tok,ft,tm,am=tok[None],ft[None].to(dt),tm[None],am[None]
        fe=m.enc_to_lm_proj(m.feat_encoder(ft)); sc=m.config.lm_config.scale_emb if m.config.lm_config.use_mup else 1.0
        e=tm[...,None]*m.base_lm.embed_tokens(tok)*sc+am[...,None]*fe
        o,kv=m.base_lm(inputs_embeds=e,is_causal=True); L=H1.koy(b,kv)
        o=m.fsq_layer(o)*am[...,None]+o*tm[...,None]; lmh[b]=o[0,-1]
        r,kv2=m.residual_lm(inputs_embeds=m.fusion_concat_proj(torch.cat((o,am[...,None]*fe),-1)),is_causal=True); H2.koy(b,kv2)
        resh[b]=r[0,-1]; cond[b]=ft[0,-1]; pos[b]=L
        yuva[b]=dict(j=j,i=sira,out=[],g=torch.Generator().manual_seed(j.get("seed",0)),max=j.get("max") or int(n*oran+10),L=L)
        sira+=1; T["giris"]+=time.time()-t0
    for b in range(B):
        if sira<len(isler): doldur(b)
    while any(yuva):
        ak=[b for b in range(B) if yuva[b]]; ix=torch.tensor(ak)
        t0=time.time()
        mu=torch.cat((m.lm_to_dit_proj(lmh[ix]),m.res_to_dit_proj(resh[ix])),-1)
        z=torch.stack([torch.randn((D,P),generator=yuva[b]["g"]) for b in ak])
        pf=m.feat_decoder.solve_euler(x=z,t_span=ts,mu=mu,cond=cond[ix].transpose(1,2).contiguous(),cfg_value=cfg,use_cfg_zero_star=True).transpose(1,2)
        T["dit"]+=time.time()-t0; t0=time.time()
        stop=m.stop_head(m.stop_actn(m.stop_proj(lmh[ix]))).argmax(-1)
        ce=m.enc_to_lm_proj(m.feat_encoder(pf[:,None]))[:,0]
        kal=[]
        for q,b in enumerate(ak):
            y=yuva[b]; y["out"].append(pf[q].clone()); cond[b]=pf[q]; s=len(y["out"])-1
            if (s>2 and stop[q]==1) or s+1>=y["max"]:
                t1=time.time(); lat=torch.cat(y["out"])[None].transpose(1,2)
                w=m.audio_vae.decode(lat.to(torch.float32)).reshape(-1).numpy(); T["ses"]+=time.time()-t1
                bitti(y["i"],w,dict(adim=s+1,kesildi=not(stop[q]==1))); yuva[b]=None; adet+=1
            else: kal.append((q,b))
        if kal:
            qi=torch.tensor([q for q,_ in kal]); bi=torch.tensor([b for _,b in kal])
            hepsi=len(kal)==B
            h1=H1 if hepsi else Secili(H1,bi); h2=H2 if hepsi else Secili(H2,bi)
            l=m.fsq_layer(adim(m.base_lm,ce[qi],pos[bi],h1)); r=adim(m.residual_lm,m.fusion_concat_proj(torch.cat((l,ce[qi]),-1)),pos[bi],h2)
            if not hepsi: h1.geri(); h2.geri()
            lmh[bi]=l; resh[bi]=r; pos[bi]+=1
        T["lm"]+=time.time()-t0
        for b in range(B):
            if yuva[b] is None and sira<len(isler): doldur(b)
    if ayrinti: print({k:round(v,1) for k,v in T.items()},"adet",adet,flush=True)

class Secili:
    """Yalnız dolu yuvaların hafızası; adımda yazılan satır asıl hafızaya geri konur."""
    def __init__(s,H,bi): s.H=H; s.bi=bi; s.k=[x[bi] for x in H.k]; s.v=[x[bi] for x in H.v]
    def geri(s):
        for i in range(len(s.k)): s.H.k[i][s.bi]=s.k[i]; s.H.v[i][s.bi]=s.v[i]
