"""Yalnız yeni sözlerin paketteki hâlini dinler."""
import sys,json,subprocess; sys.path.insert(0,"./ses/arac")
from olcum import *
src="./src"
js=f'import("{src}/voicelist.js").then(async v=>{{const t=await import("{src}/talk.js");const o=[];for(const [s,g] of Object.entries(v.CLIPS))for(const [k,l] of Object.entries(g))for(const [i,c] of Object.entries(l))if(/ilah/.test(k)||k==="h2k"&&i>=48||k==="h3k"&&i>=46)o.push([s,k,+i,c[0],c[1],c[2],t.TALK[k][1][i]]);console.log(JSON.stringify(o))}})'
L=json.loads(subprocess.run(["node","-e",js],capture_output=True,text=True,check=True).stdout); c=CTC(); kotu=[]
for s,g,i,off,n,ms,yazi in L:
    d=open(f"{src}/voices/{s}.mp3","rb").read()[off:off+n]
    w=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","-","-ar","16000","-ac","1","-f","f32le","-"],input=d,capture_output=True).stdout,"float32")
    u,y,h=c.uyum(w,yazi)
    if u>=.6 or abs(len(w)/16-ms)>120: kotu.append((s,g,i,yazi,y,round(u,2),ms,round(len(w)/16)))
print("söz",len(L),"kuşkulu",len(kotu)); [print(*k) for k in kotu]
