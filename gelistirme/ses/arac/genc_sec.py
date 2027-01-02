import json,sys
G="./ses/genc/"; D=json.load(open(G+"soz.json")); R={}
for p in(0,1): R.update(json.load(open(G+f"ikinci_{p}.json")))
L=[]
for a,v in sorted(R.items(),key=lambda x:x[1][0]):
    d=D[a]; zor=v[0]<.93 or d['puan']>=.4 or (d['puan']>=.3 and v[0]<.97)
    if zor: L.append(a); print(round(v[0],2),d['puan'],a,'|',v[1],'|',v[2])
print(len(R),len(L)); open(G+"yeniden.txt","w").write(",".join(L))
