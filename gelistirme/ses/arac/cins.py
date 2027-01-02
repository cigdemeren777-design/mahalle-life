"""Kayıt erkek mi kadın mı duyuluyor: dosya -> kadın olasılığı"""
import sys,os; sys.path.insert(0,"./ses/arac"); os.environ.setdefault("IP","2")
from olcum import *
class Cins:
    def __init__(s):
        from transformers import AutoModelForAudioClassification,AutoConfig
        s.m=AutoModelForAudioClassification.from_pretrained(R+"model/cins").eval(); s.m=torch.ao.quantization.quantize_dynamic(s.m,{torch.nn.Linear},dtype=torch.qint8); l=s.m.config.id2label; s.k=[i for i,v in l.items() if v.lower().startswith("f")][0]
    @torch.inference_mode()
    def __call__(s,w): x=(w-w.mean())/(w.std()+1e-6); return float(s.m(torch.from_numpy(x.astype("float32"))[None]).logits.softmax(-1)[0,int(s.k)])
if __name__=="__main__":
    import glob; c=Cins()
    for f in sorted(sys.argv[1:] or glob.glob(R+"cikti/ornek/*.wav")): print(os.path.basename(f)[:-4],round(c(oku(f)),3),flush=True)
