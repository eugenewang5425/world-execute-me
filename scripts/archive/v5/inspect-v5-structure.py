from pathlib import Path
import subprocess
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[3];out=root/'output/v5-structure';out.mkdir(exist_ok=True)
ff=root/'node_modules/ffmpeg-static/ffmpeg.exe';src=root/'.tools/ref/BV1SgaY64EG5.mp4'
font=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',19)
for part,(start,end) in enumerate([(0,54),(64,109),(123,183),(193,217)],1):
 duration=end-start;n=(duration+1)//2
 subprocess.run([str(ff),'-hide_banner','-loglevel','error','-y','-ss',str(start),'-i',str(src),'-t',str(duration),'-vf','fps=1/2,crop=852:110:0:370',str(out/f'p{part}-%02d.png')],check=True)
 paths=sorted(out.glob(f'p{part}-*.png'));rows=(len(paths)+1)//2
 sheet=Image.new('RGB',(1904,rows*120),'#141414');d=ImageDraw.Draw(sheet)
 for i,path in enumerate(paths):
  x=(i%2)*952;y=(i//2)*120;sheet.paste(Image.open(path),(x+100,y));d.text((x+6,y+36),f'{start+i*2:05.1f}s',font=font,fill='#ffff66')
 sheet.save(out/f'part-{part}.jpg')
print(out)
