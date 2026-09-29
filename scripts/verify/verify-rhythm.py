from pathlib import Path
import json,subprocess
import numpy as np
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[2];ff=root/'node_modules/ffmpeg-static/ffmpeg.exe';out=root/'output/v13-rhythm';out.mkdir(exist_ok=True)
fx=json.loads((root/'src/mv/versions/worldme-v13/effects.json').read_text('utf-8'))
def frames(file,start,n):
 b=subprocess.check_output([str(ff),'-v','error','-ss',str(start/60),'-i',str(root/file),'-frames:v',str(n),'-vf','scale=384:216','-pix_fmt','rgb24','-f','rawvideo','-'])
 return np.frombuffer(b,np.uint8).reshape(n,216,384,3)
def contact(items,name):
 sheet=Image.new('RGB',(384*4,240*((len(items)+3)//4)),'#111820');d=ImageDraw.Draw(sheet)
 for i,(label,a) in enumerate(items):x=i%4*384;y=i//4*240;sheet.paste(Image.fromarray(a),(x,y));d.text((x+5,y+219),label,fill='white')
 sheet.save(out/name)
# Compare inherited video pixels with and without the planned inversions.
a=11130;n=39;old=frames('output/worldme-v12-full.mp4',a,n);new=frames('output/worldme-v13-full.mp4',a,n);inversions=[];tiles=[]
for k in range(n):
 f=a+k;flip=any(x<=f<y for x,y in fx['inversions']);expected=255-old[k] if flip else old[k];error=float(np.abs(new[k].astype(float)-expected).mean());wrong=float(np.abs(new[k].astype(float)-(255-expected)).mean())
 assert error<45 and error<wrong,(f,flip,error,wrong)
 inversions.append({'frame':f,'invert':flip,'expectedMAE':error,'oppositeMAE':wrong})
 if k%3==0:tiles.append((f'frame {f} / invert {flip}',new[k]))
contact(tiles,'love-inversion.jpg')
# Whole-generation background state must persist between each execution onset.
times=[152.99,153.95,154.85,155.75,156.71,157.61,158.57,159.47,160.37,161.33,162.23,163.13];holds=[];tiles=[]
for i,t in enumerate(times):
 values=[]
 for offset in [.40,.65]:
  f=round((t+offset)*60);im=frames('output/worldme-v13-full.mp4',f,1)[0];bg=float(np.median(im[1:8,-15:-1]));light=(i+1)%2==1;assert (bg>220 if light else bg<35),(i,f,bg,light);values.append(bg)
  if offset==.4:tiles.append((f'generation {i+1} / held {light}',im))
 holds.append({'generation':i+1,'light':(i+1)%2==1,'backgroundMedians':values})
contact(tiles,'execution-held-backgrounds.jpg')
report={'passed':True,'inheritedLoveFrames':inversions,'heldGenerations':holds,'repeatWordImpulses':len(fx['shake']),'loveWindows':len(fx['loveWindows']),'inversionIntervals':len(fx['inversions'])}
(root/'docs/worldme-v13/rhythm-qa.json').write_text(json.dumps(report,indent=2),'utf-8');print(json.dumps({'passed':True,'loveFrames':n,'heldGenerations':len(holds),'maximumExpectedError':max(x['expectedMAE'] for x in inversions)},indent=2))
