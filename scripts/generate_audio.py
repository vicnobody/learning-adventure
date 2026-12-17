import json
import re
import subprocess
import tempfile
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from opencc import OpenCC
from mlx_audio.tts.utils import load_model

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_JS = ROOT_DIR / "data.js"
OUT_DIR = ROOT_DIR / "audio" / "cards"
REF_WAV = ROOT_DIR / "audio" / "samples" / "mom_15.wav"
REF_TEXT = "宝贝你看，桌上原本有十二块恐龙饼干，小狗偷偷吃掉几块，只剩下七块了。只要用减法十二减七，就知道小狗偷吃了五块喔！"
MODEL_ID = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit"

GRADE_ORDER = [f"g{i}" for i in range(1, 13)]
cc = OpenCC("t2s")


def load_problems_from_data_js() -> dict:
    js_code = (
        'const fs=require("fs"),vm=require("vm");'
        'const s={window:{}};vm.runInNewContext(fs.readFileSync(process.argv[1],"utf8"),s);'
        'process.stdout.write(JSON.stringify(s.window.APP_DATA.PROBLEMS));'
    )
    res = subprocess.run(
        ["node", "-e", js_code, str(DATA_JS)],
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(res.stdout)


def clean_for_tts(text: str) -> str:
    cleaned = re.sub(r"[\u2600-\u27BF\U0001F300-\U0001FAFF]", "", text)
    cleaned = cleaned.replace("｜", "，").replace("➔", "变成").strip()
    return cc.convert(cleaned)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    problems = load_problems_from_data_js()

    tasks = []
    for g in GRADE_ORDER:
        for idx, item in enumerate(problems.get(g, [])):
            spoken = item.get("spokenScript") or {}
            intro_txt = clean_for_tts(spoken.get("intro") or f"{item['title']}。{item['question']}")
            reveal_txt = clean_for_tts(spoken.get("reveal") or f"{item['answer']} 背后要学的是：{item['knowledge']}")
            tasks.append((f"{g}_{idx}_intro.m4a", intro_txt))
            tasks.append((f"{g}_{idx}_reveal.m4a", reveal_txt))

    pending = [
        (fn, txt)
        for fn, txt in tasks
        if not (OUT_DIR / fn).exists() or (OUT_DIR / fn).stat().st_size < 1000
    ]
    print(f"Total clips: {len(tasks)} | Existing: {len(tasks) - len(pending)} | To generate: {len(pending)}")
    if not pending:
        print("All clips are up to date!")
        return

    model = load_model(MODEL_ID)
    for i, (filename, text) in enumerate(pending, 1):
        t1 = time.time()
        out_m4a = OUT_DIR / filename
        results = list(
            model.generate(
                text=text,
                lang_code="chinese",
                ref_audio=str(REF_WAV),
                ref_text=REF_TEXT,
            )
        )
        if not results:
            continue
        audio = np.concatenate([np.array(r.audio, dtype=np.float32).squeeze() for r in results])
        sr = getattr(results[0], "sample_rate", None) or getattr(model, "sample_rate", 24000)

        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp_wav = Path(tmp.name)
        try:
            sf.write(str(tmp_wav), audio, sr, subtype="PCM_16")
            subprocess.run(
                ["afconvert", "-f", "m4af", "-d", "aac", str(tmp_wav), str(out_m4a)],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        finally:
            tmp_wav.unlink(missing_ok=True)

        print(f"[{i}/{len(pending)}] {filename} ({len(audio)/sr:.1f}s in {time.time()-t1:.1f}s)")


if __name__ == "__main__":
    main()
