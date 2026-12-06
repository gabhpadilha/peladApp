# 2026-12-lancamento-insignias

Trailer de lançamento das insígnias (45 s, 1080 × 1920, com som). Design: `docs/superpowers/specs/2026-12-06-video-lancamento-insignias-design.md`.

1. Imagem: `node scripts/marca/render-video.mjs 2026-12-lancamento-insignias` (com o `npm run dev` ligado).
2. Som: `python3 scripts/marca/audio/lancamento-insignias.py docs/marca/videos/2026-12-lancamento-insignias/trilha.wav`.
3. Juntar: `ffmpeg -i 2026-12-lancamento-insignias.mp4 -i trilha.wav -c:v copy -c:a aac -b:a 192k -shortest lancamento-insignias-com-som.mp4`.

Os vídeos e o WAV ficam fora do Git (pesados).
