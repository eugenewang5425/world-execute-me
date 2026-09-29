"""Reuse the local, deterministic CTC pipeline for the adjacent new chapters."""
from pathlib import Path
import re
base=(Path(__file__).resolve().parents[3]/'scripts/archive/v4/build-worldme-v4.py').read_text(encoding='utf8')
specs=[
 {'id':'chorus','start':64.3,'duration':14.5,'lines':['If I can','If I can give you all the stimulations','Then I can','Then I can be your only satisfaction','If I can make you happy','I will run the execution',"Though we're trapped",'In this strange strange simulation']},
 {'id':'biology','start':78.8,'duration':7.5,'lines':["If I'm an eggplant",'Then I will give you my nutrients',"If I'm a tomato",'Then I will give you antioxidants']}
]
base=base.replace("out=root/'output/v4-alignment'","out=root/'output/v7-alignment'").replace("target=root/'src/mv/versions/worldme-v4'","target=root/'src/mv/versions/worldme-v7'")
base=re.sub(r'specs=\[.*?\]\ntorch.set_num_threads', 'specs='+repr(specs)+'\ntorch.set_num_threads',base,flags=re.S)
exec(compile(base,str(Path(__file__)), 'exec'))
