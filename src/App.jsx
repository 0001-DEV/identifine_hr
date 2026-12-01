import { useEffect, useMemo, useState } from 'react';
import {
  QUESTIONS,
  SEED_LEADERBOARD,
  calculateAssessmentResults,
} from './data/assessment';
import { SplashScreen } from './components/SplashScreen';
import { CompanyInfoScreen } from './components/CompanyInfoScreen';
import { QuestionScreen } from './components/QuestionScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { ConsultationScreen } from './components/ConsultationScreen';

const LEADERBOARD_STORAGE_KEY = 'identifine_hr_leaderboard_v1';

const INITIAL_COMPANY_INFO = {
  participantName: '',
  companyName: '',
  industry: '',
  employeeRange: '',
  role: '',
};

function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return SEED_LEADERBOARD;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return SEED_LEADERBOARD;
    }
    return parsed.sort((a, b) => b.points - a.points);
  } catch {
    return SEED_LEADERBOARD;
  }
}

export default function App() {
  // Screens: 'splash' | 'company' | 'question' | 'results' | 'consultation'
  const [screen, setScreen] = useState('splash');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [companyInfo, setCompanyInfo] = useState(INITIAL_COMPANY_INFO);
  const [answers, setAnswers] = useState({});
  const [leaderboard, setLeaderboard] = useState(loadLeaderboard);
  const [latestEntryId, setLatestEntryId] = useState(null);

  const results = useMemo(
    () => calculateAssessmentResults(answers),
    [answers]
  );

  // Scroll to top on screen or question change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [screen, questionIndex]);

  const recordScoreToLeaderboard = (finalAnswers) => {
    const computed = calculateAssessmentResults(finalAnswers);
    const labelCompany = companyInfo.companyName.trim() || 'Your Company';
    const labelRole = companyInfo.role.trim();
    const displayPrefix =
      labelRole.toLowerCase().includes('hr') || !labelRole
        ? 'HR'
        : companyInfo.participantName.trim().split(' ')[0] || 'HR';

    const entryId = `user-${Date.now()}`;
    const newEntry = {
      id: entryId,
      name: `${displayPrefix} (${labelCompany})`,
      points: computed.scorePercent,
      isSeed: false,
    };

    setLeaderboard((prev) => {
      const updated = [...prev, newEntry].sort((a, b) => b.points - a.points);
      try {
        localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors in private mode
      }
      return updated;
    });
    setLatestEntryId(entryId);
  };

  const handleSelectOption = (questionId, optionKey) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  };

  const handleNextQuestion = () => {
    if (questionIndex < QUESTIONS.length - 1) {
      setQuestionIndex((idx) => idx + 1);
    } else {
      recordScoreToLeaderboard(answers);
      setScreen('results');
    }
  };

  const handleQuestionBack = () => {
    if (questionIndex > 0) {
      setQuestionIndex((idx) => idx - 1);
    } else {
      setScreen('company');
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setQuestionIndex(0);
    setCompanyInfo(INITIAL_COMPANY_INFO);
    setScreen('company');
  };

  const isDarkScreen = screen === 'splash';

  // Sync mobile browser status bar (theme-color) & iOS rubber-band overscroll background
  useEffect(() => {
    const mobileBg = isDarkScreen ? '#000000' : '#FFFFFF';
    const overscrollBg = isDarkScreen ? '#000000' : '#FFF9E6';
    document.body.style.backgroundColor = overscrollBg;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', mobileBg);
    }
  }, [isDarkScreen]);

  return (
    <div
      className={`min-h-dvh-safe w-full sm:bg-[#161616] flex items-stretch sm:items-center justify-center sm:py-6 sm:px-4 ${
        isDarkScreen ? 'bg-black' : 'bg-[#FFF9E6]'
      }`}
    >
      <main
        className={`w-full sm:max-w-[430px] md:max-w-[440px] min-h-dvh-safe sm:min-h-[760px] flex flex-col sm:rounded-[26px] sm:overflow-hidden sm:shadow-[0_24px_70px_rgba(0,0,0,0.65)] sm:ring-1 sm:ring-white/10 ${
          isDarkScreen ? 'bg-black' : 'bg-[#FFF9E6]'
        }`}
      >
        {screen === 'splash' && (
          <SplashScreen onStart={() => setScreen('company')} />
        )}

        {screen === 'company' && (
          <CompanyInfoScreen
            leaderboard={leaderboard}
            companyInfo={companyInfo}
            onChangeCompanyInfo={setCompanyInfo}
            onStartChallenge={() => {
              setQuestionIndex(0);
              setScreen('question');
            }}
            latestEntryId={latestEntryId}
          />
        )}

        {screen === 'question' && (
          <QuestionScreen
            question={QUESTIONS[questionIndex]}
            questionIndex={questionIndex}
            totalQuestions={QUESTIONS.length}
            selectedOption={answers[QUESTIONS[questionIndex].id]}
            onSelectOption={handleSelectOption}
            onNext={handleNextQuestion}
            onBack={handleQuestionBack}
          />
        )}

        {screen === 'results' && (
          <ResultsScreen
            companyInfo={companyInfo}
            results={results}
            onBack={() => {
              setQuestionIndex(QUESTIONS.length - 1);
              setScreen('question');
            }}
            onRequestConsultation={() => setScreen('consultation')}
            onRetake={handleRetake}
          />
        )}

        {screen === 'consultation' && (
          <ConsultationScreen
            companyInfo={companyInfo}
            results={results}
            onBack={() => setScreen('results')}
            onStartOver={handleRetake}
          />
        )}
      </main>
    </div>
  );
}
