"""Build reviewed vocal cues and an independently measured percussion grid."""
from pathlib import Path
import json, wave
import numpy as np
import librosa
root=Path(__file__).resolve().parents[3]
target=root/'src/mv/versions/worldme-v3';target.mkdir(exist_ok=True)
raw=json.loads((root/'output/lyric-alignment/forced-words.json').read_text())
SOURCE=64.30
# Long whole-word CTC tokens can emit late. This onset was corrected using the
# recognizer's 'so'/'special' peaks plus the reference's lyric transition.
overrides={'stimulations':67.07,'satisfaction':70.74,'execution':74.43,'simulation':78.20}
words=[]
for i,w in enumerate(raw['words']):
    start=overrides.get(w['word'],w['start']-.08)
    if i==0:start=64.37
    words.append({'word':w['word'],'sourceTime':round(start,3),'time':round(start-SOURCE,3),'ctcTime':w['start'],'confidence':w['score'],'review': 'keyword onset correction' if w['word'] in overrides else 'CTC emission minus 80 ms onset lead'})
for i,w in enumerate(words):w['end']=words[i+1]['time'] if i+1<len(words) else 14.8
phrases=[(0,3,'if_a'),(3,10,'give'),(10,11,'stimulations'),(11,14,'then_a'),(14,20,'only'),(20,21,'satisfaction'),(21,27,'happy'),(27,31,'run'),(31,32,'execution'),(32,36,'trapped'),(36,40,'strange'),(40,41,'simulation')]
lines=[]
for a,b,name in phrases:
    chosen=words[a:b]
    lines.append({'id':name,'start':chosen[0]['time'],'end':chosen[-1]['end'],'firstWord':a,'lastWord':b,'text':' '.join(w['word'] for w in chosen)})
with wave.open(str(root/'output/lyric-alignment/analysis.wav')) as wav:
    sr=wav.getframerate();y=np.frombuffer(wav.readframes(wav.getnframes()),dtype='<i2').astype(float)/32768
hop=128
S=np.abs(librosa.stft(y,n_fft=1024,hop_length=hop))
_,P=librosa.decompose.hpss(S,kernel_size=21)
onset=np.maximum(np.diff(np.log1p(P*20),axis=1),0).mean(axis=0)
onset=(onset-onset.min())/(onset.max()-onset.min()+1e-9)
times=(np.arange(len(onset))+.5)*hop/sr
best=(-1,None,None)
# Limit phase to the observed first transient, but measure tempo from all beats.
for bpm in np.arange(128.,132.001,.025):
    period=60/bpm
    for phase in np.arange(-.03,.121,.004):
        grid=phase+np.arange(33)*period
        vals=np.interp(grid,times,onset,left=0,right=0)
        score=vals.mean()
        if score>best[0]:best=(score,float(bpm),float(phase))
_,bpm,phase=best
beats=[round(phase+64.36-SOURCE+n*60/bpm,4) for n in range(33) if 0<=phase+64.36-SOURCE+n*60/bpm<14.8]
data={'sourceStart':SOURCE,'duration':14.8,'fps':60,'alignmentResolutionMs':60,'alignmentNote':'CTC-derived vocal onset estimates; corrected long keywords. Not human listening certified.','tempoMethod':'HPSS percussive spectral flux grid fit, 128-132 BPM search','bpm':round(bpm,3),'beats':beats,'words':words,'lines':lines}
(target/'cues.json').write_text(json.dumps(data,indent=2),encoding='utf-8')
print(json.dumps({'bpm':data['bpm'],'firstBeats':beats[:6],'keywords':[{k:w[k] for k in ('word','sourceTime','time')} for w in words if w['word'] in overrides]},indent=2))
