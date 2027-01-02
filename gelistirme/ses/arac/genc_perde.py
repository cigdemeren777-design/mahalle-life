import sys,json,random; sys.path.insert(0,"./ses/arac")
from olcum import *; import glob
random.seed(4); E="./ses/"
for k in("kb","bn"):
    F=random.sample([f for f in glob.glob(E+f"genc/soz/{k}_h*.wav")],28); y=[];e=[]
    for f in F:
        n=os.path.basename(f); g=n.split("_")[1][1]; o=E+f"cikti/hikaye{'' if g=='1' else g}/{n}"
        if os.path.exists(o): y.append(perde(oku(f))[0]); e.append(perde(oku(o))[0])
    print(k,"eski",round(np.median(e)),"yeni",round(np.median(y)),"yeni aralık",np.percentile(y,[10,90]).round(),"n",len(y))
