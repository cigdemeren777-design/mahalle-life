import torch,time,torch.nn as nn
torch.set_num_threads(4)
def olc(f,x,k=30):
    with torch.inference_mode():
        f(x); f(x); t=time.time()
        for _ in range(k): f(x)
        return (time.time()-t)/k*1e3
for n in (1,8,44,88,176):
    x=torch.randn(n,1024); L=nn.Linear(1024,4096,bias=False); r=[f"satır {n:4d}  f32 {olc(L,x):.2f} ms"]
    try:
        w=torch.ops.mkl._mkl_reorder_linear_weight(L.weight.detach().to_mkldnn(),n)
        r.append(f"mkl-paket {olc(lambda y:torch.ops.mkl._mkl_linear(y,w,L.weight.detach(),None,n),x):.2f}")
    except Exception as e: r.append("mkl yok "+str(e)[:60])
    try:
        q=torch.ao.quantization.quantize_dynamic(nn.Sequential(L),{nn.Linear},dtype=torch.qint8); r.append(f"int8 {olc(q,x):.2f}")
    except Exception as e: r.append("int8 yok "+str(e)[:80])
    print("  ".join(r),flush=True)
print(torch.backends.quantized.supported_engines, torch.backends.quantized.engine)
