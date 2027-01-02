import time,sys,numpy as np,soundfile as sf
from supertonic import TTS
t=TTS(model_dir="./ses/model/supertonic",auto_download=False,intra_op_num_threads=4)
L=["Aleykümselam!","Fırından taze simit çıktı, kaçırma.","Önüne baksana kardeşim!","Lan manyak mısın?!","Anan baban böyle mi öğretti?!","İmdaaat!","Tamam abi, tamam!","Ne bakıyon hırt?","Yolun ortasında durulur mu?!","Polis! Olduğun yerde kal!"]
tot=0;t0=time.time()
for v in ["M1","M2","M3","M4","M5","F1","F2","F3","F4","F5"]:
    s=t.get_voice_style(voice_name=v)
    for i,x in enumerate(L):
        w,d=t.synthesize(x,voice_style=s,lang="tr",total_steps=8,speed=1.05)
        w=np.asarray(w).reshape(-1); tot+=len(w)/t.sample_rate
        sf.write(f"./ses/dene/st/{v}_{i}.wav",w,t.sample_rate)
print("ses",round(tot,1),"sn, süre",round(time.time()-t0,1),"sn, örnekleme",t.sample_rate)
