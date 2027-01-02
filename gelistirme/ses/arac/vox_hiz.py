import time,sys,torch,numpy as np,soundfile as sf
R="./ses/"
torch.set_num_threads(4)
if not hasattr(torch.jit,"script"): torch.jit.script=lambda f=None,*a,**k:f
t0=time.time()
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained(R+"model/vox32",load_denoiser=False,optimize=False,device="cpu",local_files_only=True)
print("yüklendi",round(time.time()-t0,1),next(m.tts_model.parameters()).dtype,flush=True)
T=["(A 24-year-old Turkish street-tough young man, rough husky voice, angry, shouting)Lan manyak mısın?!","(A cheeky young Turkish woman with a slightly husky street accent, teasing)Ne bakıyon hırt?"]
for i,x in enumerate(T):
    t=time.time(); torch.manual_seed(3+i)
    w=m.generate(text=x,cfg_value=2.0,inference_timesteps=10,normalize=False,denoise=False)
    w=np.asarray(w).reshape(-1); s=len(w)/m.tts_model.sample_rate
    sf.write(R+f"dene/vox/hiz_{i}.wav",w,m.tts_model.sample_rate)
    print(i,"ses",round(s,2),"süre",round(time.time()-t,1),"oran",round((time.time()-t)/s,1),flush=True)
