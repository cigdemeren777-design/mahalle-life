import json,subprocess,sys
src="./src"
js=f'import("{src}/voicelist.js").then(v=>console.log(JSON.stringify([["e0","haberYaya",3],["e3","haberYaya",2],["h0","haberTayfa",12],["p1","haberPolis",10]].map(([s,g,i])=>[s,g,i,...v.CLIPS[s][g][i]]))))'
for s,g,i,off,n,ms in json.loads(subprocess.run(["node","-e",js],capture_output=True,text=True,check=True).stdout):
    d=open(f"{src}/voices/{s}.mp3","rb").read()[off:off+n]
    subprocess.run(["ffmpeg","-y","-v","error","-f","mp3","-i","-","-ar","16000","-ac","1",f"./ses/dene/dort_{s}_{g}_{i}.wav"],input=d,check=True)
    print(s,g,i,ms)
