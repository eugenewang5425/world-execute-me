import json
from pathlib import Path
out=Path('src/mv/versions/worldme-v8')
names=[('opening','v8'),('geometry','v8'),('travel','v4'),('chorus','v7'),('biology','v7'),('identity','v8'),('emotion','v4'),('erasure','v8'),('executions','v8'),('reprise','v8'),('understand','v8'),('outro','v8')]
full=dict(sourceStart=0,duration=216.9,fps=60,bpm=130.1,words=[],lines=[],beats=[],blocks=[])
for name,v in names:
 q=json.loads(Path(f'src/mv/versions/worldme-{v}/{name}.json').read_text(encoding='utf-8-sig'));off=q['sourceStart'];base=len(full['words'])
 full['blocks'].append(dict(name=name,start=off,duration=q['duration']))
 for w in q['words']:
  w=w.copy()
  for k in ['time','end','ctcStart','ctcEnd']:
   if k in w:w[k]+=off
  full['words'].append(w)
 for l in q['lines']:
  l=l.copy();l.update(id=f"{name}-{l['id']}",start=l['start']+off,end=l['end']+off,firstWord=l['firstWord']+base,lastWord=l['lastWord']+base);full['lines'].append(l)
 full['beats']+= [b+off for b in q['beats']]
full['words'][-1]['end']=min(216.9,full['words'][-1]['ctcEnd']+.3)
full['lines'][-1]['end']=full['words'][-1]['end']
for start,end in [(19.52,34.2),(198.4,211.0)]:
 while start<end:full['beats'].append(round(start,4));start+=60/130.1
full['beats']=sorted(set(full['beats']))
full['timingNote']='CTC estimated word alignment; 60 ms model grid, 80 ms visual lead. Instrumental beats extended from measured 130.1 BPM grid. Continuous original soundtrack.'
(out/'full.json').write_text(json.dumps(full,ensure_ascii=False,indent=2),encoding='utf-8')
print(len(full['words']),len(full['lines']),full['words'][-1])
