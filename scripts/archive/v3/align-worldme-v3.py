"""Local SenseVoice CTC alignment; no external audio upload or package edits."""
import json
from pathlib import Path
import torch
import numpy as np
from funasr import AutoModel
torch.set_num_threads(6)
root=Path(__file__).resolve().parents[3]
model=AutoModel(model=str(Path.home()/'.cache/modelscope/models/iic--SenseVoiceSmall/snapshots/master'),device='cpu',disable_update=True)
print('Local model ready',flush=True)
saved={}
original=model.model.ctc.log_softmax
def capture(x):
    value=original(x)
    saved['emission']=value[0,4:].detach().cpu().numpy()
    return value
model.model.ctc.log_softmax=capture
res=model.generate(input=str(root/'output/lyric-alignment/analysis.wav'),language='en',use_itn=False,output_timestamp=True,batch_size_s=30)
(root/'output/lyric-alignment/asr-words.json').write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(res,ensure_ascii=True,indent=2),flush=True)
text='If I can If I can give you all the stimulations Then I can Then I can be your only satisfaction If I can make you happy I will run the execution Though we are trapped In this strange strange simulation'
tok=model.kwargs['tokenizer']
ids=tok.encode(text)
pieces=tok.text2tokens(text)
em=saved['emission']
np.savez_compressed(root/'output/lyric-alignment/ctc-emission.npz',emission=em.astype(np.float16))
# Standard CTC Viterbi, preserving token order while fitting the actual voice.
states=np.zeros(len(ids)*2+1,dtype=int);states[1::2]=ids
scores=np.full(len(states),-1e30);scores[0]=0
back=np.zeros((len(em),len(states)),np.int8)
for t,logp in enumerate(em):
    stay=scores.copy();one=np.r_[-1e30,scores[:-1]];two=np.r_[-1e30,-1e30,scores[:-2]]
    can_skip=(states!=0)&(states!=np.r_[0,0,states[:-2]])
    two[~can_skip]=-1e30
    candidates=np.stack([stay,one,two]);best=candidates.argmax(0)
    scores=candidates[best,np.arange(len(states))]+logp[states]
    back[t]=best
state=len(states)-1 if scores[-1]>scores[-2] else len(states)-2
path=[]
for t in range(len(em)-1,-1,-1):
    path.append(state);state-=int(back[t,state])
path=np.array(path[::-1])
words=[]
for j,piece in enumerate(pieces):
    positions=np.where(path==j*2+1)[0]
    if not len(positions):continue
    start=max(0,(int(positions[0])*60-30)/1000)
    end=(int(positions[-1])*60+30)/1000
    score=float(np.exp(em[positions,ids[j]].mean()))
    if piece.startswith('▁') or not words:
        words.append({'word':piece.replace('▁',''),'start':round(start+64.36,3),'end':round(end+64.36,3),'score':round(score,4)})
    else:
        words[-1]['word']+=piece;words[-1]['end']=round(end+64.36,3);words[-1]['score']=min(words[-1]['score'],round(score,4))
result={'sourceStart':64.36,'frameResolutionMs':60,'method':'SenseVoice CTC Viterbi against transcript','words':words}
(root/'output/lyric-alignment/forced-words.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result,indent=2),flush=True)
