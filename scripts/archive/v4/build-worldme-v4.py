"""Local-audio CTC word timing and independent percussion cues for three studies."""
from pathlib import Path
import json,subprocess,wave,sys
import numpy as np
import torch,librosa
from funasr import AutoModel
root=Path(__file__).resolve().parents[3]; out=root/'output/v4-alignment';out.mkdir(exist_ok=True)
target=root/'src/mv/versions/worldme-v4';target.mkdir(exist_ok=True)
ff=root/'node_modules/ffmpeg-static/ffmpeg.exe';source=root/'.tools/ref/BV1SgaY64EG5.mp4'
specs=[
 {'id':'travel','start':54.3,'duration':10.0,'lines':['So dizzy','So dizzy','Oh we can travel','To A D To B C','And we can unite','So deeply','So deeply']},
 {'id':'understand','start':182.3,'duration':11.5,'lines':["I've studied","I've studied how to properly love",'Question me','Question me I can answer all love','I know the algebraic expression of love']},
 {'id':'emotion','start':108.55,'duration':15.0,'lines':['If I can','If I can feel your vibrations','Then I can','Then I can finally be completion','Though you have left','You have left','You have left','You have left','You have left','You have left me in isolation']}
]
torch.set_num_threads(6)
model=AutoModel(model=str(Path.home()/'.cache/modelscope/models/iic--SenseVoiceSmall/snapshots/master'),device='cpu',disable_update=True)
saved={};original=model.model.ctc.log_softmax
def capture(x):
 v=original(x);saved['emission']=v[0,4:].detach().cpu().numpy();return v
model.model.ctc.log_softmax=capture
for spec in specs:
 if len(sys.argv)>1 and spec['id'] not in sys.argv[1:]:continue
 name=spec['id'];wavpath=out/f'{name}-selected.wav'
 subprocess.run([str(ff),'-y','-loglevel','error','-ss',str(spec['start']),'-i',str(source),'-t',str(spec['duration']),'-ar','16000','-ac','1',str(wavpath)],check=True)
 subprocess.run([str(ff),'-y','-loglevel','error','-ss',str(spec['start']),'-i',str(source),'-t',str(spec['duration']),'-ar','48000','-ac','2','-af',f"afade=t=in:d=0.012,afade=t=out:st={spec['duration']-.12}:d=0.12",str(target/f'{name}.wav')],check=True)
 res=model.generate(input=str(wavpath),language='en',use_itn=False,output_timestamp=True,batch_size_s=30)
 (out/f'{name}-selected-asr.json').write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf8')
 transcript=' '.join(spec['lines']);tok=model.kwargs['tokenizer'];ids=tok.encode(transcript);pieces=tok.text2tokens(transcript);em=saved['emission']
 states=np.zeros(len(ids)*2+1,dtype=int);states[1::2]=ids;scores=np.full(len(states),-1e30);scores[0]=0;back=np.zeros((len(em),len(states)),np.int8)
 for t,logp in enumerate(em):
  one=np.r_[-1e30,scores[:-1]];two=np.r_[-1e30,-1e30,scores[:-2]];two[~((states!=0)&(states!=np.r_[0,0,states[:-2]]))]=-1e30
  candidates=np.stack([scores.copy(),one,two]);best=candidates.argmax(0);scores=candidates[best,np.arange(len(states))]+logp[states];back[t]=best
 state=len(states)-1 if scores[-1]>scores[-2] else len(states)-2;path=[]
 for t in range(len(em)-1,-1,-1):path.append(state);state-=int(back[t,state])
 path=np.array(path[::-1]);words=[]
 for j,piece in enumerate(pieces):
  pos=np.where(path==j*2+1)[0]
  if not len(pos):continue
  start=max(0,(int(pos[0])*60-30)/1000);end=(int(pos[-1])*60+30)/1000;score=float(np.exp(em[pos,ids[j]].mean()))
  if piece.startswith('▁') or not words:words.append({'word':piece.replace('▁',''),'ctcStart':start,'ctcEnd':end,'confidence':round(score,4)})
  else:words[-1]['word']+=piece;words[-1]['ctcEnd']=end;words[-1]['confidence']=min(words[-1]['confidence'],round(score,4))
 (out/f'{name}-forced.json').write_text(json.dumps({'sourceStart':spec['start'],'words':words},indent=2),encoding='utf8')
 # 80 ms lead offsets CTC emission lag, preserving relative acoustic intervals.
 for i,w in enumerate(words):w['time']=round(max(0,w['ctcStart']-.08),3)
 for i,w in enumerate(words):w['end']=words[i+1]['time'] if i+1<len(words) else spec['duration']
 lines=[];offset=0
 for j,s in enumerate(spec['lines']):
  count=len(s.split());chosen=words[offset:offset+count]
  if len(chosen)!=count:raise RuntimeError(f'{name}: tokenizer grouping mismatch')
  lines.append({'id':j,'text':s,'firstWord':offset,'lastWord':offset+count,'start':chosen[0]['time'],'end':chosen[-1]['end']});offset+=count
 if offset!=len(words):raise RuntimeError(f'{name}: word count mismatch {offset} != {len(words)}')
 with wave.open(str(wavpath)) as f:sr=f.getframerate();y=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(float)/32768
 hop=128;S=np.abs(librosa.stft(y,n_fft=1024,hop_length=hop));_,P=librosa.decompose.hpss(S,kernel_size=21)
 onset=np.maximum(np.diff(np.log1p(P*20),axis=1),0).mean(axis=0);onset/=onset.max()+1e-8;times=(np.arange(len(onset))+.5)*hop/sr
 best=(-1,0);bpm=130.1;period=60/bpm
 for phase in np.arange(0,period,.002):
  grid=np.arange(phase,spec['duration'],period);score=np.interp(grid,times,onset).mean()
  if score>best[0]:best=(score,float(phase))
 beats=[round(x,4) for x in np.arange(best[1],spec['duration'],period)]
 data={**spec,'sourceStart':spec['start'],'fps':60,'bpm':bpm,'beats':beats,'lines':lines,'words':words,'timingNote':'Local SenseVoice CTC, 60 ms resolution, 80 ms emission lead; singing onset estimates, no human listening certification.'}
 (target/f'{name}.json').write_text(json.dumps(data,indent=2),encoding='utf8')
 print(name,json.dumps([{'i':i,'w':w['word'],'t':w['time']} for i,w in enumerate(words)]),flush=True)
