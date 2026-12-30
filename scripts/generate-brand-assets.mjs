import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const HERO_FRAME = path.join(ROOT, 'frames', 'ezgif-frame-168.jpg');

function createFaviconSvg(size) {
  const rx = Math.round(size * 0.22);
  return Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="${Math.round((rx / size) * 64)}" fill="#000000" />
  <path
    d="M17 16H47L42 50C41.7 51.7 40.2 53 38.5 53H25.5C23.8 53 22.3 51.7 22 50L17 16Z"
    fill="#3A1F0E"
    stroke="#E9C79A"
    stroke-width="2.2"
  />
  <path d="M18.5 23H45.5" stroke="#E9C79A" stroke-width="2" />
  <path d="M14 14H50" stroke="#F6EBDD" stroke-width="2.6" stroke-linecap="round" />
</svg>`);
}

async function run() {
  await fs.mkdir(PUBLIC_DIR, { recursive: true });

  const iconTargets = [
    { file: 'favicon-16x16.png', size: 16 },
    { file: 'favicon-32x32.png', size: 32 },
    { file: 'apple-touch-icon.png', size: 180 },
    { file: 'icon-192.png', size: 192 },
    { file: 'icon-512.png', size: 512 },
  ];

  for (const target of iconTargets) {
    await sharp(createFaviconSvg(target.size))
      .resize(target.size, target.size)
      .png()
      .toFile(path.join(PUBLIC_DIR, target.file));
  }

  // Generate 1200x630 Open Graph card using untouched frame 168 on pure black
  const cupBuf = await sharp(HERO_FRAME)
    .resize({ height: 630, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 1 } })
    .toBuffer();

  const overlaySvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="none" />
  <text x="84" y="185" fill="#E9C79A" font-family="sans-serif" font-size="18" font-weight="600" letter-spacing="5">FLASH-CHILLED ESPRESSO BAR</text>
  <text x="84" y="295" fill="#F6EBDD" font-family="Georgia, serif" font-size="112" font-weight="600" letter-spacing="-2">SPARK</text>
  <text x="84" y="365" fill="#E9C79A" font-family="sans-serif" font-size="28" font-weight="400">Zero dilution. Pure chill.</text>
  <rect x="84" y="425" width="210" height="52" rx="26" fill="#C8832F" />
  <text x="189" y="458" text-anchor="middle" fill="#000000" font-family="sans-serif" font-size="18" font-weight="700">Explore the Pour</text>
</svg>`);

  await sharp({
    create: {
      width: 1200,
      height: 630,
      channels: 3,
      background: { r: 0, g: 0, b: 0 },
    },
  })
    .composite([
      { input: cupBuf, left: 760, top: 0 },
      { input: overlaySvg, left: 0, top: 0 },
    ])
    .jpeg({ quality: 88 })
    .toFile(path.join(PUBLIC_DIR, 'og-image.jpg'));

  console.log('Generated favicon set and og-image.jpg in public/');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
