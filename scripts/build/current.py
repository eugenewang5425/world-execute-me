from pathlib import Path
import json,wave,math
import numpy as np
root=Path(__file__).resolve().parents[2];dst=root/'src/mv/versions/worldme-v13';dst.mkdir(exist_ok=True)
ranges=[('opening',0,2052),('geometry',2052,1206),('training',7638,222),('execution',9174,846),('love',11169,1845)]
with wave.open(str(root/'src/mv/versions/worldme-v8/full.wav'),'rb') as f:params=f.getparams();data=f.readframes(f.getnframes())
assert params.framerate==48000 and params.sampwidth==2 and params.nchannels==2
for name,start,count in ranges:
 with wave.open(str(dst/f'{name}.wav'),'wb') as f:f.setparams(params);f.writeframes(data[start*800*4:(start+count)*800*4])
cues=json.loads((root/'src/mv/versions/worldme-v8/full.json').read_text('utf-8'));words=cues['words'];norm=[w['word'].lower() for w in words]
phrases=['so dizzy','so deeply','if i can','then i can','you have left','the trance','strange','then maybe','execution',"i've studied",'question me','trapped']
hits={}
for phrase in phrases:
 bits=phrase.split();found=[i for i in range(len(words)-len(bits)+1) if norm[i:i+len(bits)]==bits]
 if len(found)<2:continue
 for i in found:
  for j in range(len(bits)):
   w=words[i+j];frame=round(w['time']*60);amp=1 if phrase in ['question me','execution'] else .72
   hits[frame]={'frame':frame,'duration':15 if phrase=='question me' else 12,'gain':amp,'word':w['word'],'phrase':phrase}
mono=np.frombuffer(data,dtype='<i2').reshape(-1,2).mean(axis=1)/32768
glitch=[];windows=[]
for w in words:
 if w['word'].lower()!='love':continue
 a=round(w['time']*60);b=round(w['end']*60);energy=[]
 for frame in range(a,b):
  signal=mono[frame*800:frame*800+2048];signal=np.pad(signal,(0,max(0,2048-len(signal))))[:2048];spec=np.abs(np.fft.rfft(signal*np.hanning(2048)));freq=np.fft.rfftfreq(2048,1/48000);energy.append(float(np.linalg.norm(spec[(freq>1800)&(freq<10000)])))
 e=np.array(energy);e=(e-e.min())/(np.ptp(e)+1e-9);f=a;on=True
 while f<b:
  width=2+round((1-e[min(f-a,len(e)-1)])*2);end=min(b,f+width)
  if on:glitch.append([f,end])
  on=not on;f=end
 windows.append({'startFrame':a,'endFrame':b,'word':w['word'],'highBandPeak':float(max(energy))})
manifest={'fps':60,'shake':sorted(hits.values(),key=lambda h:h['frame']),'inversions':glitch,'loveWindows':windows,'method':'Repeated lyric onsets drive decaying impulses. Love inversion dwell is 2-4 frames from mixed-audio 1.8-10kHz energy, not an isolated synth stem.','patchedRanges':[[a,a+n] for _,a,n in ranges]}
(dst/'effects.json').write_text(json.dumps(manifest,indent=2),'utf-8')
print(f'6171 new frames; {len(hits)} word impulses; {len(glitch)} inversion intervals in {len(windows)} love windows')
