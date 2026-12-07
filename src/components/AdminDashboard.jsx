import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  Lock,
  LogOut,
  MessageSquareText,
  QrCode,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  MATURITY_LEVELS,
  PILLARS,
  QUESTIONS,
  calculateAssessmentResults,
  getMaturityLevel,
} from '../data/assessment';
import { downloadResultsPdf } from '../utils/pdfExport';
import { IdentifineLogo } from './BrandAssets';

const SESSION_KEY = 'identifine_admin_pwd';

function formatRefId(id) {
  return `ID-${String(id || '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 6)
    .toUpperCase()}`;
}

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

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
    'Reference ID',
    'Submitted At',
    'Company Name',
    'Participant Name',
    'Professional Role',
    'Industry',
    'Phone Number',
    'Number of Employees',
    'Consultation Email',
    'Total Points (out of 30)',
    'Identity Score (%)',
    'Maturity Level',
    'Maturity Band',
    'Recommended Focus',
    'Employee Identity (%)',
    'Visitor & Access (%)',
    'Digital Experience (%)',
    'Identity Governance (%)',
    'Continuity & Lifecycle (%)',
    'Biggest Improvement Opportunity',
    'Consultation Requested',
    'Consultation Message',
    ...QUESTIONS.map((q) => `Q${q.id} (${q.headerTitle})`),
  ];

  const rows = submissions.map((sub) => {
    const computed = buildResultsFromSubmission(sub);
    const pillarMap = new Map(
      computed.pillarBreakdown.map((p) => [p.id, p.percent])
    );
    const answers = sub.answers || {};

    return [
      formatRefId(sub.id),
      formatDateTime(sub.created_at),
      sub.company_name,
      sub.participant_name,
      sub.role,
      sub.industry,
      sub.phone || '',
      sub.employee_range,
      sub.email || '',
      computed.totalPoints,
      `${computed.scorePercent}%`,
      computed.maturityLevel.label,
      computed.maturityLevel.code,
      computed.maturityLevel.recommendedFocus,
      `${pillarMap.get('employee_identity') ?? 0}%`,
      `${pillarMap.get('visitor_access') ?? 0}%`,
      `${pillarMap.get('digital_experience') ?? 0}%`,
      `${pillarMap.get('identity_governance') ?? 0}%`,
      `${pillarMap.get('identity_lifecycle') ?? 0}%`,
      computed.biggestOpportunity.opportunityTitle,
      sub.consultation_requested ? 'Yes' : 'No',
      sub.consultation_message || '',
      ...QUESTIONS.map((q) => {
        const key = answers[q.id] || answers[String(q.id)] || '';
        const opt = q.options.find((o) => o.key === key);
        return opt ? `${opt.text} [${opt.score} pts]` : '';
      }),
    ];
  });

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `identifine-hr-records-${new Date()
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
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [showRubricGuide, setShowRubricGuide] = useState(false);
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
      const list = Array.isArray(data.submissions) ? data.submissions : [];
      setSubmissions(list);
      // Automatically expand the newest submission for instant documented visibility
      if (list.length > 0) {
        setExpandedIds(new Set([list[0].id]));
      }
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
    setExpandedIds(new Set());
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleDelete = async (id, companyName) => {
    const confirmed = window.confirm(
      `Delete the record for "${companyName}"? This cannot be undone.`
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
        formatRefId(sub.id),
        sub.company_name,
        sub.participant_name,
        sub.phone,
        sub.email,
        sub.industry,
        sub.role,
        sub.biggest_opportunity,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [submissions, search, levelFilter]);

  const allExpanded =
    filteredSubmissions.length > 0 &&
    filteredSubmissions.every((s) => expandedIds.has(s.id));

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(filteredSubmissions.map((s) => s.id)));
    }
  };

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
                Admin Results Archive
              </h1>
            </div>
            <p className="text-[13.5px] text-[#555555] mb-5">
              Sign in to review every documented assessment record, inspect
              pillar scores &amp; Q1–Q10 audit trails, and export PDF or CSV
              reports.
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
              Admin Archive
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRubricGuide((v) => !v)}
              className="px-3 py-2 rounded-lg text-[13px] font-medium bg-white/10 hover:bg-white/20 text-white flex items-center gap-1.5 transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Scoring Guide</span>
            </button>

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
        {/* Optional Collapsible Scoring Documentation Reference */}
        {showRubricGuide && (
          <section className="bg-white border-2 border-[#111111] rounded-xl p-4 sm:p-5 shadow-[3px_4px_0px_#111111]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-[15px] font-bold text-[#111111] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#DFAC1A]" />
                <span>Assessment Scoring &amp; Maturity Documentation</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowRubricGuide(false)}
                className="text-[12px] font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-[13px] text-[#444444] mb-3">
              Each of the 10 questions scores <strong>A = 0 pts</strong>,{' '}
              <strong>B = 1 pt</strong>, <strong>C = 2 pts</strong>,{' '}
              <strong>D = 3 pts</strong> (max <strong>30 pts</strong> overall;{' '}
              <strong>6 pts</strong> per pillar across 5 pillars).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {MATURITY_LEVELS.map((lvl) => (
                <div
                  key={lvl.code}
                  className="p-3 rounded-lg bg-[#FFF9E6] border border-[#E5D394] text-[12px]"
                >
                  <p className="font-bold text-[#111111]">
                    {lvl.label} ({lvl.range})
                  </p>
                  <p className="text-[11px] font-medium text-[#9A7407]">
                    {lvl.code}
                  </p>
                  <p className="mt-1 text-[#444444]">{lvl.recommendedFocus}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* KPI Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white border-2 border-[#111111] rounded-xl p-4 shadow-[3px_4px_0px_#111111]">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#666666]">
              Documented Records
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
              Consultations Requested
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

        {/* Search, Filter & Expand-All Toolbar */}
        <section className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ref ID, company, participant, role, industry, or email..."
              className="tactile-input pl-10 pr-4 py-2.5 text-[16px]"
            />
          </div>

          <div className="relative sm:w-[230px] shrink-0">
            <select
              aria-label="Filter by maturity level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="tactile-input w-full px-3.5 py-2.5 pr-10 text-[16px] cursor-pointer"
            >
              <option value="ALL">All maturity levels</option>
              <option value="Emerging">Emerging (0–39%)</option>
              <option value="Developing">Developing (40–59%)</option>
              <option value="Established">Established (60–79%)</option>
              <option value="Advanced">Advanced (80–100%)</option>
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#111111] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>

          {filteredSubmissions.length > 0 && (
            <button
              type="button"
              onClick={toggleExpandAll}
              className="px-4 py-2.5 rounded-lg border-2 border-[#727272] bg-white text-[13.5px] font-semibold text-[#111111] shadow-[3px_4px_0px_#727272] hover:bg-[#FAF6EA] transition cursor-pointer shrink-0"
            >
              {allExpanded ? 'Collapse All' : 'Expand All'}
            </button>
          )}
        </section>

        {/* Documented Submission Dossiers */}
        {filteredSubmissions.length === 0 ? (
          <div className="bg-white border-2 border-[#727272] rounded-xl p-10 text-center shadow-[3px_4px_0px_#727272]">
            <p className="text-[16px] font-bold text-[#111111]">
              {submissions.length === 0
                ? 'No assessments recorded yet'
                : 'No records match your search'}
            </p>
            <p className="mt-1.5 text-[13.5px] text-[#666666]">
              {submissions.length === 0
                ? 'Completed assessments will automatically appear here with full pillar breakdowns and Q1–Q10 answers.'
                : 'Try clearing your search or maturity filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubmissions.map((sub) => {
              const isExpanded = expandedIds.has(sub.id);
              const results = buildResultsFromSubmission(sub);
              const refCode = formatRefId(sub.id);

              return (
                <article
                  key={sub.id}
                  className="bg-white border-2 border-[#111111] rounded-xl shadow-[3px_4px_0px_#111111] overflow-hidden"
                >
                  {/* Record Header Row */}
                  <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#111111] text-[#F4CB46]">
                          {refCode}
                        </span>
                        <h2 className="text-[18px] font-bold text-[#111111]">
                          {sub.company_name}
                        </h2>
                        <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-[#F4CB46] text-[#111111] border border-[#5D4E15]">
                          {results.scorePercent}% · {results.maturityLevel.label}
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
                          ? ` (${sub.employee_range} employees)`
                          : ''}
                      </p>

                      <p className="text-[12.5px] text-[#555555] flex flex-wrap gap-x-4 gap-y-1">
                        <span>Submitted: {formatDateTime(sub.created_at)}</span>
                        <span>
                          Score: {results.totalPoints}/{results.maxTotal} pts
                        </span>
                        <span>
                          Top Gap:{' '}
                          <strong className="text-[#111111]">
                            {results.biggestOpportunity.opportunityTitle}
                          </strong>
                        </span>
                        {sub.phone && (
                          <span>
                            Phone:{' '}
                            <strong className="text-[#111111]">
                              {sub.phone}
                            </strong>
                          </span>
                        )}
                        {sub.email && (
                          <span>
                            Consultation Email:{' '}
                            <strong className="text-[#111111]">
                              {sub.email}
                            </strong>
                          </span>
                        )}
                      </p>
                    </div>

                    {/* Row Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDownloadIndividualPdf(sub)}
                        disabled={downloadingId === sub.id}
                        className="tactile-btn tactile-gold px-3.5 py-2 text-[13px] font-semibold flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {downloadingId === sub.id
                            ? 'Generating...'
                            : 'Download PDF'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleExpand(sub.id)}
                        className="px-3.5 py-2 rounded-lg border-2 border-[#727272] bg-[#FAF6EA] text-[13px] font-semibold text-[#111111] flex items-center gap-1 cursor-pointer"
                      >
                        <span>
                          {isExpanded ? 'Hide Record' : 'Full Record'}
                        </span>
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

                  {/* Full Documented Dossier */}
                  {isExpanded && (
                    <div className="border-t-2 border-[#111111] bg-[#FFFDF5] p-4 sm:p-5 space-y-5">
                      {/* Section 1 & 2: Organisation Profile + Maturity Assessment */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="bg-white border border-[#E2DAC0] rounded-lg p-4">
                          <h3 className="text-[13px] font-bold uppercase tracking-wide text-[#555555] flex items-center gap-1.5 mb-3">
                            <Building2 className="w-4 h-4 text-[#DFAC1A]" />
                            <span>1. Organisation Profile</span>
                          </h3>
                          <dl className="grid grid-cols-2 gap-y-2 gap-x-3 text-[13px]">
                            <div>
                              <dt className="text-[11px] text-[#777777]">
                                Company Name
                              </dt>
                              <dd className="font-semibold text-[#111111]">
                                {sub.company_name || '—'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-[#777777]">
                                Participant Name
                              </dt>
                              <dd className="font-semibold text-[#111111]">
                                {sub.participant_name || '—'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-[#777777]">
                                Professional Role
                              </dt>
                              <dd className="font-medium text-[#111111]">
                                {sub.role || '—'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-[#777777]">
                                Industry
                              </dt>
                              <dd className="font-medium text-[#111111]">
                                {sub.industry || '—'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-[#777777]">
                                Phone Number
                              </dt>
                              <dd className="font-medium text-[#111111]">
                                {sub.phone || 'Not provided'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-[#777777]">
                                Number of Employees
                              </dt>
                              <dd className="font-medium text-[#111111]">
                                {sub.employee_range || '—'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-[#777777]">
                                Consultation Email
                              </dt>
                              <dd className="font-medium text-[#111111] break-all">
                                {sub.email || 'Not provided'}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        <div className="bg-white border border-[#E2DAC0] rounded-lg p-4">
                          <h3 className="text-[13px] font-bold uppercase tracking-wide text-[#555555] flex items-center gap-1.5 mb-3">
                            <ClipboardCheck className="w-4 h-4 text-[#DFAC1A]" />
                            <span>2. Maturity Evaluation &amp; Focus</span>
                          </h3>
                          <div className="space-y-2 text-[13px]">
                            <p>
                              <span className="text-[#666666]">
                                Overall Score:{' '}
                              </span>
                              <strong className="text-[#111111]">
                                {results.scorePercent}% ({results.totalPoints}/
                                {results.maxTotal} points)
                              </strong>
                            </p>
                            <p>
                              <span className="text-[#666666]">
                                Maturity Band:{' '}
                              </span>
                              <strong className="text-[#C4900B]">
                                {results.maturityLevel.label} (
                                {results.maturityLevel.code})
                              </strong>
                            </p>
                            <p>
                              <span className="text-[#666666]">
                                Recommended Focus:{' '}
                              </span>
                              <span className="text-[#222222]">
                                {results.maturityLevel.recommendedFocus}
                              </span>
                            </p>
                            <div className="pt-1 border-t border-[#EFEAD6]">
                              <p className="font-bold text-[#111111]">
                                Biggest Opportunity:{' '}
                                <span className="text-[#C4900B]">
                                  {results.biggestOpportunity.opportunityTitle}
                                </span>
                              </p>
                              <p className="mt-1 text-[12px] text-[#444444] leading-relaxed">
                                {results.biggestOpportunity.opportunityCopy}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 3: 5-Pillar Performance Breakdown */}
                      <div className="bg-white border border-[#E2DAC0] rounded-lg p-4">
                        <h3 className="text-[13px] font-bold uppercase tracking-wide text-[#555555] mb-3">
                          3. Pillar-by-Pillar Score Breakdown
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                          {results.pillarBreakdown.map((pillar) => (
                            <div
                              key={pillar.id}
                              className="p-3 rounded-lg bg-[#FFFDF5] border border-[#EAE2C8]"
                            >
                              <p className="text-[12px] font-semibold text-[#111111] min-h-[34px]">
                                {pillar.opportunityTitle}
                              </p>
                              <p className="mt-1 text-[18px] font-bold text-[#111111] tabular-nums">
                                {pillar.percent}%
                                <span className="text-[11px] font-normal text-[#666666] ml-1">
                                  ({pillar.points}/6)
                                </span>
                              </p>
                              <div className="mt-2 w-full h-2 rounded-full bg-[#4A4A4A] overflow-hidden">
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
                      </div>

                      {/* Section 4: Consultation Log (if requested) */}
                      {sub.consultation_requested && (
                        <div className="bg-[#F0FDF4] border border-[#86EFAC] rounded-lg p-4">
                          <h3 className="text-[13px] font-bold uppercase tracking-wide text-[#145423] flex items-center gap-1.5 mb-2">
                            <MessageSquareText className="w-4 h-4" />
                            <span>4. Consultation Request Details</span>
                          </h3>
                          {sub.phone && (
                          <span>
                            Phone:{' '}
                            <strong className="text-[#111111]">
                              {sub.phone}
                            </strong>
                          </span>
                        )}
                        {sub.email && (
                            <p className="text-[12.5px] text-[#145423] mb-1.5">
                              <strong>Reply Email:</strong> {sub.email}
                            </p>
                          )}
                          <p className="text-[12.5px] text-[#1F2937] whitespace-pre-line bg-white/80 p-3 rounded border border-[#BBF7D0]">
                            {sub.consultation_message ||
                              'Participant initiated WhatsApp consultation request.'}
                          </p>
                        </div>
                      )}

                      {/* Section 5: Complete Q1–Q10 Audit Trail */}
                      <div className="bg-white border border-[#E2DAC0] rounded-lg p-4">
                        <h3 className="text-[13px] font-bold uppercase tracking-wide text-[#555555] mb-3">
                          {sub.consultation_requested ? '5' : '4'}. Complete
                          Response Audit Trail (Q1 – Q10)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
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
                                className="text-[12.5px] p-3 rounded-lg bg-[#FFFDF7] border border-[#EAE2C8]"
                              >
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#9A7407]">
                                    Q{String(q.id).padStart(2, '0')} ·{' '}
                                    {q.headerTitle}
                                  </span>
                                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#111111] text-white shrink-0">
                                    {matched ? `${matched.score}/3 pts` : '—'}
                                  </span>
                                </div>
                                <p className="font-semibold text-[#111111] leading-snug">
                                  {q.prompt}
                                </p>
                                <p className="mt-1 text-[#444444]">
                                  {matched
                                    ? matched.text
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
