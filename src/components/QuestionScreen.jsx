import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { QuestionBadgeIcon, TopHeader } from './BrandAssets';

const VARIANT_CLASSES = {
  pink: 'tactile-pink',
  green: 'tactile-green',
  gold: 'tactile-gold',
  blue: 'tactile-blue',
};

export function QuestionScreen({
  question,
  questionIndex,
  totalQuestions,
  selectedOption,
  onSelectOption,
  onNext,
  onBack,
}) {
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    setShowError(false);
  }, [question.id]);

  // Keyboard shortcuts: A/B/C/D to select, Enter to continue
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }
      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        onSelectOption(question.id, key);
        setShowError(false);
      } else if (e.key === 'Enter' && selectedOption) {
        onNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [question.id, selectedOption, onSelectOption, onNext]);

  const handleNextClick = () => {
    if (!selectedOption) {
      setShowError(true);
      return;
    }
    onNext();
  };

  const formattedCounter = `${String(questionIndex + 1).padStart(
    2,
    '0'
  )}/${String(totalQuestions).padStart(2, '0')}`;

  return (
    <div
      key={question.id}
      className="flex-1 flex flex-col bg-[#FFF9E6] screen-enter"
    >
      <TopHeader title={question.headerTitle} onBack={onBack} />

      <div className="flex-1 flex flex-col px-4 sm:px-6 pt-4 sm:pt-5 safe-bottom">
        {/* Question Counter & Black Divider */}
        <div className="mb-4 sm:mb-5">
          <div className="flex items-center gap-2 text-[14px] font-medium text-[#111111] mb-2">
            <QuestionBadgeIcon className="w-[17px] h-[17px]" />
            <span className="tabular-nums">{formattedCounter}</span>
          </div>
          <div className="h-[2.5px] w-full bg-[#111111] rounded-full" />
        </div>

        {/* Question Prompt */}
        <h2 className="text-[clamp(19px,5.2vw,22px)] leading-[1.3] font-normal text-[#111111] mb-5 sm:mb-7 tracking-[-0.01em]">
          {question.prompt}
        </h2>

        {/* 4 Colored Tactile Option Buttons */}
        <div
          className="space-y-3 sm:space-y-3.5 flex-1"
          role="radiogroup"
          aria-label={question.prompt}
        >
          {question.options.map((option) => {
            const isSelected = selectedOption === option.key;
            const hasSelection = Boolean(selectedOption);

            return (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  onSelectOption(question.id, option.key);
                  setShowError(false);
                }}
                className={`tactile-btn ${VARIANT_CLASSES[option.variant]} relative w-full min-h-[56px] sm:min-h-[62px] px-9 sm:px-10 py-3 sm:py-3.5 text-center text-[13.5px] sm:text-[14px] leading-[1.35] font-medium flex items-center justify-center ${
                  isSelected
                    ? 'is-pressed ring-2 ring-[#111111] ring-offset-2 ring-offset-[#FFF9E6]'
                    : hasSelection
                      ? 'opacity-75 hover:opacity-100'
                      : ''
                }`}
              >
                <span className="break-words">{option.text}</span>
                {isSelected && (
                  <span
                    className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-sm"
                    aria-hidden="true"
                  >
                    <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Validation notice */}
        <div className="min-h-[24px] mt-3 mb-2 text-center">
          {showError && (
            <p
              role="alert"
              className="text-[13px] font-medium text-[#C81E52]"
            >
              Please select an answer before continuing.
            </p>
          )}
        </div>

        {/* Bottom Gold Tactile Next CTA */}
        <div className="pt-1">
          <button
            type="button"
            onClick={handleNextClick}
            className="tactile-btn tactile-gold w-full py-3.5 text-[17px] sm:text-[18px] font-medium"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
