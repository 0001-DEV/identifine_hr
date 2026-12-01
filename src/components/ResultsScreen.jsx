import { useEffect, useState } from 'react';
import { Check, Download, RotateCcw } from 'lucide-react';
import { GoldMedalBadge, QuestionBadgeIcon, TopHeader } from './BrandAssets';
import { downloadResultsPdf } from '../utils/pdfExport';

export function ResultsScreen({
  companyInfo,
  results,
  onBack,
  onRequestConsultation,
  onRetake,
}) {
  const [animateBars, setAnimateBars] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const timer = requestAnimationFrame(() => {
      setAnimateBars(true);
    });
    return () => cancelAnimationFrame(timer);
  }, []);

  const handleDownloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadResultsPdf({ companyInfo, results });
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2600);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FFF9E6] screen-enter">
      <TopHeader title="Results" onBack={onBack} />

      <div className="flex-1 px-4 sm:px-6 pt-5 sm:pt-6 safe-bottom">
        {/* Hero Score Section */}
        <section className="text-center pb-4">
          <GoldMedalBadge />

          <h2 className="mt-3.5 text-[19px] font-bold text-[#111111] tracking-[-0.015em]">
            Assessment Complete
          </h2>

          <p className="mt-2.5 text-[14px] font-semibold text-[#DFAC1A]">
            Identity intelligence score: {results.scorePercent}%
          </p>

          <div className="mt-3.5 h-[2.5px] w-full bg-[#111111] rounded-full" />
        </section>

        {/* Identity Level & Recommended Focus */}
        <section className="pt-2 pb-6">
          <p className="text-[18px] font-bold text-[#111111] tracking-[-0.015em]">
            Identity level:{' '}
            <span className="text-[#DFAC1A]">
              {results.maturityLevel.label}
            </span>
          </p>
          <p className="mt-2 text-[13px] leading-[1.45] text-[#222222]">
            Recommended focus: {results.maturityLevel.recommendedFocus}
          </p>
        </section>

        {/* Result Breakdown (5 Pillars) */}
        <section aria-labelledby="breakdown-heading" className="pb-7">
          <h3
            id="breakdown-heading"
            className="text-[18px] font-bold text-[#111111] mb-4 tracking-[-0.015em]"
          >
            Result breakdown
          </h3>

          <div className="space-y-4">
            {results.pillarBreakdown.map((pillar) => (
              <div key={pillar.id}>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span className="text-[12.5px] font-medium text-[#111111]">
                    {pillar.resultLabel}
                  </span>
                  <span className="text-[12.5px] font-bold text-[#111111] tabular-nums shrink-0">
                    {pillar.percent}%
                  </span>
                </div>

                {/* Dark charcoal pill track with vibrant colored bar */}
                <div
                  className="w-full h-[9px] rounded-full bg-[#4A4A4A] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={pillar.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={pillar.opportunityTitle}
                >
                  <div
                    className="h-full rounded-full bar-fill"
                    style={{
                      width: animateBars ? `${pillar.percent}%` : '0%',
                      backgroundColor: pillar.barColor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Your Biggest Improvement Opportunity */}
        <section aria-labelledby="opportunity-heading" className="pb-6">
          <h3
            id="opportunity-heading"
            className="text-[18px] leading-[1.25] font-bold text-[#111111] tracking-[-0.015em]"
          >
            Your biggest improvement
            <br />
            opportunity
          </h3>

          <p className="mt-3 text-[16px] font-semibold text-[#DFAC1A]">
            {results.biggestOpportunity.opportunityTitle}
          </p>

          <p className="mt-2.5 text-[13px] leading-[1.5] text-[#222222]">
            {results.biggestOpportunity.opportunityCopy}
          </p>
        </section>

        {/* Closing Callout */}
        <section className="pb-7">
          <div className="flex items-start gap-2 mb-2.5">
            <QuestionBadgeIcon className="w-[17px] h-[17px] mt-0.5" />
            <p className="text-[13.5px] leading-[1.35] font-medium text-[#111111]">
              There is more to your organisation&apos;s identity
            </p>
          </div>

          <div className="h-[2.5px] w-full bg-[#111111] rounded-full mb-4" />

          <p className="text-[13px] leading-[1.5] text-[#222222]">
            Your results offer a starting point. Let&apos;s explore how your
            organisation can create a more connected, consistent and effective
            identity experience.
          </p>

          <p className="mt-3.5 text-[13px] leading-[1.45] font-bold text-[#111111]">
            Explore your organisation&apos;s identity with Identifine.
          </p>
        </section>

        {/* Primary & Secondary Action Buttons */}
        <div className="space-y-3.5">
          <button
            type="button"
            onClick={onRequestConsultation}
            className="tactile-btn tactile-gold w-full py-3.5 text-[16px] font-medium"
          >
            Request identity consultation
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="tactile-btn tactile-dark w-full py-3.5 text-[15px] font-medium flex items-center justify-center gap-2"
          >
            {downloaded ? (
              <>
                <Check className="w-4 h-4 text-[#3CE063]" />
                <span>PDF downloaded</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 opacity-80" />
                <span>Download result pdf</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRetake}
            className="w-full pt-2 pb-1 text-[13px] font-medium text-[#5A5A5A] hover:text-[#111111] flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Back to leaderboard / retake assessment</span>
          </button>
        </div>
      </div>
    </div>
  );
}
