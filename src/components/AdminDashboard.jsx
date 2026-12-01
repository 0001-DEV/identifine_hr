import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  Lock,
  LogOut,
  MessageCircle,
  QrCode,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  PILLARS,
  QUESTIONS,
  calculateAssessmentResults,
  getMaturityLevel,
} from '../data/assessment';
import { downloadResultsPdf } from '../utils/pdfExport';
import { IdentifineLogo } from './BrandAssets';

const SESSION_KEY = 'identifine_admin_pwd';

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildResultsFromSubmission(sub) {
  if (sub.answers && Object.keys(sub.answers).length > 0) {
    return calculateAssessmentResults(sub.answers);
  }
  const maturityLevel = getMaturityLevel(sub.score_percent || 0);
  const pillarMap = new Map(
    (Array.isArray(sub.pillar_breakdown) ? sub.pillar_breakdown : []).map(
      (p) => [p.id, p]
    )
  );
  const pillarBreakdown = PILLARS.map((pillar) => {
    const saved = pillarMap.get(pillar.id);
    return {
      ...pillar,
      points: saved?.points ?? 0,
      maxPoints: 6,
      percent: saved?.percent ?? 0,
    };
  });
  const lowest =
    pillarBreakdown.find(
      (p) =>
        p.opportunityTitle.toLowerCase() ===
        String(sub.biggest_opportunity || '').toLowerCase()
    ) || pillarBreakdown[0];

  return {
    totalPoints: sub.total_points ?? 0,
    maxTotal: 30,
    scorePercent: sub.score_percent ?? 0,
    maturityLevel,
    pillarBreakdown,
    biggestOpportunity: lowest,
  };
}

