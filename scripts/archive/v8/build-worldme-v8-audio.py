"""CTC-align transcribed lyric blocks against the user's local audio."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[3]
source=json.loads((root/'output/v8-alignment/source-lines.json').read_text(encoding='utf8'))
groups=[('opening',0,19.4,0,11),('geometry',34.2,20.1,11,26),('identity',86.3,22.25,49,63),('erasure',123.55,14.85,76,85),('executions',138.4,28.6,85,104),('reprise',167,15.3,104,115),('understand',182.3,15.9,115,127),('outro',198.2,18.7,127,128)]
specs=[]
for name,start,duration,a,b in groups:
 lines=[]
 for raw in source[a:b]:
  line=raw.replace('LO-O-OVE','love')
  if raw.isupper() and raw not in ['EXECUTION','EIN','DOS','TROIS','NE','FEM','LIU'] and lines:
   lines[-1]+=' '+line.lower()
  else:lines.append(line if not line.isupper() else line.capitalize())
 specs.append(dict(id=name,start=start,duration=duration,lines=lines))
base=(root/'scripts/archive/v4/build-worldme-v4.py').read_text(encoding='utf8')
base=base.replace("out=root/'output/v4-alignment'","out=root/'output/v8-alignment'").replace("target=root/'src/mv/versions/worldme-v4'","target=root/'src/mv/versions/worldme-v8'")
base=re.sub(r'specs=\[.*?\]\ntorch.set_num_threads','specs='+repr(specs)+'\ntorch.set_num_threads',base,flags=re.S)
base=base[:base.rfind(' print(name,')]+""" print(name, json.dumps({'lines':len(lines),'words':len(words),'first':words[0]['time'],'last':words[-1]['time']}),flush=True)
"""
exec(compile(base,str(Path(__file__)), 'exec'))
