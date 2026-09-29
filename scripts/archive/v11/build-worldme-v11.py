"""Local soundtrack cuts, glyph particles and a reproducible float32 failure trace."""
from pathlib import Path
import json,wave
import numpy as np
from PIL import Image,ImageFont,ImageDraw
root=Path(__file__).resolve().parents[3];out=root/'src/mv/versions/worldme-v11';out.mkdir(exist_ok=True)
ranges={'opening':(0,2052),'geometry':(2052,1272),'sensation':(3858,444),'roles':(5634,879),'systems':(7860,2870),'learning':(10938,231)}
with wave.open(str(root/'src/mv/versions/worldme-v8/full.wav'),'rb') as w:
    params=w.getparams();sound=w.readframes(w.getnframes())
stride=params.nchannels*params.sampwidth
for name,(start,length) in ranges.items():
    a=round(start/60*params.framerate);b=round((start+length)/60*params.framerate)
    with wave.open(str(out/f'{name}.wav'),'wb') as w:w.setparams(params);w.writeframes(sound[a*stride:b*stride])
im=Image.new('L',(780,260));d=ImageDraw.Draw(im);font=ImageFont.truetype('C:/Windows/Fonts/consolab.ttf',236);d.text((12,-20),'LOVE',font=font,fill=255)
pts=[]
for y in range(0,260,5):
    for x in range(0,780,5):
        if im.getpixel((x,y))>128:pts.append([round((x-310)/100,3),round((125-y)/100,3)])
# These are actual optimized coordinate parameters, not an MLP prediction.
# x[k+1] = x[k] - .12*(x[k]-target), i.e. GD on sum squared distances / 2.
rng=np.random.default_rng(110);target=np.array(pts);initial=target+rng.normal(0,2.1,target.shape)
states=[];p=initial.copy()
for epoch in range(81):
    states.append({'epoch':epoch,'loss':float(np.mean((p-target)**2)),'residual':float(.88**epoch)})
    p-=.12*(p-target)
(out/'targets.json').write_text(json.dumps({'target':pts,'initial':initial.round(5).tolist(),'optimizer':'coordinate gradient descent','lr':.12,'states':states}),encoding='utf-8')
trace=[];a=np.float32(1.13)
with np.errstate(over='ignore',invalid='ignore'):
    for epoch in range(5):
        h=np.float32(.25);dh=np.float32(0)
        for k in range(32):dh=h+a*dh;h=a*h
        loss=np.float32(h*h/2);grad=np.float32(h*dh)
        encode=lambda x:float(x) if np.isfinite(x) else str(x)
        trace.append({'epoch':epoch,'a':encode(a),'loss':encode(loss),'gradient':encode(grad)})
        a=np.float32(a-np.float32(.006)*grad)
(out/'overflow.json').write_text(json.dumps({'dtype':'float32','unroll':32,'lr':.006,'trace':trace},indent=2),encoding='utf-8')
print(json.dumps({'particles':len(pts),'initialLoss':states[0]['loss'],'finalLoss':states[-1]['loss'],'overflow':trace},indent=2))
