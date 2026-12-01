import { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { TopHeader } from './BrandAssets';

const DEFAULT_MESSAGE = `Hello Identifine Team,

I recently completed the Identity Intelligence Challenge and would like to schedule a consultation to discuss my organisation's results and explore how Identifine can help improve our identity management systems.
Please let me know a convenient time.`;

export function ConsultationScreen({
  companyInfo,
  results,
  onBack,
  onStartOver,
}) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }
    if (!isValidEmail) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setError('Please enter a message for the Identifine team.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  const mailtoSubject = encodeURIComponent(
    `Identity Consultation Request — ${
      companyInfo.companyName || 'Identifine Assessment'
    } (${results.scorePercent}%)`
  );
  const mailtoBody = encodeURIComponent(
    `${message}\n\n---\nParticipant: ${companyInfo.participantName || 'N/A'}\nCompany: ${
      companyInfo.companyName || 'N/A'
    }\nRole: ${companyInfo.role || 'N/A'}\nScore: ${results.scorePercent}% (${
      results.maturityLevel.label
    })\nReply Email: ${email}`
  );

  return (
    <div className="flex-1 flex flex-col bg-[#FFF9E6] screen-enter">
      <TopHeader title="Request identity consultation" onBack={onBack} />

      <div className="flex-1 px-4 sm:px-6 pt-6 sm:pt-7 safe-bottom flex flex-col">
        {submitted ? (
          <div className="flex-1 flex flex-col justify-center items-center text-center py-8 screen-enter">
            <div className="w-16 h-16 rounded-full bg-[#3CE063]/20 border-2 border-[#145423] flex items-center justify-center mb-5">
              <CheckCircle2 className="w-9 h-9 text-[#145423]" />
            </div>

            <h2 className="text-[22px] font-bold text-[#111111] tracking-[-0.015em]">
              Consultation Request Sent
            </h2>

            <p className="mt-3 text-[14px] leading-[1.55] text-[#333333] max-w-[320px]">
              Thank you{companyInfo.participantName ? `, ${companyInfo.participantName}` : ''}!
              We&apos;ve recorded your request for{' '}
              <span className="font-semibold text-[#111111]">{email}</span> and
              the Identifine team will follow up shortly.
            </p>

            <div className="mt-6 w-full bg-white border-2 border-[#727272] rounded-lg p-4 text-left text-[13px] space-y-1.5 shadow-[3px_4px_0px_#727272]">
              <p className="font-bold text-[#111111]">Assessment summary</p>
              <p className="text-[#444444]">
                Organisation:{' '}
                <span className="font-medium text-[#111111]">
                  {companyInfo.companyName || '—'}
                </span>
              </p>
              <p className="text-[#444444]">
                Score:{' '}
                <span className="font-semibold text-[#DFAC1A]">
                  {results.scorePercent}% ({results.maturityLevel.label})
                </span>
              </p>
              <p className="text-[#444444]">
                Top opportunity:{' '}
                <span className="font-medium text-[#111111]">
                  {results.biggestOpportunity.opportunityTitle}
                </span>
              </p>
            </div>

            <div className="mt-7 w-full space-y-3">
              <a
                href={`mailto:hello@identifine.com?subject=${mailtoSubject}&body=${mailtoBody}`}
                className="tactile-btn tactile-gold w-full py-3.5 text-[15px] font-medium flex items-center justify-center gap-2 no-underline"
              >
                <Mail className="w-4 h-4" />
                <span>Open in email app</span>
              </a>

              <button
                type="button"
                onClick={onStartOver}
                className="tactile-btn tactile-dark w-full py-3.5 text-[15px] font-medium"
              >
                Return to leaderboard
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex-1 flex flex-col"
          >
            {/* Email address */}
            <div className="mb-6">
              <label
                htmlFor="consultationEmail"
                className="block text-[17px] font-bold text-[#111111] mb-2.5"
              >
                Email address
              </label>
              <input
                id="consultationEmail"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter email address"
                autoComplete="email"
                inputMode="email"
                className={`tactile-input px-3.5 sm:px-4 py-3.5 text-[16px] ${
                  error ? 'tactile-input-error' : ''
                }`}
              />
            </div>

            {/* Editable Consultation Message Textarea */}
            <div className="mb-6 flex-1 flex flex-col">
              <label htmlFor="consultationMessage" className="sr-only">
                Consultation message
              </label>
              <textarea
                id="consultationMessage"
                rows={10}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError('');
                }}
                className="tactile-input px-3.5 sm:px-4 py-3.5 sm:py-4 text-[16px] leading-[1.48] text-[#5E5E5E] focus:text-[#111111] resize-none flex-1 min-h-[220px] sm:min-h-[265px]"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="mb-4 text-[13px] font-medium text-[#C81E52] text-center"
              >
                {error}
              </p>
            )}

            {/* Submit request button */}
            <div className="mt-auto pt-1">
              <button
                type="submit"
                className="tactile-btn tactile-gold w-full py-3.5 text-[17px] font-medium"
              >
                Submit request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
