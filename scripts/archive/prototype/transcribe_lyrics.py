# -*- coding: utf-8 -*-
"""transcribe_lyrics.py —— SenseVoice 转录 world.execute(me); 音轨，输出逐句+时间戳。"""
import json
from funasr import AutoModel

model = AutoModel(
    model="iic/SenseVoiceSmall",
    vad_model="fsmn-vad",
    vad_kwargs={"max_single_segment_time": 8000},
    device="cpu",
    disable_update=True,
)

res = model.generate(
    input=r"./.tools/ref/song.wav",
    cache={},
    language="auto",
    use_itn=True,
    batch_size_s=60,
    merge_vad=True,
    merge_length_s=12,
)

out = []
for r in res:
    text = r.get("text", "")
    sents = r.get("sentence_info")
    if sents:
        for s in sents:
            out.append({"start": round(s["start"] / 1000, 2), "end": round(s["end"] / 1000, 2), "text": s["text"]})
    else:
        out.append({"start": 0, "end": None, "text": text})

json.dump(out, open(r"./docs/worldme-lyrics-raw.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False, indent=1)[:4000])
