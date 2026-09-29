"""Decode every reference frame; retain change measurements and a frame-step index.
Contact sheets are observation aids, not a claim of human viewing every frame.
"""
from pathlib import Path
import subprocess,json,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'output/v9-reference-study';OUT.mkdir(exist_ok=True)
FF=ROOT/'node_modules/ffmpeg-static/ffmpeg.exe';font=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',18)
intervals=[(0,54.3),(64.3,78.8),(86.3,108.55),(123.55,216.9)]
cmd=[str(FF),'-hide_banner','-loglevel','error','-i',str(ROOT/'.tools/ref/BV1SgaY64EG5.mp4'),'-an','-vf','scale=426:240','-pix_fmt','rgb24','-fps_mode','passthrough','-f','rawvideo','pipe:1']
p=subprocess.Popen(cmd,stdout=subprocess.PIPE);i=0;previous=None;measure=[];images=[];dense=[]
while True:
 raw=p.stdout.read(426*240*3)
 if len(raw)!=426*240*3:break
 a=np.frombuffer(raw,dtype=np.uint8).reshape(240,426,3);t=i/30
 if any(lo<=t<hi for lo,hi in intervals):
  mad=float(np.mean(np.abs(a.astype(np.int16)-previous.astype(np.int16)))) if previous is not None else 0
  measure.append(dict(frame=i,time=round(t,4),meanChange=round(mad,4),brightFraction=round(float((a.max(2)>120).mean()),4)))
  if i%30==0:images.append((t,Image.fromarray(a.copy())))
  if 193.8<=t<=197.2:dense.append((t,Image.fromarray(a.copy())))
 previous=a.copy();i+=1
p.wait()
def sheets(items,prefix,ncols=4,nrows=5):
 for start in range(0,len(items),ncols*nrows):
  subset=items[start:start+ncols*nrows];im=Image.new('RGB',(ncols*438,nrows*274),(16,21,27));d=ImageDraw.Draw(im)
  for k,(t,img) in enumerate(subset):
   x=(k%ncols)*438+6;y=(k//ncols)*274;im.paste(img,(x,y+28));d.text((x+4,y+3),f'{t:07.3f}s / f{round(t*30):04d}',font=font,fill=(242,224,86))
  im.save(OUT/f'{prefix}-{start//(ncols*nrows)+1:02d}.jpg',quality=92)
sheets(images,'overview');sheets(dense,'containment-every-frame',4,5)
(OUT/'frame-audit.json').write_text(json.dumps(dict(sourceFps=30,decodedFrames=i,reviewedRanges=intervals,measurementMethod='All source frames decoded. Automated per-frame image difference; overview at 1 fps; dense containment sheets include every source frame. Human observations are recorded separately.',frames=measure),indent=2),encoding='utf8')
print(dict(decodedFrames=i,auditedFrames=len(measure),overviewFrames=len(images),containmentFrames=len(dense)))
