"""Check actual encoded pictures, joins and continuous original audio."""
from pathlib import Path
import json, subprocess
import numpy as np
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[3]
FF=ROOT/'node_modules/ffmpeg-static/ffmpeg.exe'
OUT=ROOT/'output/v10-encoded'
OUT.mkdir(parents=True,exist_ok=True)

def run(args):
    return subprocess.run([str(FF),'-v','error',*map(str,args)],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE).stdout

def frame(file,t):
    raw=run(['-ss',f'{t:.8f}','-i',ROOT/file,'-frames:v','1','-vf','scale=960:540','-pix_fmt','rgb24','-f','rawvideo','pipe:1'])
    return np.frombuffer(raw,np.uint8).reshape(540,960,3)

shots={'sensation':[.3,1.7,2.5,3.3,5.5,7.1],
       'collapse':[.4,2.8,4.3,6.7,11.1,17.5,20.8,23.9,26,29.1],
       'learning':[.3,1.4,2.4,3.5]}
tile=Image.new('RGB',(1440,300*7),'#171c23')
draw=ImageDraw.Draw(tile)
comparisons=[]
index=0
for study,times in shots.items():
    for t in times:
        arr=frame(f'output/worldme-v10-{study}.mp4',t)
        im=Image.fromarray(arr);im.save(OUT/f'{study}-{t:.2f}.png')
        source=ROOT/f'frames-worldme-v10-{study}-r1/f_{round(t*60):04d}.png'
        original=np.array(Image.open(source).convert('RGB').resize((960,540),Image.Resampling.BICUBIC))
        mae=float(np.mean(np.abs(original.astype(float)-arr)))
        assert mae<7,(study,t,mae)
        comparisons.append(dict(study=study,t=t,sourceToEncodedMAE=mae))
        x=(index%3)*480;y=(index//3)*300
        tile.paste(im.resize((480,270)),(x,y));draw.text((x+10,y+277),f'{study}  {t:.2f}s',fill='white');index+=1
tile.crop((0,0,1440,((index+2)//3)*300)).save(OUT/'contact.png')

# Compare each integrated replacement against the same local source frame.
joins=[]
for global_t,source,local_t in [(34.2,'v9-geometry',0),(64.3,'v10-sensation',0),(71.68333333,'v10-sensation',7.38333333),
                             (123.55,'v10-collapse',0),(152.88333333,'v10-collapse',29.33333333),
                             (152.9,'v9-execution',0),(182.3,'v10-learning',0),(186.15,'v9-love',3.85)]:
    whole=frame('output/worldme-v10-full.mp4',global_t)
    src=frame(f'output/worldme-{source}.mp4',local_t)
    mae=float(np.mean(np.abs(whole.astype(float)-src)))
    assert mae<7,(global_t,source,mae)
    joins.append(dict(songTime=global_t,source=source,sourceTime=local_t,encodedJoinMAE=mae))

audio=[]
for t in [63.5,122.8,181.8]:
    def pcm(file):
        raw=run(['-ss',t,'-i',ROOT/file,'-t','3','-vn','-ac','1','-ar','8000','-f','f32le','pipe:1'])
        return np.frombuffer(raw,'<f4')
    original=pcm('src/mv/versions/worldme-v8/full.wav');encoded=pcm('output/worldme-v10-full.mp4')
    n=min(len(original),len(encoded));corr=float(np.corrcoef(original[:n],encoded[:n])[0,1])
    assert corr>.99,(t,corr)
    audio.append(dict(start=t,seconds=3,correlation=corr))
report=dict(passed=True,keyframes=comparisons,joins=joins,audioBoundaryChecks=audio,
            maxSourceMAE=max(v['sourceToEncodedMAE'] for v in comparisons),maxJoinMAE=max(v['encodedJoinMAE'] for v in joins))
(OUT/'qa.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps({k:v for k,v in report.items() if k not in ['keyframes','joins']},indent=2))
