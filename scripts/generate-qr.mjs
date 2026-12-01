import fs from 'node:fs/promises';
import path from 'node:path';
import QRCode from 'qrcode';
import sharp from 'sharp';

const DIRECT_URL = 'https://identifinehr-h5ix.vercel.app/';
const DYNAMIC_URL = 'https://identifinehr-h5ix.vercel.app/go';
const PHONE = '+234 903 000 1851';
const EMAIL = 'hello@identifine.com';

const publicDir = path.resolve('public');
await fs.mkdir(publicDir, { recursive: true });

// 1. Convert uploaded logo (gold "i" + dark charcoal text) into crisp dark-background version
//    keeping gold pixels untouched and turning low-saturation dark wordmark pixels to pure white
//    while preserving exact anti-aliased alpha edges.
const logoInputPath = path.join(publicDir, 'identifine-logo.webp');
const { data, info } = await sharp(logoInputPath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const whiteData = Buffer.from(data);
for (let i = 0; i < whiteData.length; i += 4) {
  const r = whiteData[i];
  const g = whiteData[i + 1];
  const b = whiteData[i + 2];
  const a = whiteData[i + 3];
  if (a === 0) continue;

  // Gold pixels have strong warm yellow/gold chroma (R & G significantly higher than B)
  const isGold = r - b > 30 && g - b > 18;
  if (!isGold) {
    // Low-saturation dark charcoal letters -> crisp pure white
    whiteData[i] = 255;
    whiteData[i + 1] = 255;
    whiteData[i + 2] = 255;
  }
}

const whiteLogoPath = path.join(publicDir, 'identifine-logo-white.png');
const whiteLogoBuffer = await sharp(whiteData, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .trim()
  .png()
  .toBuffer();

await fs.writeFile(whiteLogoPath, whiteLogoBuffer);
const trimmedMeta = await sharp(whiteLogoBuffer).metadata();
console.log(
  `Created identifine-logo-white.png (${trimmedMeta.width}x${trimmedMeta.height})`
);

// Helper to build branded QR card (PNG + self-contained SVG)
async function createBrandedQrCard(url, baseName) {
  const qrOpts = {
    errorCorrectionLevel: 'H',
    margin: 3,
    color: { dark: '#111111', light: '#FFFFFF' },
  };

  // Raw QR PNG + SVG
  await QRCode.toFile(path.join(publicDir, `${baseName}.png`), url, {
    ...qrOpts,
    width: 1024,
  });
  const rawQrSvg = await QRCode.toString(url, { ...qrOpts, type: 'svg' });
  await fs.writeFile(path.join(publicDir, `${baseName}.svg`), rawQrSvg, 'utf8');

  // Extract QR path for crisp vector card
  const pathMatch = rawQrSvg.match(/<path stroke="#111111" d="([^"]+)"/);
  const qrPath = pathMatch ? pathMatch[1] : '';

  // Resize white logo nicely for 1024px card width (target width ~440px)
  const logoTargetWidth = 440;
  const resizedLogoBuf = await sharp(whiteLogoBuffer)
    .resize({ width: logoTargetWidth })
    .png()
    .toBuffer();
  const logoMeta = await sharp(resizedLogoBuf).metadata();
  const logoDataUri = `data:image/png;base64,${resizedLogoBuf.toString('base64')}`;

  const cardWidth = 1024;
  const headerHeight = 290;
  const accentHeight = 14;
  const qrSize = 936;
  const qrOffsetX = Math.round((cardWidth - qrSize) / 2);
  const qrOffsetY = headerHeight + accentHeight + 36;
  const cardHeight = qrOffsetY + qrSize + 44;

  const logoX = Math.round((cardWidth - logoMeta.width) / 2);
  const logoY = 48;
  const phoneY = logoY + logoMeta.height + 58;
  const emailY = phoneY + 46;

  // Build self-contained branded SVG (contains embedded crisp logo + phone + email + vector QR)
  const scale = (qrSize / 43).toFixed(4);
  const brandedSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cardWidth}" height="${cardHeight}" viewBox="0 0 ${cardWidth} ${cardHeight}">
  <rect width="${cardWidth}" height="${cardHeight}" fill="#FFFFFF"/>
  <rect width="${cardWidth}" height="${headerHeight}" fill="#111111"/>
  <rect y="${headerHeight}" width="${cardWidth}" height="${accentHeight}" fill="#F4CB46"/>
  <image href="${logoDataUri}" x="${logoX}" y="${logoY}" width="${logoMeta.width}" height="${logoMeta.height}"/>
  <text x="512" y="${phoneY}" text-anchor="middle" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="38" font-weight="600" fill="#FFFFFF">${PHONE}</text>
  <text x="512" y="${emailY}" text-anchor="middle" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="33" font-weight="400" fill="#F4CB46">${EMAIL}</text>
  <g transform="translate(${qrOffsetX}, ${qrOffsetY}) scale(${scale})" shape-rendering="crispEdges">
    <path fill="#FFFFFF" d="M0 0h43v43H0z"/>
    <path stroke="#111111" d="${qrPath}"/>
  </g>
</svg>`;

  await fs.writeFile(
    path.join(publicDir, `${baseName}-card.svg`),
    brandedSvg,
    'utf8'
  );

  // Render pixel-perfect PNG using sharp composite (guaranteed crisp text + logo + QR!)
  const qrPngBuf = await QRCode.toBuffer(url, {
    ...qrOpts,
    width: qrSize,
  });

  const headerOverlaySvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cardWidth}" height="${cardHeight}">
  <rect width="${cardWidth}" height="${cardHeight}" fill="#FFFFFF"/>
  <rect width="${cardWidth}" height="${headerHeight}" fill="#111111"/>
  <rect y="${headerHeight}" width="${cardWidth}" height="${accentHeight}" fill="#F4CB46"/>
  <text x="512" y="${phoneY}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="600" fill="#FFFFFF">${PHONE}</text>
  <text x="512" y="${emailY}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="33" font-weight="400" fill="#F4CB46">${EMAIL}</text>
</svg>`);

  await sharp(headerOverlaySvg)
    .composite([
      { input: resizedLogoBuf, left: logoX, top: logoY },
      { input: qrPngBuf, left: qrOffsetX, top: qrOffsetY },
    ])
    .png()
    .toFile(path.join(publicDir, `${baseName}-card.png`));

  console.log(`Created ${baseName}-card.png & ${baseName}-card.svg -> ${url}`);
}

await createBrandedQrCard(DYNAMIC_URL, 'identifine-qr-dynamic');
await createBrandedQrCard(DIRECT_URL, 'identifine-qr');
