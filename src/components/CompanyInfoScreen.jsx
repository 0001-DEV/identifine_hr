import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { EMPLOYEE_RANGES, INDUSTRIES } from '../data/assessment';
import { TopHeader } from './BrandAssets';

export function CompanyInfoScreen({
  leaderboard,
  companyInfo,
  onChangeCompanyInfo,
  onStartChallenge,
}) {
  const [errors, setErrors] = useState({});

  const handleFieldChange = (field, value) => {
    onChangeCompanyInfo((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!companyInfo.participantName.trim()) {
      nextErrors.participantName = "Please enter the participant's name.";
    }
    if (!companyInfo.companyName.trim()) {
      nextErrors.companyName = 'Please enter your company name.';
    }
    const trimmedEmail = companyInfo.email.trim();
    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const trimmedPhone = companyInfo.phone.trim();
    if (!trimmedPhone) {
      nextErrors.phone = 'Please enter your phone number.';
    } else if (trimmedPhone.replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!companyInfo.industry) {
      nextErrors.industry = 'Please select an industry.';
    }
    if (!companyInfo.employeeRange) {
      nextErrors.employeeRange = 'Please select number of employees.';
    }
    if (!companyInfo.role.trim()) {
      nextErrors.role = 'Please enter your professional role.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onStartChallenge();
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FFF9E6] screen-enter">
      <TopHeader title="Please, tell us about your company" />

      <div className="flex-1 px-4 sm:px-6 pt-5 sm:pt-6 safe-bottom">
        {/* Identity intelligence leaderboard */}
        <section aria-labelledby="leaderboard-heading" className="mb-7 sm:mb-8">
          <h2
            id="leaderboard-heading"
            className="text-[clamp(18px,4.8vw,19px)] leading-[1.25] font-bold text-[#111111] mb-3.5 sm:mb-4"
          >
            Identity intelligence
            <br />
            leaderboard
          </h2>

          <div className="w-full">
            {/* Table Header Band */}
            <div className="grid grid-cols-[1fr_52px_58px] sm:grid-cols-[1fr_64px_64px] items-center bg-[#FAF5E7] rounded-md px-2.5 sm:px-3 py-2.5 text-[13.5px] sm:text-[14px] font-medium text-[#111111]">
              <span>Name</span>
              <span className="text-center">Place</span>
              <span className="text-right">Points</span>
            </div>

            {/* Leaderboard Rows */}
            <div className="divide-y divide-transparent mt-1">
              {leaderboard.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="grid grid-cols-[1fr_52px_58px] sm:grid-cols-[1fr_64px_64px] items-center px-2.5 sm:px-3 py-3 sm:py-3.5 text-[14px] sm:text-[15px] text-[#111111] rounded-md"
                >
                  <span className="truncate pr-2">{entry.name}</span>
                  <span className="text-center tabular-nums">{idx + 1}</span>
                  <span className="text-right tabular-nums">
                    {entry.points}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Company & Participant Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
          {/* Participant's name */}
          <div>
            <label
              htmlFor="participantName"
              className="block text-[15px] font-bold text-[#111111] mb-2"
            >
              Participant&apos;s name
            </label>
            <input
              id="participantName"
              type="text"
              autoComplete="name"
              value={companyInfo.participantName}
              onChange={(e) =>
                handleFieldChange('participantName', e.target.value)
              }
              placeholder="e.g Tobi Agboola"
              className={`tactile-input px-3.5 sm:px-4 py-3 text-[16px] ${
                errors.participantName ? 'tactile-input-error' : ''
              }`}
            />
            {errors.participantName && (
              <p className="mt-1.5 text-[12px] font-medium text-[#C81E52]">
                {errors.participantName}
              </p>
            )}
          </div>

          {/* Company name */}
          <div>
            <label
              htmlFor="companyName"
              className="block text-[15px] font-bold text-[#111111] mb-2"
            >
              Company name
            </label>
            <input
              id="companyName"
              type="text"
              autoComplete="organization"
              value={companyInfo.companyName}
              onChange={(e) => handleFieldChange('companyName', e.target.value)}
              placeholder="e.g identifine"
              className={`tactile-input px-3.5 sm:px-4 py-3 text-[16px] ${
                errors.companyName ? 'tactile-input-error' : ''
              }`}
            />
            {errors.companyName && (
              <p className="mt-1.5 text-[12px] font-medium text-[#C81E52]">
                {errors.companyName}
              </p>
            )}
          </div>

          {/* Email address */}
          <div>
            <label
              htmlFor="email"
              className="block text-[15px] font-bold text-[#111111] mb-2"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={companyInfo.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              placeholder="e.g tobi@identifine.com"
              className={`tactile-input px-3.5 sm:px-4 py-3 text-[16px] ${
                errors.email ? 'tactile-input-error' : ''
              }`}
            />
            {errors.email && (
              <p className="mt-1.5 text-[12px] font-medium text-[#C81E52]">
                {errors.email}
              </p>
            )}
          </div>

          {/* Phone number */}
          <div>
            <label
              htmlFor="phone"
              className="block text-[15px] font-bold text-[#111111] mb-2"
            >
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={companyInfo.phone}
              onChange={(e) => handleFieldChange('phone', e.target.value)}
              placeholder="e.g +234 903 000 1851"
              className={`tactile-input px-3.5 sm:px-4 py-3 text-[16px] ${
                errors.phone ? 'tactile-input-error' : ''
              }`}
            />
            {errors.phone && (
              <p className="mt-1.5 text-[12px] font-medium text-[#C81E52]">
                {errors.phone}
              </p>
            )}
          </div>

          {/* Industry */}
          <div>
            <label
              htmlFor="industry"
              className="block text-[15px] font-bold text-[#111111] mb-2"
            >
              Industry
            </label>
            <div className="relative">
              <select
                id="industry"
                value={companyInfo.industry}
                onChange={(e) => handleFieldChange('industry', e.target.value)}
                className={`tactile-input appearance-none px-3.5 sm:px-4 py-3 pr-10 text-[16px] cursor-pointer ${
                  !companyInfo.industry ? 'text-[#8C8C8C]' : 'text-[#111111]'
                } ${errors.industry ? 'tactile-input-error' : ''}`}
              >
                <option value="" disabled>
                  Select industry
                </option>
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind} className="text-[#111111]">
                    {ind}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-[#555555] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
            {errors.industry && (
              <p className="mt-1.5 text-[12px] font-medium text-[#C81E52]">
                {errors.industry}
              </p>
            )}
          </div>

          {/* Number of employees */}
          <div>
            <label
              htmlFor="employeeRange"
              className="block text-[15px] font-bold text-[#111111] mb-2"
            >
              Number of employees
            </label>
            <div className="relative">
              <select
                id="employeeRange"
                value={companyInfo.employeeRange}
                onChange={(e) =>
                  handleFieldChange('employeeRange', e.target.value)
                }
                className={`tactile-input appearance-none px-3.5 sm:px-4 py-3 pr-10 text-[16px] cursor-pointer ${
                  !companyInfo.employeeRange
                    ? 'text-[#8C8C8C]'
                    : 'text-[#111111]'
                } ${errors.employeeRange ? 'tactile-input-error' : ''}`}
              >
                <option value="" disabled>
                  Select range
                </option>
                {EMPLOYEE_RANGES.map((range) => (
                  <option key={range} value={range} className="text-[#111111]">
                    {range}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-[#555555] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
            {errors.employeeRange && (
              <p className="mt-1.5 text-[12px] font-medium text-[#C81E52]">
                {errors.employeeRange}
              </p>
            )}
          </div>

          {/* Participant's professional role */}
          <div>
            <label
              htmlFor="role"
              className="block text-[15px] font-bold text-[#111111] mb-2"
            >
              Participant&apos;s professional role
            </label>
            <input
              id="role"
              type="text"
              autoComplete="organization-title"
              value={companyInfo.role}
              onChange={(e) => handleFieldChange('role', e.target.value)}
              placeholder="e.g HR manager"
              className={`tactile-input px-3.5 sm:px-4 py-3 text-[16px] ${
                errors.role ? 'tactile-input-error' : ''
              }`}
            />
            {errors.role && (
              <p className="mt-1.5 text-[12px] font-medium text-[#C81E52]">
                {errors.role}
              </p>
            )}
          </div>

          {/* Primary CTA */}
          <div className="pt-3 sm:pt-4">
            <button
              type="submit"
              className="tactile-btn tactile-gold w-full py-3.5 text-[16px] font-medium"
            >
              Start identity challenge
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
