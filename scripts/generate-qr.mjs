import fs from 'node:fs/promises';
import path from 'node:path';
import QRCode from 'qrcode';

const DIRECT_URL = 'https://identifinehr-h5ix.vercel.app/';
const DYNAMIC_URL = 'https://identifinehr-h5ix.vercel.app/go';

const outDir = path.resolve('public');
await fs.mkdir(outDir, { recursive: true });

const commonOpts = {
  errorCorrectionLevel: 'H',
  margin: 3,
  color: {
    dark: '#111111',
    light: '#FFFFFF',
  },
};

await QRCode.toFile(path.join(outDir, 'identifine-qr.png'), DIRECT_URL, {
  ...commonOpts,
  width: 1024,
});
const directSvg = await QRCode.toString(DIRECT_URL, {
  ...commonOpts,
  type: 'svg',
});
await fs.writeFile(path.join(outDir, 'identifine-qr.svg'), directSvg, 'utf8');

await QRCode.toFile(
  path.join(outDir, 'identifine-qr-dynamic.png'),
  DYNAMIC_URL,
  {
    ...commonOpts,
    width: 1024,
  }
);
const dynamicSvg = await QRCode.toString(DYNAMIC_URL, {
  ...commonOpts,
  type: 'svg',
});
await fs.writeFile(
  path.join(outDir, 'identifine-qr-dynamic.svg'),
  dynamicSvg,
  'utf8'
);

console.log('Generated QR files in public/:');
console.log('- identifine-qr.png / identifine-qr.svg ->', DIRECT_URL);
console.log(
  '- identifine-qr-dynamic.png / identifine-qr-dynamic.svg ->',
  DYNAMIC_URL
);
