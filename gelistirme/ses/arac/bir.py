"""Bağlantıdaki dosyadan tek sözü keser, iki dinleyiciye dinletir: bir.py <src> <ses> <grup> <sıra>"""
import sys,json,subprocess,numpy as np; sys.path.insert(0,"./ses/arac")
src,s,g,i=sys.argv[1:5]
c=json.loads(subprocess.run(["node","-e",f'import("{src}/voicelist.js").then(v=>console.log(JSON.stringify(v.CLIPS["{s}"]["{g}"]["{i}"])))'],capture_output=True,text=True).stdout)
d=open(f"{src}/voices/{s}.mp3","rb").read()[c[0]:c[0]+c[1]]; x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","-","-ar","16000","-ac","1","-f","f32le","-"],input=d,capture_output=True).stdout,"float32")
from dinle2 import Kulak
print(s,g,i,c,"ikinci dinleyici:",Kulak().paket([(0,x)]))
