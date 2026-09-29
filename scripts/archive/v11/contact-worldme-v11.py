from PIL import Image,ImageDraw
from pathlib import Path
root=Path(__file__).resolve().parents[3]/'output/v11-qa'
for folder in root.iterdir():
 if not folder.is_dir():continue
 files=sorted(folder.glob('*.png'),key=lambda p:float(p.stem[1:].replace('_','.')))
 if not files:continue
 out=Image.new('RGB',(480*3,292*((len(files)+2)//3)),'#151b24');d=ImageDraw.Draw(out)
 for i,p in enumerate(files):
  x=i%3*480;y=i//3*292;out.paste(Image.open(p).resize((480,270)),(x,y));d.text((x+8,y+273),p.stem,fill='white')
 out.save(root/f'{folder.name}.jpg')
