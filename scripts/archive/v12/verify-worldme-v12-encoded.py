from pathlib import Path
import json,subprocess
import numpy as np
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[3];ff=root/'node_modules/ffmpeg-static/ffmpeg.exe';out=root/'output/v12-encoded';out.mkdir(exist_ok=True)
def run(args):return subprocess.check_output([str(ff),'-v','error',*map(str,args)])
def frame(file,t):
 b=run(['-ss',f'{t:.8f}','-i',root/file,'-frames:v','1','-vf','scale=960:540','-pix_fmt','rgb24','-f','rawvideo','-'])
 return np.frombuffer(b,np.uint8).reshape(540,960,3)
shots={'opening':[.2,4.8,17.2,19.3,20.1,24,31,34.1],'boundary':[.3,1.5,4.4,7.5],'ending':[.1,3.5,5.8,8.5,9.7,10.3,12.5,12.95,13.1,13.15,13.2,13.3,13.5,13.8,14.2,15.0,17.2]}
checks=[];tiles=[]
for study,times in shots.items():
 for t in times:
  arr=frame(f'output/worldme-v12-{study}.mp4',t);original=np.array(Image.open(root/f"frames-worldme-v12-{study}-r1/f_{round(t*60):04d}.png").convert('RGB').resize((960,540),Image.Resampling.BICUBIC));mae=float(np.abs(original.astype(float)-arr).mean());assert mae<7,(study,t,mae)
  checks.append({'study':study,'time':t,'sourceToEncodedMAE':mae});tiles.append((study,t,Image.fromarray(arr)))
for group,start in enumerate(range(0,len(tiles),12)):
 batch=tiles[start:start+12];sheet=Image.new('RGB',(1440,292*((len(batch)+2)//3)),'#111820');d=ImageDraw.Draw(sheet)
 for i,(name,t,im) in enumerate(batch):x=i%3*480;y=i//3*292;sheet.paste(im.resize((480,270)),(x,y));d.text((x+6,y+273),f'{name}: {t:.2f}',fill='white')
 sheet.save(out/f'contact-{group+1}.jpg')
edits=json.loads((root/'docs/worldme-v12/edit-decisions.json').read_text('utf-8'));joins=[]
for cut in edits['cuts']:
 for off in [0,cut['frames']-1]:
  a=frame('output/worldme-v12-full.mp4',(cut['startFrame']+off)/60);b=frame(cut['source'],(cut['sourceFrame']+off)/60);mae=float(np.abs(a.astype(float)-b).mean());assert mae<7,(cut,mae);joins.append({'frame':cut['startFrame']+off,'source':cut['name'],'mae':mae})
audio=[]
for t in [33.8,145,152.5,198,210.8]:
 def pcm(file):return np.frombuffer(run(['-ss',t,'-i',root/file,'-t','1.4','-vn','-ac','1','-ar','8000','-f','f32le','-']),'<f4')
 a=pcm('src/mv/versions/worldme-v8/full.wav');b=pcm('output/worldme-v12-full.mp4');n=min(len(a),len(b));corr=float(np.corrcoef(a[:n],b[:n])[0,1]);assert corr>.99,(t,corr);audio.append({'start':t,'correlation':corr})
report={'passed':True,'keyframes':checks,'joinFrames':joins,'audioChecks':audio,'maxSourceMAE':max(c['sourceToEncodedMAE'] for c in checks),'maxJoinMAE':max(c['mae'] for c in joins)}
(root/'docs/worldme-v12/encoded-qa.json').write_text(json.dumps(report,indent=2),'utf-8');print(json.dumps({'frames':len(checks),'joins':len(joins),'audio':audio,'maxSourceMAE':report['maxSourceMAE'],'maxJoinMAE':report['maxJoinMAE']},indent=2))
