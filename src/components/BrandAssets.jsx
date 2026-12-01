import { ChevronLeft } from 'lucide-react';

export function IdentifineLogo({ className = '' }) {
  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/identifine-logo-white.png"
        alt="Identifine"
        className="h-[30px] sm:h-[34px] w-auto object-contain"
        decoding="async"
      />
    </div>
  );
}

export function FingerprintOrb() {
  return (
    <div className="relative w-full flex items-center justify-center overflow-hidden py-3 sm:py-4 select-none">
      {/* Outer golden dome glow fading up into black — scales fluidly from 280px to desktop */}
      <div
        className="relative w-full max-w-[340px] h-[clamp(200px,58vw,268px)] flex items-center justify-center"
        aria-hidden="true"
      >
        <div
          className="absolute inset-x-[-8%] bottom-0 h-[135%] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 62%, rgba(236, 189, 32, 0.72) 0%, rgba(168, 130, 18, 0.45) 38%, rgba(82, 63, 8, 0.25) 60%, rgba(0, 0, 0, 0) 76%)',
            maskImage:
              'linear-gradient(to bottom, transparent 10%, black 52%, black 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 10%, black 52%, black 100%)',
          }}
        />
        {/* Crisp outer circular bowl boundary */}
        <div
          className="absolute bottom-[4px] w-[114%] aspect-square rounded-full pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0) 44%, rgba(162, 127, 20, 0.48) 78%, rgba(178, 140, 22, 0.62) 100%)',
          }}
        />
        {/* Inner glowing gold circle */}
        <div
          className="relative z-10 w-[clamp(132px,40vw,166px)] aspect-square rounded-full flex items-center justify-center -mt-2"
          style={{
            background:
              'radial-gradient(circle at 50% 82%, #F5C518 0%, #D9A514 38%, rgba(132, 98, 12, 0.55) 68%, rgba(0, 0, 0, 0) 94%)',
            boxShadow: '0 8px 36px rgba(245, 197, 24, 0.35)',
          }}
        >
          {/* Crisp white fingerprint SVG */}
          <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-[62%] h-[62%] opacity-95"
          >
            <g
              stroke="#ECECEC"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Top outer ridge */}
              <path d="M27 25C33.5 18.5 41.5 15 50 15C58.5 15 66.5 18.5 73 25" />
              {/* Upper-mid arc */}
              <path d="M19 37C24 26 36 23 50 23C64 23 76 26 81 37" />
              {/* Left sweeping ridge */}
              <path d="M18 53C18 39 30 31 50 31C67 31 79 41 79 56C79 65 77 72 74 78" />
              {/* Inner-outer ridge */}
              <path d="M26 74C25 66 25 58 26 51C28 42 38 39 50 39C62 39 71 46 71 57C71 66 68 74 63 82" />
              {/* Middle core loop */}
              <path d="M35 84C33 75 33 64 34 55C35.5 49 42 47 50 47C57 47 63 51 63 58C63 68 58 78 51 86" />
              {/* Inner core loop */}
              <path d="M44 86C42 78 41 68 42 59C42.5 55.5 46 54 50 54C54 54 56 56.5 55.5 61C54.5 69 51 76 47 82" />
              {/* Center dot-ridge */}
              <path d="M49 62C49 67 47.5 72 45 76" />
              {/* Bottom-left tail */}
              <path d="M21 66C21.5 71 23 75 25 79" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function GoldMedalBadge() {
  return (
    <div
      className="w-[74px] h-[74px] rounded-full flex items-center justify-center mx-auto shadow-sm"
      style={{
        background:
          'radial-gradient(circle at 35% 28%, #FCE377 0%, #F2C430 58%, #DFAA16 100%)',
        border: '1.5px solid #E5B422',
      }}
      aria-hidden="true"
    >
      <svg
        width="38"
        height="40"
        viewBox="0 0 38 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ribbon tails */}
        <path
          d="M12.5 24.5L9.5 35.5L15 32.5L18.5 36.5L20 26.5"
          fill="#8A6708"
        />
        <path
          d="M25.5 24.5L28.5 35.5L23 32.5L19.5 36.5L18 26.5"
          fill="#A17A0B"
        />
        {/* Outer medal circle */}
        <circle
          cx="19"
          cy="16.5"
          r="11.5"
          fill="#B68B0F"
          stroke="#6E5104"
          strokeWidth="1.5"
        />
        <circle cx="19" cy="16.5" r="8.5" fill="#F6D14F" />
        {/* Star inside */}
        <path
          d="M19 10.2L20.8 14L25 14.5L21.9 17.4L22.7 21.5L19 19.5L15.3 21.5L16.1 17.4L13 14.5L17.2 14L19 10.2Z"
          fill="#6E5104"
        />
      </svg>
    </div>
  );
}

export function QuestionBadgeIcon({ className = 'w-[18px] h-[18px]' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="8.5" stroke="#111111" strokeWidth="1.6" />
      <path
        d="M7.6 7.6C7.85 6.45 8.85 5.7 10.1 5.7C11.5 5.7 12.5 6.55 12.5 7.75C12.5 8.75 11.85 9.35 10.95 9.85C10.25 10.25 9.95 10.65 9.95 11.45V11.8"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="10" cy="14.3" r="1" fill="#111111" />
    </svg>
  );
}

export function TopHeader({ title, onBack }) {
  return (
    <header className="sticky top-0 z-20 bg-white border-b-[2.5px] border-[#111111] px-4 sm:px-5 pb-3.5 sm:pb-4 safe-top flex items-center gap-3 sm:gap-3.5 shrink-0">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#FAF6EA] border border-[#EFE7CE] flex items-center justify-center shrink-0 text-[#E0AE19] hover:bg-[#F5EED8] active:scale-95 transition cursor-pointer touch-manipulation"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
        </button>
      )}
      <h1 className="text-[clamp(17px,4.5vw,19px)] leading-[1.22] font-bold text-[#111111] tracking-[-0.015em] min-w-0 break-words">
        {title}
      </h1>
    </header>
  );
}
