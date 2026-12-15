import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import sharp from 'sharp';
import WebP from 'node-webpmux';

const VISUALS_DIR = resolve(process.cwd(), 'assets/visuals');
const DIST_DIR = join(VISUALS_DIR, 'dist');
const THUMBS_DIR = join(DIST_DIR, 'thumbs');
const FRAMES_DIR = join(DIST_DIR, 'frames');
const ANIM_DIR = join(DIST_DIR, 'anim');
const BG_COLOR = { r: 14, g: 17, b: 22, alpha: 1 }; // #0E1116 Strenly Dark Obsidian
const FRAME_DURATION_MS = 900;

interface VisualManifestEntry {
  slug: string;
  full_kb: number;
  thumb_kb: number;
  anim_kb: number;
  frame_interval_ms: number;
}

async function trimStage(inputPath: string, left: number, width: number, height: number) {
  const halfBuf = await sharp(inputPath)
    .extract({ left, top: 0, width, height })
    .toBuffer();

  const { data, info } = await sharp(halfBuf)
    .trim({ background: '#0E1116', threshold: 22 })
    .toBuffer({ resolveWithObject: true });

  return { buffer: data, width: info.width, height: info.height };
}

async function renderAlignedFrame(
  trimmed: { buffer: Buffer; width: number; height: number },
  scale: number,
  canvasSize = 640,
  bottomMargin = 44
): Promise<Buffer> {
  const scaledW = Math.max(1, Math.round(trimmed.width * scale));
  const scaledH = Math.max(1, Math.round(trimmed.height * scale));

  const resized = await sharp(trimmed.buffer)
    .resize(scaledW, scaledH, { fit: 'fill' })
    .toBuffer();

  const offsetLeft = Math.max(0, Math.round((canvasSize - scaledW) / 2));
  const offsetTop = Math.max(0, canvasSize - bottomMargin - scaledH);

  return sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: BG_COLOR,
    },
  })
    .composite([{ input: resized, left: offsetLeft, top: offsetTop }])
    .webp({ quality: 84, effort: 5 })
    .toBuffer();
}

async function processExerciseVisual(inputPath: string, slug: string): Promise<VisualManifestEntry> {
  const meta = await sharp(inputPath).metadata();
  const width = meta.width ?? 1408;
  const height = meta.height ?? 768;
  const halfWidth = Math.floor(width / 2);

  // 1. Full 16:9 side-by-side WebP
  const fullPath = join(DIST_DIR, `${slug}.webp`);
  await sharp(inputPath)
    .resize({ width: 1280, withoutEnlargement: true })
    .webp({ quality: 84, effort: 5 })
    .toFile(fullPath);

  // 2. Auto-trim both stages and align them with identical scale, center-X, and floor-anchored bottom-Y
  const frame1Path = join(FRAMES_DIR, `${slug}-1.webp`);
  const frame2Path = join(FRAMES_DIR, `${slug}-2.webp`);

  const stage1 = await trimStage(inputPath, 0, halfWidth, height);
  const stage2 = await trimStage(inputPath, halfWidth, width - halfWidth, height);

  const maxW = Math.max(stage1.width, stage2.width);
  const maxH = Math.max(stage1.height, stage2.height);
  const uniformScale = Math.min(552 / maxW, 552 / maxH);

  const frame1Buf = await renderAlignedFrame(stage1, uniformScale);
  const frame2Buf = await renderAlignedFrame(stage2, uniformScale);

  writeFileSync(frame1Path, frame1Buf);
  writeFileSync(frame2Path, frame2Buf);

  // 3. Lightweight static thumbnail (Stage 1, 400x400)
  const thumbPath = join(THUMBS_DIR, `${slug}.webp`);
  await sharp(frame1Buf)
    .resize(400, 400)
    .webp({ quality: 80, effort: 5 })
    .toFile(thumbPath);

  // 4. True 24-bit Animated WebP (tap-to-play 2-frame loop, 900ms interval)
  const animPath = join(ANIM_DIR, `${slug}.webp`);
  const f1 = await WebP.Image.generateFrame({
    buffer: frame1Buf,
    delay: FRAME_DURATION_MS,
    dispose: true,
    blend: false,
  });
  const f2 = await WebP.Image.generateFrame({
    buffer: frame2Buf,
    delay: FRAME_DURATION_MS,
    dispose: true,
    blend: false,
  });
  await WebP.Image.save(animPath, {
    width: 640,
    height: 640,
    loops: 0,
    bgColor: [14, 17, 22, 255],
    frames: [f1, f2],
  });

  const kb = (p: string) => Math.round((statSync(p).size / 1024) * 10) / 10;
  return {
    slug,
    full_kb: kb(fullPath),
    thumb_kb: kb(thumbPath),
    anim_kb: kb(animPath),
    frame_interval_ms: FRAME_DURATION_MS,
  };
}

