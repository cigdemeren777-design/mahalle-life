import json,os,sys
D=json.load(open('./ses/cikti/soz.json')); C='./ses/cikti/soz/'
t=os.path.getmtime(sys.argv[1]) if len(sys.argv)>1 else 0; l=[(a,v) for a,v in D.items() if os.path.exists(C+a+'.wav') and os.path.getmtime(C+a+'.wav')>t]
print(len(l),"iyi",sum(v['puan']<.6 for a,v in l),"| hepsi",len(D),sum(v['puan']<.6 for v in D.values()))
for a,v in l:
    if len(sys.argv)<3 or v['puan']>=.6: print(a.ljust(16),v['puan'],v['u'],v['h'],v['ben'],v['sure'],v['den'],'|',v['m'],'|',v['y'])
