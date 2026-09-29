from pathlib import Path
from PIL import Image, ImageDraw
import subprocess
root=Path(__file__).resolve().parents[3]
out=root/'output/v11-reference-study'; out.mkdir(parents=True,exist_ok=True)
ff=root/'node_modules/ffmpeg-static/ffmpeg.exe'
for name,start,end,step in [('limit',45.5,49.6,.5),('collapse',138.4,153,.8),('numbers',164,167,.25),('layers',167,175,.5)]:
    times=[];t=start
    while t<end: times.append(t);t+=step
    sheet=Image.new('RGB',(4*426,((len(times)+3)//4)*264),'#0c1118');d=ImageDraw.Draw(sheet)
    for i,t in enumerate(times):
        b=subprocess.check_output([str(ff),'-v','error','-ss',str(t),'-i',str(root/'.tools/ref/BV1SgaY64EG5.mp4'),'-frames:v','1','-vf','scale=426:240','-f','rawvideo','-pix_fmt','rgb24','-'])
        x=i%4*426;y=i//4*264;sheet.paste(Image.frombytes('RGB',(426,240),b),(x,y));d.text((x+5,y+242),f'{t:.2f}s',fill='white')
    sheet.save(out/f'{name}.jpg')
