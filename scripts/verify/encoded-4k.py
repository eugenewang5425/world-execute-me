"""Verify the UHD export, source resolution, edit joins and continuous audio."""
from pathlib import Path
import json, re, subprocess, hashlib
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
DOC = ROOT / 'docs/worldme-v13/4k'
OUT = ROOT / 'output/v13-4k'
FF = ROOT / 'node_modules/ffmpeg-static/ffmpeg.exe'
FULL = ROOT / 'output/worldme-v13-full-4k.mp4'
def read(p): return json.loads(p.read_text(encoding='utf-8'))
def run(args): return subprocess.check_output([str(FF), '-v', 'error', *map(str, args)])
def frame(file, number):
    data = run(['-ss', f'{number/60:.9f}', '-i', file, '-frames:v', '1', '-vf',
                'scale=960:540', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'])
    return np.frombuffer(data, np.uint8).reshape(540, 960, 3)
def mae(a,b): return float(np.abs(a.astype(float)-b.astype(float)).mean())

render = read(DOC/'render-report.json')
qa = read(DOC/'native-qa.json')['qa']
assert render['decode'] == 'passed' and not render['errors']
native = [r for r in qa if r['scale']==2]
for row in native:
    assert row['width']==3840 and row['height']==2160
    assert '5070' in row['renderer']
    for surface in row['surfaces']:
        assert surface['width']==surface['logicalWidth']*2
        assert surface['height']==surface['logicalHeight']*2
        if surface.get('type','').startswith('webgl'):
            assert surface['drawingBufferWidth']==3840 and surface['drawingBufferHeight']==2160

regression=[]
for row in [r for r in qa if r['scale']==1]:
    revision='r2' if row['film']=='worldme-v11-systems' else 'r1'
    old=ROOT/f"frames-{row['film']}-{revision}/f_{row['sourceFrame']:04d}.png"
    if not old.exists(): continue
    a=np.array(Image.open(old).convert('RGB'))
    b=np.array(Image.open(row['file']).convert('RGB'))
    error=mae(a,b)
    assert error<.01,(row['film'],row['sourceFrame'],error)
    regression.append({'film':row['film'],'frame':row['sourceFrame'],'meanPixelError':error})

keyframes=[]; tiles=[]
for row in native:
    f=row['globalFrame'];cut=next(c for c in render['reports'] if c['startFrame']<=f<c['startFrame']+c['frames'])
    # Apply the original inherited-shot post effects at the exact local frame.
    filt=cut['postFilter'];offset=f-cut['startFrame']
    if filt:
        filt=re.sub(r'\bon\b',f'(on+{offset})',filt)
        filt=re.sub(r'\bn\b',f'(n+{offset})',filt)+','
    raw=run(['-i',row['file'],'-frames:v','1','-vf',filt+'scale=960:540',
             '-pix_fmt','rgb24','-f','rawvideo','-'])
    reference=np.frombuffer(raw,np.uint8).reshape(540,960,3)
    encoded=frame(FULL,f);error=mae(reference,encoded)
    assert error<7,(f,error)
    keyframes.append({'frame':f,'sourceToEncodedMAE':error})
    tiles.append((f,Image.fromarray(encoded)))
    print(f'Encoded QA {f}/13014: MAE {error:.3f}',flush=True)

joins=[]
for cut in render['reports']:
    for offset in [0,cut['frames']-1]:
        f=cut['startFrame']+offset
        error=mae(frame(FULL,f),frame(cut['file'],offset))
        assert error==0,(f,error)
        joins.append({'frame':f,'mae':error})
audio=[]
for t in [0,34,54.1,127.1,130.8,152.7,166.8,185.9,211.1]:
    def pcm(file): return np.frombuffer(run(['-ss',t,'-i',file,'-t','1.4','-vn',
                                            '-ac','1','-ar','8000','-f','f32le','-']),'<f4')
    a,b=pcm(ROOT/'src/mv/versions/worldme-v8/full.wav'),pcm(FULL);n=min(len(a),len(b))
    if float(np.std(a[:n]))<1e-8:
        peak=float(np.max(np.abs(b[:n])));assert peak<1e-5,(t,peak)
        audio.append({'start':t,'silent':True,'encodedPeak':peak})
    else:
        corr=float(np.corrcoef(a[:n],b[:n])[0,1]);assert corr>.99,(t,corr)
        audio.append({'start':t,'correlation':corr})
for start in range(0,len(tiles),12):
    sheet=Image.new('RGB',(1920,900),'#11171e');draw=ImageDraw.Draw(sheet)
    for i,(f,im) in enumerate(tiles[start:start+12]):
        x=i%4*480;y=i//4*300;sheet.paste(im.resize((480,270)),(x,y))
        draw.text((x+10,y+278),f'{f/60:.2f}s / UHD export / {f}',fill='white')
    sheet.save(OUT/f'encoded-contact-{start//12}.jpg',quality=93)
digest=hashlib.file_digest(FULL.open('rb'),'sha256').hexdigest()
report={'passed':True,'file':str(FULL),'sha256':digest,'native4kSamples':len(native),
        'hdRegression':regression,'encodedKeyframes':keyframes,'joins':joins,'audio':audio,
        'maxSourceMAE':max(r['sourceToEncodedMAE'] for r in keyframes),
        'maxJoinMAE':max(r['mae'] for r in joins),'audioMinCorrelation':min(r['correlation'] for r in audio if 'correlation' in r)}
(DOC/'verification.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k not in ['hdRegression','encodedKeyframes','joins','audio']},indent=2))
