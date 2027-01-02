"""Kayıt kaç yaşında duyuluyor: yas.py dosya… -> yaş, [kadın, erkek, çocuk] olasılığı"""
import sys,os; sys.path.insert(0,"./ses/arac"); os.environ.setdefault("IP","2")
from olcum import *
from transformers import Wav2Vec2Model,Wav2Vec2PreTrainedModel,AutoConfig
class Bas(torch.nn.Module):
    def __init__(s,c,n): super().__init__(); s.dense=torch.nn.Linear(c.hidden_size,c.hidden_size); s.dropout=torch.nn.Dropout(c.final_dropout); s.out_proj=torch.nn.Linear(c.hidden_size,n)
    def forward(s,x): return s.out_proj(torch.tanh(s.dense(x)))
class Mod(Wav2Vec2PreTrainedModel):
    def __init__(s,c): super().__init__(c); s.wav2vec2=Wav2Vec2Model(c); s.age=Bas(c,1); s.gender=Bas(c,3); s.post_init()
    def forward(s,x): h=s.wav2vec2(x)[0].mean(1); return s.age(h),s.gender(h).softmax(-1)
class Yas:
    def __init__(s): s.m=Mod.from_pretrained(R+"model/yas").eval()
    @torch.inference_mode()
    def __call__(s,w): x=(w-w.mean())/np.sqrt(w.var()+1e-7); a,g=s.m(torch.from_numpy(x.astype("float32"))[None]); return round(float(a[0,0])*100,1),[round(float(v),2) for v in g[0]]
if __name__=="__main__":
    y=Yas()
    for f in sys.argv[1:]: print(os.path.basename(f)[:-4],*y(oku(f)),flush=True)
