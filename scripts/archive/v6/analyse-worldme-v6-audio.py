"""Local waveform features for the final-left electronic burst; no synthesis."""
from pathlib import Path
import json,wave
import numpy as np
from scipy.signal import stft,find_peaks
root=Path(__file__).resolve().parents[3]
target=root/'src/mv/versions/worldme-v6';target.mkdir(exist_ok=True)
with wave.open(str(root/'src/mv/versions/worldme-v4/emotion.wav'),'rb') as w:
    rate=w.getframerate();y=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,w.getnchannels()).mean(axis=1)/32768
f,t,z=stft(y,rate,nperseg=1024,noverlap=784,boundary='zeros')
s=np.abs(z);band=(f>=1800)&(f<=10500)
power=np.sqrt((s[band]**2).sum(axis=0));flux=np.maximum(np.diff(np.log1p(s[band]*60),axis=1,prepend=0),0).mean(axis=0)
mask=(t>=12.97)&(t<=14.23)
def normalize(v):
    lo,hi=np.percentile(v[mask],[8,95]);return np.clip((v-lo)/max(1e-9,hi-lo),0,1)
energy=normalize(power);attack=normalize(flux)
drive=np.clip(energy*.58+attack*.42,0,1)
idx,_=find_peaks(drive,distance=int(.055/(t[1]-t[0])),prominence=.12,height=.38)
pulses=[round(float(t[i]),4) for i in idx if mask[i]]
# Each inversion starts at a detected transient and has an energy-sized hold.
bursts=[{'time':p,'strength':round(float(np.interp(p,t,drive)),4),'width':round(.025+.036*float(np.interp(p,t,drive)),4)} for p in pulses]
data={'source':'src/mv/versions/worldme-v4/emotion.wav','sourceStart':108.55,'rate':200,'window':[12.97,14.23],
      'method':'1.8–10.5 kHz RMS + positive spectral flux, normalized in final-left window; visual transient estimate, not isolated synth stem.',
      'frames':[{'time':round(float(a),4),'energy':round(float(b),4),'attack':round(float(c),4),'drive':round(float(d),4)} for a,b,c,d in zip(t,energy,attack,drive)],'bursts':bursts}
(target/'electronic.json').write_text(json.dumps(data,indent=2),encoding='utf8')
print(json.dumps({'rate':200,'bursts':bursts,'lastLeft':12.97,'isolation':14.23}))
