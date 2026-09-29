"""Cut original PCM audio at integer video frame boundaries, without resampling."""
from pathlib import Path
import wave
root=Path(__file__).resolve().parents[3];dst=root/'src/mv/versions/worldme-v12';dst.mkdir(exist_ok=True)
with wave.open(str(root/'src/mv/versions/worldme-v8/full.wav'),'rb') as w:
    params=w.getparams();data=w.readframes(w.getnframes())
assert params.framerate%60==0
stride=params.nchannels*params.sampwidth;samples_per_frame=params.framerate//60
for name,start,count in [('opening',0,2052),('boundary',8712,462),('ending',11892,1122)]:
    a=start*samples_per_frame*stride;b=(start+count)*samples_per_frame*stride
    with wave.open(str(dst/f'{name}.wav'),'wb') as w:w.setparams(params);w.writeframes(data[a:b])
print('V12 PCM clips ready: 3636 frames / 60.6 s')
