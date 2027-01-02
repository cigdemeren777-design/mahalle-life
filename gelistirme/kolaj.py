import sys
from PIL import Image
im=[Image.open(f'kare44/{k}.png').convert('RGB') for k in sys.argv[2:]]
x=y=0;row=0;pos=[];W=1950
for i in im:
    if x+i.width>W:(x,y,row)=(0,y+row,0)
    pos.append((x,y));x+=i.width;row=max(row,i.height)
o=Image.new('RGB',(W,y+row))
for i,p in zip(im,pos):o.paste(i,p)
o.save(sys.argv[1])