async function main() {
  mkdirSync(DIST_DIR, { recursive: true });
  mkdirSync(THUMBS_DIR, { recursive: true });
  mkdirSync(FRAMES_DIR, { recursive: true });
  mkdirSync(ANIM_DIR, { recursive: true });

  const files = readdirSync(VISUALS_DIR).filter((f) => {
    const ext = extname(f).toLowerCase();
    return ext === '.jpg' || ext === '.jpeg' || ext === '.png';
  });

  if (files.length === 0) {
    console.log('No source exercise visuals found in assets/visuals/.');
    return;
  }

  const manifest: VisualManifestEntry[] = [];
  for (const file of files.sort()) {
    const slug = basename(file, extname(file));
    const entry = await processExerciseVisual(join(VISUALS_DIR, file), slug);
    manifest.push(entry);
    console.log(
      `[OK] ${slug}: full=${entry.full_kb}KB | thumb=${entry.thumb_kb}KB | anim-webp=${entry.anim_kb}KB`
    );
  }

  writeFileSync(
    join(DIST_DIR, 'manifest.json'),
    JSON.stringify({ generated_at: new Date().toISOString(), count: manifest.length, items: manifest }, null, 2),
    'utf8'
  );

  // Also generate a zero-dependency local tap-to-play preview HTML for instant visual testing
  const cardsHtml = manifest
    .map(
      (item) => `
      <button class="card" data-slug="${item.slug}" data-thumb="thumbs/${item.slug}.webp" data-anim="anim/${item.slug}.webp" aria-pressed="false">
        <div class="media-wrap">
          <img src="thumbs/${item.slug}.webp" alt="${item.slug}" loading="lazy" />
          <span class="state-pill">TAP TO PLAY</span>
        </div>
        <div class="card-foot">
          <strong>${item.slug}</strong>
          <span>${item.thumb_kb} KB static · ${item.anim_kb} KB anim</span>
        </div>
      </button>`
    )
    .join('\n');

  const previewHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Strenly — Tap-to-Play Animated WebP Preview</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #090B0F; color: #F3F6FA; font-family: Inter, -apple-system, sans-serif; padding: 24px 16px 48px; }
    .wrap { max-width: 1080px; margin: 0 auto; }
    h1 { margin: 0 0 6px; font-size: 22px; }
    p { margin: 0 0 24px; color: #9BA7B8; font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
    .card {
      padding: 0; border-radius: 14px; overflow: hidden; cursor: pointer; text-align: left;
      background: #12161F; border: 1px solid rgba(255,255,255,0.08); color: inherit;
      transition: border-color 150ms ease, transform 120ms ease;
    }
    .card:hover { border-color: rgba(182,255,46,0.45); }
    .card.playing { border-color: #B6FF2E; box-shadow: 0 0 0 1px #B6FF2E; }
    .media-wrap { position: relative; aspect-ratio: 1 / 1; background: #0E1116; }
    .media-wrap img { width: 100%; height: 100%; object-fit: contain; display: block; }
    .state-pill {
      position: absolute; top: 10px; right: 10px; padding: 4px 8px; border-radius: 999px;
      font-family: ui-monospace, monospace; font-size: 10.5px; font-weight: 700;
      background: rgba(14,17,22,0.85); color: #9BA7B8; border: 1px solid rgba(255,255,255,0.12);
    }
    .card.playing .state-pill { background: #B6FF2E; color: #090B0F; border-color: #B6FF2E; }
    .card-foot { padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
    .card-foot strong { font-size: 14px; }
    .card-foot span { font-size: 11.5px; color: #9BA7B8; font-family: ui-monospace, monospace; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Strenly Alien Mascot — Tap-to-Play Animated WebP (${manifest.length} Ready)</h1>
    <p>Click or tap any exercise card to toggle between the static thumbnail and the 2-frame 900ms Animated WebP loop.</p>
    <div class="grid">${cardsHtml}</div>
  </div>
  <script>
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('click', () => {
        const playing = card.classList.toggle('playing');
        const img = card.querySelector('img');
        const pill = card.querySelector('.state-pill');
        img.src = playing ? card.dataset.anim : card.dataset.thumb;
        pill.textContent = playing ? 'PLAYING' : 'TAP TO PLAY';
        card.setAttribute('aria-pressed', String(playing));
      });
    });
  </script>
</body>
</html>`;

  writeFileSync(join(DIST_DIR, 'preview.html'), previewHtml, 'utf8');
  console.log(`\nDone! Processed ${manifest.length} visuals + generated assets/visuals/dist/preview.html`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
