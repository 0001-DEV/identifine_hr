import { useState } from 'react';
import { Download } from 'lucide-react';
import { TopHeader } from './BrandAssets';

const VARIANTS = {
  dynamic: {
    label: 'Dynamic Redirect (/go)',
    pngUrl: '/identifine-qr-dynamic-card.png',
    svgUrl: '/identifine-qr-dynamic-card.svg',
    pngName: 'identifine-qr-dynamic-card.png',
    svgName: 'identifine-qr-dynamic-card.svg',
    target: 'https://identifinehr-h5ix.vercel.app/go',
  },
  direct: {
    label: 'Live URL (Direct)',
    pngUrl: '/identifine-qr-card.png',
    svgUrl: '/identifine-qr-card.svg',
    pngName: 'identifine-qr-card.png',
    svgName: 'identifine-qr-card.svg',
    target: 'https://identifinehr-h5ix.vercel.app/',
  },
};

export function QrDownloadScreen({ onGoHome }) {
  const [mode, setMode] = useState('dynamic');
  const active = VARIANTS[mode];

  return (
    <div className="flex-1 flex flex-col bg-[#FFF9E6] screen-enter">
      <TopHeader title="Download QR Code" onBack={onGoHome} />

      <div className="flex-1 px-4 sm:px-6 pt-5 safe-bottom flex flex-col items-center">
        {/* Mode Toggle */}
        <div className="inline-flex rounded-lg border-2 border-[#111111] p-1 bg-white mb-5 text-[13px]">
          <button
            type="button"
            onClick={() => setMode('dynamic')}
            className={`px-3 py-1.5 rounded-md font-semibold transition cursor-pointer ${
              mode === 'dynamic'
                ? 'bg-[#F4CB46] text-[#111111]'
                : 'text-[#5A5A5A]'
            }`}
          >
            Dynamic (/go)
          </button>
          <button
            type="button"
            onClick={() => setMode('direct')}
            className={`px-3 py-1.5 rounded-md font-semibold transition cursor-pointer ${
              mode === 'direct'
                ? 'bg-[#F4CB46] text-[#111111]'
                : 'text-[#5A5A5A]'
            }`}
          >
            Direct URL
          </button>
        </div>

        {/* High-res Branded QR Preview */}
        <div className="w-full max-w-[300px] rounded-xl overflow-hidden border-2 border-[#111111] shadow-[4px_5px_0px_#5D4E15] bg-white">
          <img
            src={active.pngUrl}
            alt="Identifine QR Code"
            className="w-full h-auto block"
          />
        </div>

        <p className="mt-3 text-[12px] text-[#5A5A5A] text-center font-mono break-all">
          {active.target}
        </p>

        {/* Real Native Download Links */}
        <div className="mt-5 w-full space-y-3">
          <a
            href={active.pngUrl}
            download={active.pngName}
            className="tactile-btn tactile-gold w-full py-3.5 text-[15px] font-semibold flex items-center justify-center gap-2 no-underline"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG (Print-Ready)</span>
          </a>

          <a
            href={active.svgUrl}
            download={active.svgName}
            className="tactile-btn tactile-dark w-full py-3.5 text-[15px] font-medium flex items-center justify-center gap-2 no-underline"
          >
            <Download className="w-4 h-4" />
            <span>Download SVG (Vector)</span>
          </a>
        </div>
      </div>
    </div>
  );
}
