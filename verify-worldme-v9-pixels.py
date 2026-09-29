"""Decode every delivery frame and catch missing/low-contrast subtitle composites.

This pixel-range sentinel does not claim to judge scene quality or lyric accuracy.
"""
import json
import subprocess
from pathlib import Path
import numpy as np

results = []
for study in ['geometry', 'execution', 'love', 'studies']:
    raw = subprocess.run([
        'node_modules/ffmpeg-static/ffmpeg.exe', '-v', 'error',
        '-i', f'output/worldme-v9-{study}.mp4',
        '-vf', 'scale=480:270,crop=210:15:15:242,format=gray',
        '-f', 'rawvideo', '-'
    ], capture_output=True, check=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, 15 * 210)
    ranges = frames.max(axis=1).astype(int) - frames.min(axis=1)
    bad = np.where(ranges < 50)[0].tolist()
    results.append(dict(study=study, frames=len(frames),
                        lowContrastSubtitleFrames=bad,
                        minimumPixelRange=int(ranges.min())))
Path('output/worldme-v9-pixel-qa.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
print(json.dumps(results))
assert not any(r['lowContrastSubtitleFrames'] for r in results), 'Missing or low-contrast subtitle composite'
