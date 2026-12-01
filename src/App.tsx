import { useState, useCallback } from 'react';
import { Star, Volume2, VolumeX } from 'lucide-react';
import {
  generateQuestions,
  generateReviewQuestions,
  loadProgress,
  saveRoundResult,
  type AnsweredRecord,
  type DanSelection,
  type InputMode,
  type Question,
  type SavedProgress,
} from './utils/gugudan';
import { playClickSound, playFanfareSound } from './utils/sound';
import { HomeScreen } from './components/HomeScreen';
import { QuizScreen } from './components/QuizScreen';
import { ResultScreen } from './components/ResultScreen';
import { ChartScreen } from './components/ChartScreen';

type ScreenState = 'HOME' | 'QUIZ' | 'RESULT' | 'CHART';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('HOME');
  const [selectedDan, setSelectedDan] = useState<DanSelection>(2);
  const [inputMode, setInputMode] = useState<InputMode>('choice');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [lastRecords, setLastRecords] = useState<AnsweredRecord[]>([]);
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());

  const startRound = useCallback(
    (dan: DanSelection) => {
      playClickSound(soundEnabled);
      setSelectedDan(dan);
      setIsReviewMode(false);
      setQuestions(generateQuestions(dan));
      setLastRecords([]);
      setScreen('QUIZ');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [soundEnabled]
  );

  const startReviewRound = useCallback(
    (missed: AnsweredRecord[]) => {
      playClickSound(soundEnabled);
      setIsReviewMode(true);
      setQuestions(generateReviewQuestions(missed));
      setLastRecords([]);
      setScreen('QUIZ');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [soundEnabled]
  );

  const handleCompleteRound = useCallback(
    (records: AnsweredRecord[]) => {
      const earned = records.filter((r) => r.isCorrect).length;
      const updated = saveRoundResult(selectedDan, earned, !isReviewMode);
      setProgress(updated);
      setLastRecords(records);
      setScreen('RESULT');
      playFanfareSound(soundEnabled);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isReviewMode, selectedDan, soundEnabled]
  );

  const goHome = useCallback(() => {
    playClickSound(soundEnabled);
    setScreen('HOME');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [soundEnabled]);

  const openChart = useCallback(() => {
    playClickSound(soundEnabled);
    setScreen('CHART');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playClickSound(true);
      return next;
    });
  }, []);

  const handleChangeInputMode = useCallback(
    (mode: InputMode) => {
      playClickSound(soundEnabled);
      setInputMode(mode);
    },
    [soundEnabled]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* 상단 3구역 네비게이션 바 */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b-2 border-amber-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-6">
          {/* 구역 1: 앱 이름 */}
          <button
            type="button"
            onClick={goHome}
            className="inline-flex items-center gap-2 font-display text-2xl sm:text-3xl text-orange-600 hover:text-orange-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-sky-500 rounded-lg"
          >
            <Star className="w-7 h-7 fill-amber-400 text-amber-500 shrink-0" />
            <span>구구단 별 모으기</span>
          </button>

          {/* 구역 2: 간결한 메뉴 링크 */}
          <nav className="hidden sm:flex items-center gap-7 text-lg font-bold text-slate-700">
            <button
              type="button"
              onClick={goHome}
              className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 hover:text-orange-600 focus-visible:outline-3 focus-visible:outline-sky-500 rounded ${
                screen === 'HOME' ? 'text-orange-600 underline decoration-2 underline-offset-8' : ''
              }`}
            >
              단 고르기
            </button>
            <button
              type="button"
              onClick={openChart}
              className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 hover:text-orange-600 focus-visible:outline-3 focus-visible:outline-sky-500 rounded ${
                screen === 'CHART' ? 'text-orange-600 underline decoration-2 underline-offset-8' : ''
              }`}
            >
              구구단 표
            </button>
            <button
              type="button"
              onClick={() => startRound('all')}
              className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 hover:text-orange-600 focus-visible:outline-3 focus-visible:outline-sky-500 rounded ${
                screen === 'QUIZ' && selectedDan === 'all'
                  ? 'text-orange-600 underline decoration-2 underline-offset-8'
                  : ''
              }`}
            >
              모두 섞어 풀기
            </button>
          </nav>

          {/* 구역 3: 소리 켜기/끄기 버튼 */}
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border-2 border-amber-300 font-display text-lg sm:text-xl cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-sky-500"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-5 h-5 shrink-0" />
                <span>소리 켜짐</span>
              </>
            ) : (
              <>
                <VolumeX className="w-5 h-5 shrink-0" />
                <span>소리 꺼짐</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* 메인 게임 영역 */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {screen === 'HOME' && (
          <HomeScreen
            progress={progress}
            inputMode={inputMode}
            onChangeInputMode={handleChangeInputMode}
            onSelectDan={startRound}
            onOpenChart={openChart}
          />
        )}

        {screen === 'QUIZ' && (
          <QuizScreen
            key={`${selectedDan}-${isReviewMode ? 'review' : 'normal'}-${questions[0]?.id ?? 'empty'}`}
            dan={selectedDan}
            isReviewMode={isReviewMode}
            questions={questions}
            inputMode={inputMode}
            soundEnabled={soundEnabled}
            onComplete={handleCompleteRound}
            onExit={goHome}
          />
        )}

        {screen === 'RESULT' && (
          <ResultScreen
            dan={selectedDan}
            isReviewMode={isReviewMode}
            records={lastRecords}
            progress={progress}
            onRetrySame={() => startRound(selectedDan)}
            onRetryMissed={startReviewRound}
            onGoHome={goHome}
          />
        )}

        {screen === 'CHART' && (
          <ChartScreen onBack={goHome} onStartPractice={startRound} />
        )}
      </main>
    </div>
  );
}
