export const SEED_LEADERBOARD = [
  { id: 'seed-cr8', name: 'HR (CR8)', points: 83, isSeed: true },
  { id: 'seed-xtreme', name: 'HR (Xtreme cards)', points: 78, isSeed: true },
  { id: 'seed-appends', name: 'HR (Appends)', points: 75, isSeed: true },
];

export const INDUSTRIES = [
  'Technology & Software',
  'Financial Services & Banking',
  'Healthcare & Life Sciences',
  'Manufacturing & Industrial',
  'Retail & Consumer Goods',
  'Telecommunications',
  'Education & Research',
  'Energy & Utilities',
  'Government & Public Sector',
  'Professional & Business Services',
  'Hospitality & Travel',
  'Other',
];

export const EMPLOYEE_RANGES = [
  '1 – 10',
  '11 – 50',
  '51 – 200',
  '201 – 500',
  '501 – 1,000',
  '1,000+',
];

export const PILLARS = [
  {
    id: 'employee_identity',
    headerTitle: 'Employee identity management assessment',
    resultLabel: 'Employee identity management:',
    opportunityTitle: 'Employee identity management',
    barColor: '#3CE063',
    opportunityCopy:
      'Your organisation has room to strengthen how employee credentials are issued and kept up to date. Consider introducing a structured, centralised process for managing employee identification and credential updates.',
  },
  {
    id: 'visitor_access',
    headerTitle: 'Visitor & access identity',
    resultLabel: 'Visitor & access identity:',
    opportunityTitle: 'Visitor and access identity',
    barColor: '#F4CB46',
    opportunityCopy:
      'Your organisation reports more developed employee identification processes than visitor identity processes. Consider reviewing visitor registration, temporary credentials and the management of access permissions.',
  },
  {
    id: 'digital_experience',
    headerTitle: 'Digital identity experience',
    resultLabel: 'Digital identity experience:',
    opportunityTitle: 'Digital identity experience',
    barColor: '#3B95EB',
    opportunityCopy:
      'Your physical identification can work much harder when connected to digital touchpoints. Consider introducing smart digital credentials that let employees and visitors seamlessly access relevant organisational information.',
  },
  {
    id: 'identity_governance',
    headerTitle: 'Identity governance',
    resultLabel: 'Identity governance:',
    opportunityTitle: 'Identity governance',
    barColor: '#F4CB46',
    opportunityCopy:
      'Inconsistent identity standards across teams or locations can create security and operational gaps. Consider establishing centralised identity policies, clear responsibilities and a unified records system.',
  },
  {
    id: 'identity_lifecycle',
    headerTitle: 'Identity continuity and lifecycle',
    resultLabel: 'Identity continuity & lifecycle:',
    opportunityTitle: 'Identity continuity and lifecycle',
    barColor: '#3B95EB',
    opportunityCopy:
      'Disconnected onboarding, card replacement and offboarding steps increase operational friction and risk. Consider coordinating every stage of the employee identity lifecycle from day one through exit.',
  },
];

export const QUESTIONS = [
  {
    id: 1,
    pillarId: 'employee_identity',
    headerTitle: 'Employee identity management assessment',
    prompt: 'How does your organisation currently manage employee identification?',
    options: [
      { key: 'A', score: 0, variant: 'pink', text: 'A) Conventional ID cards' },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) We have structured employee identification process',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) We use standardised identity solutions',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) We have an integrated identity management process.',
      },
    ],
  },
  {
    id: 2,
    pillarId: 'employee_identity',
    headerTitle: 'Employee identity management assessment',
    prompt:
      'How do you manage employee identity information when details change?',
    options: [
      {
        key: 'A',
        score: 0,
        variant: 'pink',
        text: 'A) Updates are handled manually when necessary.',
      },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) HR maintains records and updates them periodically.',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) We have a defined process for updating employee credentials',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) Changes are managed through a centralised and structured system.',
      },
    ],
  },
  {
    id: 3,
    pillarId: 'visitor_access',
    headerTitle: 'Visitor & access identity',
    prompt:
      'How do you currently identify visitors entering your organisation?',
    options: [
      {
        key: 'A',
        score: 0,
        variant: 'pink',
        text: 'A) Manual registration or verbal confirmation.',
      },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) Paper visitor registers and temporary badges.',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) Digital visitor registration or identification.',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) A structured visitor identity and access management process.',
      },
    ],
  },
  {
    id: 4,
    pillarId: 'visitor_access',
    headerTitle: 'Visitor & access identity',
    prompt: 'What happens when an employee leaves your organisation?',
    options: [
      {
        key: 'A',
        score: 0,
        variant: 'pink',
        text: 'A) Their ID card is collected when possible.',
      },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) HR notifies the relevant department.',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) Their credentials are deactivated through a defined process.',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) Their identity and associated access permissions are systematically reviewed and revoked.',
      },
    ],
  },
  {
    id: 5,
    pillarId: 'digital_experience',
    headerTitle: 'Digital identity experience',
    prompt:
      'Does your organisation use digital solutions to complement physical employee identification?',
    options: [
      {
        key: 'A',
        score: 0,
        variant: 'pink',
        text: 'A) No, we primarily rely on physical identification.',
      },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) We are exploring digital identity solutions.',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) We use some digital identity features.',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) We have integrated digital identity experiences into our processes.',
      },
    ],
  },
  {
    id: 6,
    pillarId: 'digital_experience',
    headerTitle: 'Digital identity experience',
    prompt:
      'How easily can employees or visitors access relevant organisational information through their identity credentials?',
    options: [
      {
        key: 'A',
        score: 0,
        variant: 'pink',
        text: 'A) They generally need to contact HR or reception.',
      },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) Some information is available through digital channels.',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) We provide digital access to selected information.',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) Our identity credentials connect users to structured digital experiences.',
      },
    ],
  },
  {
    id: 7,
    pillarId: 'identity_governance',
    headerTitle: 'Identity governance',
    prompt:
      'Does your organisation have a consistent approach to employee identification across departments or locations?',
    options: [
      {
        key: 'A',
        score: 0,
        variant: 'pink',
        text: 'A) No, different departments manage things differently.',
      },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) We have some standard procedures.',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) We follow a defined organisational standard.',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) Our identity processes are centrally governed and consistently implemented.',
      },
    ],
  },
  {
    id: 8,
    pillarId: 'identity_governance',
    headerTitle: 'Identity governance',
    prompt:
      'How do you manage employee identity records and related credentials?',
    options: [
      {
        key: 'A',
        score: 0,
        variant: 'pink',
        text: 'A) Records are kept in separate documents or spreadsheets.',
      },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) HR maintains a central employee database.',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) We use defined systems and procedures to manage identity information.',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) We have structured identity governance, defined responsibilities and controlled processes.',
      },
    ],
  },
  {
    id: 9,
    pillarId: 'identity_lifecycle',
    headerTitle: 'Identity continuity and lifecycle',
    prompt:
      'What happens when an employee loses their identification card or needs a replacement?',
    options: [
      {
        key: 'A',
        score: 0,
        variant: 'pink',
        text: 'A) They report it and request a new card manually.',
      },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) HR handles the replacement through an established procedure.',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) We have a documented replacement and reissuance process.',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) We have a structured process that also considers the status of previous credentials.',
      },
    ],
  },
  {
    id: 10,
    pillarId: 'identity_lifecycle',
    headerTitle: 'Identity continuity and lifecycle',
    prompt:
      "How does your organisation manage identity throughout an employee's journey, from onboarding to exit?",
    options: [
      {
        key: 'A',
        score: 0,
        variant: 'pink',
        text: 'A) Different processes are handled separately.',
      },
      {
        key: 'B',
        score: 1,
        variant: 'green',
        text: 'B) HR coordinates the various stages manually.',
      },
      {
        key: 'C',
        score: 2,
        variant: 'gold',
        text: 'C) We have defined procedures for each stage.',
      },
      {
        key: 'D',
        score: 3,
        variant: 'blue',
        text: 'D) We have a coordinated identity lifecycle process.',
      },
    ],
  },
];

