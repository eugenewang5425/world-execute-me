"""Deterministic synthetic learning records and audio drives for V10.

No human/private training data. The visible predictions and metrics share weights.
"""
from pathlib import Path
import json
import wave
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'src/mv/versions/worldme-v10'
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(47)
architecture = [2, 16, 16, 2]
weights = [rng.normal(0, .7, (a, b)) for a, b in zip(architecture, architecture[1:])]
biases = [np.zeros((1, b)) for b in architecture[1:]]
x = np.linspace(-.96, .96, 14)
test_x = np.linspace(-1, 1, 151)
features = lambda v: np.stack([v, v*v], axis=1)
target = lambda v: np.stack([.62*np.sin(v*3.4), .44*np.cos(v*4.2)], axis=1)
train_y = target(x) + rng.normal(0, .22, (len(x), 2))
X, V = features(x), features(test_x)
truth = target(test_x)
params = [v for pair in zip(weights, biases) for v in pair]
mom = [np.zeros_like(v) for v in params]
vel = [np.zeros_like(v) for v in params]

def forward(inputs):
    a1 = np.tanh(inputs @ weights[0] + biases[0])
    a2 = np.tanh(a1 @ weights[1] + biases[1])
    y = a2 @ weights[2] + biases[2]
    return a1, a2, y

def rounded(a):
    return np.round(a, 7).tolist()

states = []
for step in range(8001):
    a1, a2, pred = forward(X)
    delta = (pred-train_y)/len(x)
    dw2, db2 = a2.T @ delta, delta.sum(axis=0, keepdims=True)
    d2 = (delta @ weights[2].T) * (1-a2*a2)
    dw1, db1 = a1.T @ d2, d2.sum(axis=0, keepdims=True)
    d1 = (d2 @ weights[1].T) * (1-a1*a1)
    grads = [X.T @ d1, d1.sum(axis=0, keepdims=True), dw1, db1, dw2, db2]
    if step % 40 == 0 or (step <= 160 and step % 5 == 0):
        val = forward(V)[2]
        states.append(dict(step=step, train=float(np.mean((pred-train_y)**2)),
                           val=float(np.mean((val-truth)**2)),
                           gradNorm=float(np.sqrt(sum(np.sum(g*g) for g in grads))),
                           weights=[rounded(w) for w in weights], biases=[rounded(b[0]) for b in biases],
                           curve=rounded(val), trainPrediction=rounded(pred)))
    if step == 8000:
        break
    for i, (p, g) in enumerate(zip(params, grads)):
        mom[i] = .9*mom[i] + .1*g
        vel[i] = .999*vel[i] + .001*g*g
        p -= .008*(mom[i]/(1-.9**(step+1)))/(np.sqrt(vel[i]/(1-.999**(step+1)))+1e-8)

best = int(np.argmin([s['val'] for s in states]))
assert states[-1]['train'] < states[best]['train'] * .4
assert states[-1]['val'] > states[best]['val'] * 1.5
learning = dict(seed=47, synthetic=True, architecture=architecture, parameterCount=sum(p.size for p in params),
                lr=.008, optimizer='Adam', x=rounded(x), train=rounded(train_y),
                grid=rounded(test_x), truth=rounded(truth), bestIndex=best, states=states)
(OUT/'learning.json').write_text(json.dumps(learning, separators=(',',':')), encoding='utf8')

# Scalar recurrent network: h[k+1] = a*h[k], L=.5*h[T]^2.
# Same initial state and learning rate, compared with/without norm clipping.
a, h0, depth, lr, clip = 1.13, .25, 32, .006, 2.0
h = [h0*a**k for k in range(depth+1)]
adj = [h[-1]*a**(depth-k) for k in range(depth+1)]
contrib = [adj[k+1]*h[k] for k in range(depth)]
grad = sum(contrib)
clipped = np.clip(grad, -clip, clip)
new_a, safe_a = a-lr*grad, a-lr*clipped
loss = lambda value: .5*(h0*value**depth)**2
gradient = dict(model='scalar recurrent chain', equation='h[k+1] = a*h[k]', depth=depth,
                initialGain=a, h0=h0, learningRate=lr, clip=clip, h=h, adjoint=adj,
                contribution=contrib, gradNorm=abs(grad), safeGradient=float(clipped),
                safeGain=float(safe_a), unsafeGain=new_a, safeUpdate=float(-lr*clipped),
                unsafeUpdate=-lr*grad, lossBefore=loss(a), safeLoss=loss(safe_a), unsafeLoss=loss(new_a))
assert abs(gradient['unsafeUpdate']) > abs(gradient['safeUpdate'])*50
assert gradient['unsafeLoss'] > gradient['lossBefore']
(OUT/'gradient.json').write_text(json.dumps(gradient, indent=2), encoding='utf8')

with wave.open(str(ROOT/'src/mv/versions/worldme-v8/full.wav'),'rb') as f:
    rate, channels, width = f.getframerate(), f.getnchannels(), f.getsampwidth()
    raw = f.readframes(f.getnframes())
assert width == 2 and channels == 2
samples = np.frombuffer(raw,dtype='<i2').reshape(-1,channels).astype(np.float32).mean(axis=1)/32768
energy, high = [], []
window = np.hanning(2048)
freq = np.fft.rfftfreq(2048,1/rate)
for i in range(round(len(samples)/rate*60)):
    start = max(0,round(i*rate/60)-1024)
    chunk = samples[start:start+2048]
    chunk = np.pad(chunk,(0,2048-len(chunk)))
    spectrum = abs(np.fft.rfft(chunk*window))
    energy.append(float(np.sqrt(np.mean(chunk*chunk))))
    high.append(float(np.mean(spectrum[(freq>1500)&(freq<9000)])))
env = np.array(energy); high = np.array(high)
flux = np.maximum(0,high-np.roll(high,1)); flux[0]=0
normal = lambda v: np.clip(v/(np.percentile(v,95)+1e-8),0,1).round(4).tolist()
(OUT/'audio-drive.json').write_text(json.dumps(dict(fps=60,rms=normal(env),attack=normal(flux)),separators=(',',':')),encoding='utf8')
studies = {'sensation':(64.3,7.4),'collapse':(123.55,29.35),'learning':(182.3,3.85)}
for name,(start,duration) in studies.items():
    with wave.open(str(OUT/f'{name}.wav'),'wb') as f:
        f.setnchannels(channels);f.setsampwidth(width);f.setframerate(rate)
        f.writeframes(raw[round(start*rate)*channels*width:round((start+duration)*rate)*channels*width])
summary = dict(parameters=learning['parameterCount'], snapshots=len(states), bestStep=states[best]['step'],
               early={'train':states[best]['train'],'val':states[best]['val']},
               late={'train':states[-1]['train'],'val':states[-1]['val']}, gradient=gradient)
(OUT/'experiment-summary.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
print(json.dumps({k:v for k,v in summary.items() if k!='gradient'},indent=2))
print('gradient norm:',grad,'updates:',float(-lr*clipped),-lr*grad)
