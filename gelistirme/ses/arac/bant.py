import torch,time
torch.set_num_threads(4)
a=torch.randn(256*1024*1024//4*2); t=time.time(); 
for _ in range(8): s=a.sum()
print("bellek okuma",round(8*a.numel()*4/1e9/(time.time()-t),1),"GB/s")
for n in (1,8,32,256):
    W=torch.randn(4096,4096); x=torch.randn(n,4096); k=max(2,400//n//4+2); t=time.time()
    for _ in range(k): y=x@W
    print("çarpma",n,"satır",round(k*n*4096*4096*2/1e9/(time.time()-t)),"GFLOP/s")