export const MATURITY_LEVELS = [
  {
    code: '01. Identity Foundations',
    range: '0–39%',
    min: 0,
    max: 39,
    label: 'Emerging',
    recommendedFocus: 'Identity discovery and foundational improvements.',
  },
  {
    code: '02. Identity in Progress',
    range: '40–59%',
    min: 40,
    max: 59,
    label: 'Developing',
    recommendedFocus: 'Process improvement and identity architecture.',
  },
  {
    code: '03. Connected Identity',
    range: '60–79%',
    min: 60,
    max: 79,
    label: 'Established',
    recommendedFocus: 'Digital experiences, integration and optimisation.',
  },
  {
    code: '04. Identity Excellence',
    range: '80–100%',
    min: 80,
    max: 100,
    label: 'Advanced',
    recommendedFocus:
      'Advanced identity experiences and continuous improvement.',
  },
];

export function getMaturityLevel(scorePercent) {
  return (
    MATURITY_LEVELS.find(
      (level) => scorePercent >= level.min && scorePercent <= level.max
    ) || MATURITY_LEVELS[0]
  );
}

/**
 * Computes total score, maturity level, 5-pillar breakdown, and lowest-scoring pillar.
 * answers: Record<questionId, optionKey ('A' | 'B' | 'C' | 'D')>
 */
export function calculateAssessmentResults(answers) {
  let totalPoints = 0;
  const pillarTotals = Object.fromEntries(PILLARS.map((p) => [p.id, 0]));

  for (const question of QUESTIONS) {
    const selectedKey = answers[question.id];
    const matchedOption = question.options.find((o) => o.key === selectedKey);
    const pts = matchedOption ? matchedOption.score : 0;
    totalPoints += pts;
    pillarTotals[question.pillarId] += pts;
  }

  const maxTotal = QUESTIONS.length * 3; // 30
  const scorePercent = Math.round((totalPoints / maxTotal) * 100);
  const maturityLevel = getMaturityLevel(scorePercent);

  const pillarBreakdown = PILLARS.map((pillar) => {
    const points = pillarTotals[pillar.id];
    const percent = Math.round((points / 6) * 100);
    return {
      ...pillar,
      points,
      maxPoints: 6,
      percent,
    };
  });

  // Identify lowest scoring pillar (deterministic tie-breaker)
  const lowestScore = Math.min(...pillarBreakdown.map((p) => p.percent));
  const lowestPillars = pillarBreakdown.filter((p) => p.percent === lowestScore);
  const biggestOpportunity =
    lowestPillars.find((p) => p.id === 'visitor_access') || lowestPillars[0];

  const isPerfectScore = scorePercent === 100;

  return {
    totalPoints,
    maxTotal,
    scorePercent,
    maturityLevel,
    pillarBreakdown,
    biggestOpportunity: isPerfectScore
      ? {
          ...biggestOpportunity,
          opportunityTitle: 'Continuous identity excellence',
          opportunityCopy:
            'Your organisation demonstrates strong identity maturity across every pillar. Focus on sustaining governance standards, auditing access regularly, and adopting next-generation digital identity innovations.',
        }
      : biggestOpportunity,
  };
}
