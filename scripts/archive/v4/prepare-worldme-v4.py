from pathlib import Path
import subprocess,json
from PIL import Image,ImageDraw,ImageFont
import torch
from funasr import AutoModel
root=Path(__file__).resolve().parents[3]
out=root/'output/v4-alignment';out.mkdir(exist_ok=True)
ff=root/'node_modules/ffmpeg-static/ffmpeg.exe'
source=root/'.tools/ref/BV1SgaY64EG5.mp4'
windows=[('travel',52,13),('understand',181,20),('emotion',111,20)]
for name,start,duration in windows:
    subprocess.run([str(ff),'-y','-loglevel','error','-ss',str(start),'-i',str(source),'-t',str(duration),'-ar','16000','-ac','1',str(out/f'{name}.wav')],check=True)
    subprocess.run([str(ff),'-y','-loglevel','error','-ss',str(start),'-i',str(source),'-t',str(duration),'-vf','fps=1,crop=852:108:0:372',str(out/f'{name}-%02d.png')],check=True)
    sheet=Image.new('RGB',(952,duration*116),'#191919');d=ImageDraw.Draw(sheet)
    for j in range(duration):
        im=Image.open(out/f'{name}-{j+1:02}.png');sheet.paste(im,(100,j*116));d.text((8,j*116+40),f'{start+j:.1f}s',fill='white')
    sheet.save(out/f'{name}-captions.jpg')
torch.set_num_threads(6)
model=AutoModel(model=str(Path.home()/'.cache/modelscope/models/iic--SenseVoiceSmall/snapshots/master'),device='cpu',disable_update=True)
for name,start,duration in windows:
    res=model.generate(input=str(out/f'{name}.wav'),language='en',use_itn=False,output_timestamp=True,batch_size_s=30)
    (out/f'{name}-asr.json').write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf8')
    print(name,start,json.dumps(res,ensure_ascii=True),flush=True)
