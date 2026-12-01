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
import { QrDownloadScreen } from './components/QrDownloadScreen';
import { AdminDashboard } from './components/AdminDashboard';

const INITIAL_COMPANY_INFO = {
  participantName: '',
  companyName: '',
  email: '',
  phone: '',
  industry: '',
  employeeRange: '',
  role: '',
};

function getInitialScreen() {
  if (typeof window !== 'undefined') {
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    if (cleanPath === '/qr') return 'qr';
    if (cleanPath === '/admin') return 'admin';
  }
  return 'splash';
}

export default function App() {
  // Screens: 'splash' | 'company' | 'question' | 'results' | 'consultation' | 'qr' | 'admin'
  const [screen, setScreen] = useState(getInitialScreen);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [companyInfo, setCompanyInfo] = useState(INITIAL_COMPANY_INFO);
  const [answers, setAnswers] = useState({});
  const [submissionId, setSubmissionId] = useState(null);

  const results = useMemo(
    () => calculateAssessmentResults(answers),
    [answers]
  );

  // Scroll to top on screen or question change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [screen, questionIndex]);

  // Silently persist completed assessment to backend database for Admin Dashboard
  const saveSubmissionToBackend = async (finalAnswers) => {
    if (submissionId) return; // Avoid duplicate rows if user goes back from Results and clicks Next again
    try {
      const computed = calculateAssessmentResults(finalAnswers);
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyInfo,
          answers: finalAnswers,
          results: computed,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.id) {
          setSubmissionId(data.id);
        }
      }
    } catch {
      // Never block user flow if offline or DB not yet configured
    }
  };

  const handleConsultationSubmitted = async (email, message) => {
    if (!submissionId) return;
    try {
      await fetch('/api/submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: submissionId,
          email,
          message,
        }),
      });
    } catch {
      // Non-blocking
    }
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
      saveSubmissionToBackend(answers);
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
    setSubmissionId(null);
    setScreen('company');
  };

  const isDarkScreen = screen === 'splash' || screen === 'admin';

  // Sync mobile browser status bar (theme-color) & iOS rubber-band overscroll background
  useEffect(() => {
    const mobileBg =
      screen === 'splash' || screen === 'admin' ? '#000000' : '#FFFFFF';
    const overscrollBg = screen === 'splash' ? '#000000' : '#FFF9E6';
    document.body.style.backgroundColor = overscrollBg;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', mobileBg);
    }
  }, [screen]);

  // Full-width responsive layout for Admin Dashboard
  if (screen === 'admin') {
    return (
      <AdminDashboard
        onOpenQr={() => {
          window.history.replaceState({}, '', '/qr');
          setScreen('qr');
        }}
        onGoHome={() => {
          window.history.replaceState({}, '', '/');
          setScreen('splash');
        }}
      />
    );
  }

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
            leaderboard={SEED_LEADERBOARD}
            companyInfo={companyInfo}
            onChangeCompanyInfo={setCompanyInfo}
            onStartChallenge={() => {
              setQuestionIndex(0);
              setScreen('question');
            }}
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
            onUpdateEmail={(updatedEmail) =>
              setCompanyInfo((prev) => ({ ...prev, email: updatedEmail }))
            }
            onConsultationSubmitted={handleConsultationSubmitted}
            results={results}
            onBack={() => setScreen('results')}
            onStartOver={handleRetake}
          />
        )}

        {screen === 'qr' && (
          <QrDownloadScreen
            onGoHome={() => {
              window.history.replaceState({}, '', '/');
              setScreen('splash');
            }}
          />
        )}
      </main>
    </div>
  );
}
