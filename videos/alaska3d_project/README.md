# Alaska 3D — Blender loyihasi

## 4K'da render qilish (GPU bilan)
1. Blender 4.2+ ni o'rnating va `alaska3d.blend` faylini oching.
2. Render Properties → Device: **GPU Compute**. Samples: 64–128 (Denoise yoqilgan).
3. Output Properties → Resolution: **2160 × 3840**, 100%.
4. Output papkasini tanlang → Render → **Render Animation** (Ctrl+F12).
5. Tayyor kadrlarni montaj dasturida (CapCut/Premiere) `mix.wav` ovozi bilan birlashtiring va subtitr qo'shing.

`build.py` — sahnani noldan qurib beradigan skript (`timing.json`, teksturalar va shriftlar shu papkada bo'lishi kerak).
