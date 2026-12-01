import { FingerprintOrb, IdentifineLogo } from './BrandAssets';

export function SplashScreen({ onStart }) {
  return (
    <div className="flex-1 flex flex-col justify-between bg-black text-white px-5 sm:px-7 safe-top-splash safe-bottom screen-enter">
      {/* Top-left Identifine Brand Mark */}
      <div className="pt-1">
        <IdentifineLogo />
      </div>

      {/* Center Fingerprint Golden Dome Hero */}
      <div className="my-2 sm:my-4 -mx-5 sm:-mx-7">
        <FingerprintOrb />
      </div>

      {/* Bottom Headline, Subtitle & Gold Tactile CTA */}
      <div className="space-y-3.5 sm:space-y-4">
        <h1 className="text-[clamp(24px,6.8vw,29px)] leading-[1.2] font-bold tracking-[-0.02em] text-white">
          How identity-smart is
          <br />
          your organisation?
        </h1>

        <p className="text-[14px] leading-[1.48] text-[#9E9E9E] max-w-[330px]">
          Take our 2-minute assessment and discover how your organisation
          manages identity.
        </p>

        <div className="pt-2.5 sm:pt-3">
          <button
            type="button"
            onClick={onStart}
            className="tactile-btn tactile-gold w-full py-3.5 sm:py-4 text-[17px] sm:text-[18px] font-medium tracking-[-0.01em]"
          >
            Start assessment
          </button>
        </div>
      </div>
    </div>
  );
}