function exportSubmissionsCsv(submissions) {
  const headers = [
    'Submitted At',
    'Participant Name',
    'Company Name',
    'Email',
    'Phone',
    'Role',
    'Industry',
    'Employees',
    'Total Points (out of 30)',
    'Identity Score (%)',
    'Maturity Level',
    'Employee Identity (%)',
    'Visitor & Access (%)',
    'Digital Experience (%)',
    'Identity Governance (%)',
    'Continuity & Lifecycle (%)',
    'Biggest Improvement Opportunity',
    'Consultation Requested',
    ...QUESTIONS.map((q) => `Q${q.id}`),
  ];

  const rows = submissions.map((sub) => {
    const pillarMap = new Map(
      (Array.isArray(sub.pillar_breakdown) ? sub.pillar_breakdown : []).map(
        (p) => [p.id, p.percent]
      )
    );
    const answers = sub.answers || {};
    return [
      sub.created_at ? new Date(sub.created_at).toLocaleString('en-GB') : '',
      sub.participant_name,
      sub.company_name,
      sub.email,
      sub.phone,
      sub.role,
      sub.industry,
      sub.employee_range,
      sub.total_points,
      `${sub.score_percent}%`,
      sub.maturity_level,
      `${pillarMap.get('employee_identity') ?? ''}%`,
      `${pillarMap.get('visitor_access') ?? ''}%`,
      `${pillarMap.get('digital_experience') ?? ''}%`,
      `${pillarMap.get('identity_governance') ?? ''}%`,
      `${pillarMap.get('identity_lifecycle') ?? ''}%`,
      sub.biggest_opportunity,
      sub.consultation_requested ? 'Yes' : 'No',
      ...QUESTIONS.map((q) => answers[q.id] || answers[String(q.id)] || ''),
    ];
  });

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `identifine-hr-submissions-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AdminDashboard({ onOpenQr, onGoHome }) {
  const [password, setPassword] = useState(
    () => sessionStorage.getItem(SESSION_KEY) || ''
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupWarning, setSetupWarning] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchSubmissions = async (pwd) => {
    setLoading(true);
    setError('');
    setSetupWarning('');
    try {
      const res = await fetch('/api/submissions', {
        headers: {
          'x-admin-password': pwd,
        },
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 503) {
        setSetupWarning(
          data.error ||
            'Database or ADMIN_PASSWORD is not configured on Vercel yet.'
        );
        setIsAuthenticated(false);
        return false;
      }

      if (res.status === 401) {
        sessionStorage.removeItem(SESSION_KEY);
        setIsAuthenticated(false);
        setError('Incorrect admin password.');
        return false;
      }

      if (!res.ok) {
        setError(data.error || 'Could not load submissions.');
        return false;
      }

      sessionStorage.setItem(SESSION_KEY, pwd);
      setPassword(pwd);
      setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
      setIsAuthenticated(true);
      return true;
    } catch {
      setError('Network error while connecting to /api/submissions.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (password) {
      fetchSubmissions(password);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      setError('Please enter the admin password.');
      return;
    }
    await fetchSubmissions(passwordInput.trim());
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setPassword('');
    setPasswordInput('');
    setIsAuthenticated(false);
    setSubmissions([]);
  };

  const handleDelete = async (id, companyName) => {
    const confirmed = window.confirm(
      `Delete the submission from "${companyName}"? This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(
        `/api/submissions?id=${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: { 'x-admin-password': password },
        }
      );
      if (res.ok) {
        setSubmissions((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const handleDownloadIndividualPdf = async (sub) => {
    if (downloadingId) return;
    setDownloadingId(sub.id);
    try {
      const results = buildResultsFromSubmission(sub);
      await downloadResultsPdf({
        companyInfo: {
          participantName: sub.participant_name,
          companyName: sub.company_name,
          email: sub.email,
          phone: sub.phone,
          role: sub.role,
          industry: sub.industry,
          employeeRange: sub.employee_range,
        },
        results,
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredSubmissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((sub) => {
      if (levelFilter !== 'ALL' && sub.maturity_level !== levelFilter) {
        return false;
      }
      if (!q) return true;
      return [
        sub.company_name,
        sub.participant_name,
        sub.email,
        sub.phone,
        sub.industry,
        sub.role,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [submissions, search, levelFilter]);

  const stats = useMemo(() => {
    const total = submissions.length;
    const avgScore = total
      ? Math.round(
          submissions.reduce((sum, s) => sum + (Number(s.score_percent) || 0), 0) /
            total
        )
      : 0;
    const consultations = submissions.filter(
      (s) => s.consultation_requested
    ).length;

    const oppCounts = {};
    for (const s of submissions) {
      if (s.biggest_opportunity) {
        oppCounts[s.biggest_opportunity] =
          (oppCounts[s.biggest_opportunity] || 0) + 1;
      }
    }
    const topOpportunity =
      Object.entries(oppCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

    return { total, avgScore, consultations, topOpportunity };
  }, [submissions]);

  // Login Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-dvh-safe w-full bg-[#161616] flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] bg-[#FFF9E6] rounded-[22px] overflow-hidden border-2 border-[#111111] shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
          <div className="bg-black px-6 py-6 border-b-[3px] border-[#F4CB46] flex items-center justify-between">
            <IdentifineLogo />
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F4CB46]/20 text-[#F4CB46] border border-[#F4CB46]/40">
              Admin
            </span>
          </div>

          <div className="p-6">
            <div className="flex items-center gap-2.5 mb-2">
              <Lock className="w-5 h-5 text-[#111111]" />
              <h1 className="text-[20px] font-bold text-[#111111]">
                Admin Results Portal
              </h1>
            </div>
            <p className="text-[13.5px] text-[#555555] mb-5">
              Sign in to view all participant assessments, inspect pillar
              breakdowns, and download PDF or Excel (CSV) reports.
            </p>

            {setupWarning && (
              <div className="mb-5 p-3.5 rounded-lg bg-[#FFF3CD] border-2 border-[#5D4E15] text-[12.5px] text-[#3E3208] leading-relaxed">
                <p className="font-bold mb-1">Vercel Setup Needed</p>
                <p>{setupWarning}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="adminPassword"
                  className="block text-[14px] font-bold text-[#111111] mb-2"
                >
                  Admin password
                </label>
                <input
                  id="adminPassword"
                  type="password"
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className="tactile-input px-4 py-3 text-[16px]"
                />
              </div>

              {error && (
                <p role="alert" className="text-[13px] font-medium text-[#C81E52]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="tactile-btn tactile-gold w-full py-3.5 text-[16px] font-semibold disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Access Admin Dashboard'}
              </button>
            </form>

            <button
              type="button"
              onClick={onGoHome}
              className="mt-4 w-full text-center text-[13px] font-medium text-[#5A5A5A] hover:text-[#111111] cursor-pointer"
            >
              ← Back to Identifine Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-dvh-safe w-full bg-[#FFF9E6] text-[#111111]">
      {/* Dark Branded Top Bar */}
      <header className="sticky top-0 z-20 bg-black text-white border-b-[3px] border-[#F4CB46] px-4 sm:px-6 py-3.5 safe-top">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <IdentifineLogo />
            <span className="hidden sm:inline-block text-[12px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F4CB46]/15 text-[#F4CB46] border border-[#F4CB46]/40">
              Admin Dashboard
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchSubmissions(password)}
              disabled={loading}
              className="px-3 py-2 rounded-lg text-[13px] font-medium bg-white/10 hover:bg-white/20 text-white flex items-center gap-1.5 transition cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={onOpenQr}
              className="px-3 py-2 rounded-lg text-[13px] font-medium bg-white/10 hover:bg-white/20 text-white flex items-center gap-1.5 transition cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">QR Code</span>
            </button>

            <button
              type="button"
              onClick={() => exportSubmissionsCsv(filteredSubmissions)}
              disabled={filteredSubmissions.length === 0}
              className="px-3.5 py-2 rounded-lg text-[13px] font-semibold bg-[#F4CB46] text-[#111111] hover:brightness-105 disabled:opacity-50 flex items-center gap-1.5 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="px-3 py-2 rounded-lg text-[13px] font-medium bg-white/10 hover:bg-red-500/30 text-white flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 safe-bottom space-y-6">
        {/* KPI Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white border-2 border-[#111111] rounded-xl p-4 shadow-[3px_4px_0px_#111111]">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#666666]">
              Total Assessments
            </p>
            <p className="mt-1 text-[28px] font-bold text-[#111111] tabular-nums">
              {stats.total}
            </p>
          </div>

          <div className="bg-white border-2 border-[#111111] rounded-xl p-4 shadow-[3px_4px_0px_#111111]">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#666666]">
              Average Score
            </p>
            <p className="mt-1 text-[28px] font-bold text-[#DFAC1A] tabular-nums">
              {stats.avgScore}%
            </p>
          </div>

          <div className="bg-white border-2 border-[#111111] rounded-xl p-4 shadow-[3px_4px_0px_#111111]">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#666666]">
              Consultations Clicked
            </p>
            <p className="mt-1 text-[28px] font-bold text-[#145423] tabular-nums">
              {stats.consultations}
            </p>
          </div>

          <div className="bg-white border-2 border-[#111111] rounded-xl p-4 shadow-[3px_4px_0px_#111111]">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#666666]">
              Most Common Gap
            </p>
            <p className="mt-1.5 text-[15px] font-bold text-[#111111] leading-snug">
              {stats.topOpportunity}
            </p>
          </div>
        </section>

        {/* Search & Filter Bar */}
        <section className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, name, email, phone, or industry..."
              className="tactile-input pl-10 pr-4 py-2.5 text-[16px]"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="tactile-input sm:w-[210px] px-3.5 py-2.5 text-[16px] cursor-pointer"
          >
            <option value="ALL">All maturity levels</option>
            <option value="Emerging">Emerging (0–39%)</option>
            <option value="Developing">Developing (40–59%)</option>
            <option value="Established">Established (60–79%)</option>
            <option value="Advanced">Advanced (80–100%)</option>
          </select>
        </section>

        {/* Submissions List */}
        {filteredSubmissions.length === 0 ? (
          <div className="bg-white border-2 border-[#727272] rounded-xl p-10 text-center shadow-[3px_4px_0px_#727272]">
            <p className="text-[16px] font-bold text-[#111111]">
              {submissions.length === 0
                ? 'No assessments submitted yet'
                : 'No submissions match your search'}
            </p>
            <p className="mt-1.5 text-[13.5px] text-[#666666]">
              {submissions.length === 0
                ? 'Completed assessments will automatically appear here as soon as participants finish Question 10.'
                : 'Try clearing your search or maturity filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubmissions.map((sub) => {
              const isExpanded = expandedId === sub.id;
              const results = buildResultsFromSubmission(sub);
              const cleanPhone = String(sub.phone || '').replace(/[^\d]/g, '');

              return (
                <article
                  key={sub.id}
                  className="bg-white border-2 border-[#111111] rounded-xl shadow-[3px_4px_0px_#111111] overflow-hidden"
                >
                  <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left: Company & Contact Info */}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[17px] font-bold text-[#111111]">
                          {sub.company_name}
                        </h2>
                        <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-[#F4CB46] text-[#111111] border border-[#5D4E15]">
                          {sub.score_percent}% · {sub.maturity_level}
                        </span>
                        {sub.consultation_requested && (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#3CE063]/25 text-[#145423] border border-[#145423]">
                            Consultation Requested
                          </span>
                        )}
                      </div>

                      <p className="text-[13.5px] text-[#333333]">
                        <span className="font-semibold">
                          {sub.participant_name}
                        </span>
                        {sub.role ? ` · ${sub.role}` : ''}
                        {sub.industry ? ` · ${sub.industry}` : ''}
                        {sub.employee_range
                          ? ` (${sub.employee_range} staff)`
                          : ''}
                      </p>

                      <p className="text-[13px] text-[#555555] flex flex-wrap gap-x-4 gap-y-1">
                        <span>Email: {sub.email || '—'}</span>
                        <span>Phone: {sub.phone || '—'}</span>
                        <span>
                          Date:{' '}
                          {sub.created_at
                            ? new Date(sub.created_at).toLocaleString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '—'}
                        </span>
                      </p>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDownloadIndividualPdf(sub)}
                        disabled={downloadingId === sub.id}
                        className="tactile-btn tactile-gold px-3.5 py-2 text-[13px] font-semibold flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {downloadingId === sub.id ? 'Generating...' : 'PDF'}
                        </span>
                      </button>

                      {cleanPhone && (
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tactile-btn tactile-green px-3 py-2 text-[13px] font-semibold flex items-center gap-1.5 no-underline"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : sub.id)
                        }
                        className="px-3 py-2 rounded-lg border-2 border-[#727272] bg-[#FAF6EA] text-[13px] font-semibold text-[#111111] flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide' : 'Details'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(sub.id, sub.company_name)}
                        title="Delete submission"
                        className="p-2 rounded-lg border border-[#D4D4D4] text-[#777777] hover:text-[#C81E52] hover:border-[#C81E52] transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Breakdown & All 10 Answers */}
                  {isExpanded && (
                    <div className="border-t-2 border-[#111111] bg-[#FFFDF5] p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* 5 Pillar Breakdown */}
                      <div>
                        <h3 className="text-[14px] font-bold text-[#111111] mb-3">
                          Pillar Breakdown ({sub.total_points}/30 pts)
                        </h3>
                        <div className="space-y-3">
                          {results.pillarBreakdown.map((pillar) => (
                            <div key={pillar.id}>
                              <div className="flex justify-between text-[12.5px] mb-1">
                                <span className="font-medium text-[#222222]">
                                  {pillar.opportunityTitle}
                                </span>
                                <span className="font-bold tabular-nums">
                                  {pillar.percent}% ({pillar.points}/6)
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-[#4A4A4A] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${pillar.percent}%`,
                                    backgroundColor: pillar.barColor,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 p-3 rounded-lg bg-[#FFF9E6] border border-[#E6C75A] text-[12.5px]">
                          <p className="font-bold text-[#111111]">
                            Biggest Improvement Opportunity:{' '}
                            <span className="text-[#C4900B]">
                              {sub.biggest_opportunity}
                            </span>
                          </p>
                          <p className="mt-1 text-[#444444]">
                            Recommended focus:{' '}
                            {results.maturityLevel.recommendedFocus}
                          </p>
                        </div>
                      </div>

                      {/* All 10 Answers */}
                      <div>
                        <h3 className="text-[14px] font-bold text-[#111111] mb-3">
                          Individual Answers (Q1 – Q10)
                        </h3>
                        <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                          {QUESTIONS.map((q) => {
                            const ansKey =
                              sub.answers?.[q.id] ||
                              sub.answers?.[String(q.id)];
                            const matched = q.options.find(
                              (o) => o.key === ansKey
                            );
                            return (
                              <div
                                key={q.id}
                                className="text-[12px] p-2.5 rounded-lg bg-white border border-[#E5E0CE]"
                              >
                                <p className="font-semibold text-[#111111]">
                                  Q{q.id}. {q.prompt}
                                </p>
                                <p className="mt-0.5 text-[#555555]">
                                  {matched
                                    ? `${matched.text} (${matched.score} pts)`
                                    : 'No answer recorded'}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
