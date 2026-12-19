# video-render-actions

Tes render video 720x1280 24fps (three.js, headless Chrome SwiftShader, capture per frame deterministik, ffmpeg) di GitHub Actions.

- Workflow `.github/workflows/render.yml`: jalan saat push (default 30 detik, 2 shard) atau workflow_dispatch dengan input duration/shards.
- Hasil: artifact `render-<durasi>s` plus MP4 dan report JSON di-commit balik ke `results/`.
- Tanpa kredensial atau data pribadi di repo.
