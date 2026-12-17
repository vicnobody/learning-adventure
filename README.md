# 知識大冒險：從小一到高三的超能力地圖（108 課綱版）

專為台灣國小一年級小朋友與家長設計的互動式學習地圖，依照 **108 課綱** 呈現從小一到高三各科能解開的有趣真實問題、互動小實驗，以及溫柔媽媽聲線的 AI 語音講解。

## 使用的 AI 語音模型
- **模型**：`mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit`（跑在 Apple Silicon MLX 框架上）
- **聲音來源**：先以 `Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit` 生成 20 種候選媽媽聲線，鎖定 **#15 溫柔媽媽（`audio/samples/mom_15.wav`）** 後，再用 `Base` 聲音複製模式統一生成全站 **71 題 × 2 段 = 142 個 `.m4a` 音檔**（總大小約 6.4 MB）。
- **簡繁轉換**：送入語音模型前透過 `OpenCC (t2s)` 轉成簡體字以確保國語發音準確，網頁顯示則維持繁體中文。

## 後續如何更新內容與語音？
1. **只改文字或介面**（不改講解稿）：直接修改 `data.js`、`index.html`、`styles.css`、`visuals.js` 後 `git push`，GitHub Pages 會自動更新。
2. **修改或新增題目的語音講解**：
   - 更新 `data.js` 裡的 `spokenScript`（`intro` / `reveal`）。
   - 刪除要重生的 `.m4a`（例如 `rm audio/cards/g1_0_*.m4a`；若是新題目則不需刪除）。
   - 在本機 Mac 執行生成腳本（只會補生缺少或被刪除的音檔）：
     ```bash
     /Users/hsucw/.gemini/antigravity/scratch/qwen3-tts-mlx/.venv/bin/python scripts/generate_audio.py
     ```
   - `git add . && git commit -m "Update cards & audio" && git push`
