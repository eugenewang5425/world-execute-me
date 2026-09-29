from pathlib import Path
import json,subprocess
import numpy as np
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[3];ff=root/'node_modules/ffmpeg-static/ffmpeg.exe';out=root/'output/v11-encoded';out.mkdir(exist_ok=True)
def run(args):return subprocess.check_output([str(ff),'-v','error',*map(str,args)])
def frame(file,t):
 b=run(['-ss',f'{t:.8f}','-i',root/file,'-frames:v','1','-vf','scale=960:540','-pix_fmt','rgb24','-f','rawvideo','-'])
 return np.frombuffer(b,np.uint8).reshape(540,960,3)
shots={'opening':[.2,9,17.2,19.3,24,31],'geometry':[3.7,6.8,8.7,10.9,13,18.4,20.8],'sensation':[1.8,3.1,4],'roles':[1.9,2.8,5.8,10.4],'systems':[1.8,3.3,8.5,9.7,10.6,13,17.6,21.7,27.2,34.55,37.5,39.9,43.65,47.5],'learning':[.2,1.5,3.6]}
checks=[];tiles=[]
for study,times in shots.items():
 for t in times:
  arr=frame(f'output/worldme-v11-{study}.mp4',t);original=np.array(Image.open(root/f"frames-worldme-v11-{study}-{'r2' if study=='systems' else 'r1'}/f_{round(t*60):04d}.png").convert('RGB').resize((960,540),Image.Resampling.BICUBIC));mae=float(np.abs(original.astype(float)-arr).mean());assert mae<7,(study,t,mae)
  checks.append({'study':study,'time':t,'sourceToEncodedMAE':mae});tiles.append((study,t,Image.fromarray(arr)))
for group,start in enumerate(range(0,len(tiles),12)):
 batch=tiles[start:start+12];sheet=Image.new('RGB',(1440,292*((len(batch)+2)//3)),'#111820');d=ImageDraw.Draw(sheet)
 for i,(name,t,im) in enumerate(batch):x=i%3*480;y=i//3*292;sheet.paste(im.resize((480,270)),(x,y));d.text((x+6,y+273),f'{name}: {t:.2f}',fill='white')
 sheet.save(out/f'contact-{group+1}.jpg')
edits=json.loads((root/'docs/worldme-v11/edit-decisions.json').read_text('utf-8'));joins=[]
for cut in edits['cuts']:
 for off in [0,cut['frames']-1]:
  a=frame('output/worldme-v11-full.mp4',(cut['startFrame']+off)/60);b=frame(cut['source'],(cut['sourceFrame']+off)/60);mae=float(np.abs(a.astype(float)-b).mean());assert mae<7,(cut,mae);joins.append({'frame':cut['startFrame']+off,'source':cut['name'],'mae':mae})
audio=[]
for t in [33.6,54.8,64,93.3,130.5,178.3,182,185.6]:
 def pcm(file):return np.frombuffer(run(['-ss',t,'-i',root/file,'-t','1.4','-vn','-ac','1','-ar','8000','-f','f32le','-']),'<f4')
 a=pcm('src/mv/versions/worldme-v8/full.wav');b=pcm('output/worldme-v11-full.mp4');n=min(len(a),len(b));corr=float(np.corrcoef(a[:n],b[:n])[0,1]);assert corr>.99,(t,corr);audio.append({'start':t,'correlation':corr})
report={'passed':True,'keyframes':checks,'joinFrames':joins,'audioChecks':audio,'maxSourceMAE':max(c['sourceToEncodedMAE'] for c in checks),'maxJoinMAE':max(c['mae'] for c in joins)}
(root/'docs/worldme-v11/encoded-qa.json').write_text(json.dumps(report,indent=2),'utf-8');print(json.dumps({'frames':len(checks),'joins':len(joins),'audio':audio,'maxSourceMAE':report['maxSourceMAE'],'maxJoinMAE':report['maxJoinMAE']},indent=2))
