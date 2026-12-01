import { useEffect, useState, useCallback } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Delete,
  HelpCircle,
  Home,
  Star,
} from 'lucide-react';
import {
  getDanLabel,
  type AnsweredRecord,
  type DanSelection,
  type InputMode,
  type Question,
} from '../utils/gugudan';
import { playClickSound, playCorrectSound, playWrongSound } from '../utils/sound';
import { StarTray } from './StarTray';

interface QuizScreenProps {
  dan: DanSelection;
  isReviewMode: boolean;
  questions: Question[];
  inputMode: InputMode;
  soundEnabled: boolean;
  onComplete: (records: AnsweredRecord[]) => void;
  onExit: () => void;
}

const CHOICE_STYLES = [
  'bg-sky-50 hover:bg-sky-100 border-sky-400 text-sky-900',
  'bg-amber-50 hover:bg-amber-100 border-amber-400 text-amber-900',
  'bg-emerald-50 hover:bg-emerald-100 border-emerald-400 text-emerald-900',
  'bg-violet-50 hover:bg-violet-100 border-violet-400 text-violet-900',
];

export function QuizScreen({
  dan,
  isReviewMode,
  questions,
  inputMode,
  soundEnabled,
  onComplete,
  onExit,
}: QuizScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [records, setRecords] = useState<AnsweredRecord[]>([]);
  const [typedValue, setTypedValue] = useState('');
  const [currentResult, setCurrentResult] = useState<AnsweredRecord | null>(null);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  const submitAnswer = useCallback(
    (chosenNumber: number) => {
      if (currentResult || !currentQuestion) return;

      const isCorrect = chosenNumber === currentQuestion.answer;
      const newRecord: AnsweredRecord = {
        question: currentQuestion,
        userAnswer: chosenNumber,
        isCorrect,
      };

      if (isCorrect) {
        playCorrectSound(soundEnabled);
      } else {
        playWrongSound(soundEnabled);
      }

      setCurrentResult(newRecord);
      setRecords((prev) => [...prev, newRecord]);
    },
    [currentQuestion, currentResult, soundEnabled]
  );

  const handleNext = useCallback(() => {
    if (!currentResult) return;
    playClickSound(soundEnabled);

    if (isLastQuestion) {
      onComplete(records);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setCurrentResult(null);
      setTypedValue('');
    }
  }, [currentResult, isLastQuestion, onComplete, records, soundEnabled]);

  const handleKeypadDigit = useCallback(
    (digit: string) => {
      if (currentResult) return;
      playClickSound(soundEnabled);
      setTypedValue((prev) => (prev.length >= 2 ? prev : prev === '0' ? digit : prev + digit));
    },
    [currentResult, soundEnabled]
  );

  const handleKeypadDelete = useCallback(() => {
    if (currentResult) return;
    playClickSound(soundEnabled);
    setTypedValue((prev) => prev.slice(0, -1));
  }, [currentResult, soundEnabled]);

  const handleKeypadSubmit = useCallback(() => {
    if (currentResult || typedValue.length === 0) return;
    const num = Number.parseInt(typedValue, 10);
    if (!Number.isNaN(num)) {
      submitAnswer(num);
    }
  }, [currentResult, submitAnswer, typedValue]);

  // 키보드 지원: 보기 모드(1~4), 직접 입력 모드(0~9, Backspace, Enter), 다음 문제(Enter/Space)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (currentResult) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNext();
        }
        return;
      }

      if (inputMode === 'choice') {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx !== -1 && currentQuestion && currentQuestion.choices[idx] !== undefined) {
          e.preventDefault();
          submitAnswer(currentQuestion.choices[idx]);
        }
      } else {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          handleKeypadDigit(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          handleKeypadDelete();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          handleKeypadSubmit();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentQuestion,
    currentResult,
    handleKeypadDelete,
    handleKeypadDigit,
    handleKeypadSubmit,
    handleNext,
    inputMode,
    submitAnswer,
  ]);

  if (!currentQuestion) return null;

  const titleText = isReviewMode
    ? `${getDanLabel(dan)} 틀린 문제 다시 풀기`
    : `${getDanLabel(dan)} 연습`;

  return (
    <div className="space-y-6 animate-float-up">
      {/* 상단 게임 정보 줄 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-3xl sm:text-4xl text-slate-900">{titleText}</h1>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-300 border-b-4 font-display text-xl cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-sky-500"
        >
          <Home className="w-5 h-5 shrink-0" />
          단 고르기로 나가기
        </button>
      </div>

      {/* 10개 별 쌓기 판 */}
      <StarTray
        totalCount={questions.length}
        currentIndex={currentIndex}
        records={records}
      />

      {/* 메인 문제 무대 */}
      <section className="rounded-3xl bg-white border-2 border-sky-200 p-6 sm:p-10 shadow-sm">
        {/* 커다란 곱셈 문제 표시 */}
        <div className="flex flex-col items-center text-center">
          <p className="text-xl sm:text-2xl font-bold text-slate-600 mb-4">
            빈칸에 알맞은 숫자를 맞혀 보세요!
          </p>

          <div
            className={`flex flex-wrap items-center justify-center gap-3 sm:gap-5 font-display text-6xl sm:text-8xl tabular-nums py-3 ${
              currentResult && !currentResult.isCorrect ? 'animate-gentle-shake' : ''
            }`}
            aria-live="polite"
          >
            <span className="text-sky-600">{currentQuestion.a}</span>
            <span className="text-orange-500" aria-label="곱하기">
              ×
            </span>
            <span className="text-violet-600">{currentQuestion.b}</span>
            <span className="text-slate-400" aria-label="는">
              =
            </span>

            <span
              className={`min-w-[116px] sm:min-w-[152px] px-5 py-2 rounded-3xl border-4 inline-flex items-center justify-center transition-colors ${
                currentResult
                  ? currentResult.isCorrect
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-700'
                    : 'bg-rose-100 border-rose-400 text-rose-700'
                  : inputMode === 'keypad' && typedValue
                  ? 'bg-amber-50 border-orange-400 text-orange-600'
                  : 'bg-amber-50 border-amber-300 text-amber-500'
              }`}
            >
              {currentResult
                ? currentResult.isCorrect
                  ? currentQuestion.answer
                  : currentResult.userAnswer
                : inputMode === 'keypad'
                ? typedValue || '?'
                : '?'}
            </span>
          </div>
        </div>

        {/* 정답 입력 영역 */}
        <div className="mt-8 max-w-2xl mx-auto">
          {inputMode === 'choice' ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-5">
              {currentQuestion.choices.map((choice, idx) => {
                const isSelected = currentResult?.userAnswer === choice;
                const isRightAnswer = choice === currentQuestion.answer;

                let btnClass = CHOICE_STYLES[idx % CHOICE_STYLES.length];
                if (currentResult) {
                  if (isRightAnswer) {
                    btnClass =
                      'bg-emerald-500 border-emerald-700 text-white shadow-sm';
                  } else if (isSelected && !isRightAnswer) {
                    btnClass = 'bg-rose-500 border-rose-700 text-white';
                  } else {
                    btnClass =
                      'bg-slate-100 border-slate-200 text-slate-400 opacity-65';
                  }
                }

                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={Boolean(currentResult)}
                    onClick={() => submitAnswer(choice)}
                    className={`relative flex items-center justify-center py-6 sm:py-8 px-6 rounded-3xl border-2 border-b-[6px] font-display text-5xl sm:text-6xl tabular-nums transition-all duration-150 focus-visible:outline-4 focus-visible:outline-orange-500 ${btnClass} ${
                      currentResult
                        ? 'cursor-default'
                        : 'cursor-pointer hover:-translate-y-1 active:translate-y-0.5'
                    }`}
                  >
                    <span className="absolute top-3 left-4 font-sans text-sm sm:text-base font-bold opacity-60">
                      {idx + 1}
                    </span>
                    {choice}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    disabled={Boolean(currentResult)}
                    onClick={() => handleKeypadDigit(digit)}
                    className="py-4 sm:py-5 rounded-2xl bg-sky-50 hover:bg-sky-100 disabled:opacity-50 text-sky-900 border-2 border-sky-300 border-b-[5px] font-display text-4xl sm:text-5xl tabular-nums transition-transform active:translate-y-0.5 cursor-pointer disabled:cursor-default focus-visible:outline-3 focus-visible:outline-orange-500"
                  >
                    {digit}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={Boolean(currentResult) || typedValue.length === 0}
                  onClick={handleKeypadDelete}
                  className="inline-flex items-center justify-center gap-2 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-slate-800 border-2 border-slate-300 border-b-[5px] font-display text-2xl sm:text-3xl cursor-pointer disabled:cursor-default focus-visible:outline-3 focus-visible:outline-sky-500"
                >
                  <Delete className="w-7 h-7 shrink-0" />
                  한 글자 지우기
                </button>
                <button
                  type="button"
                  disabled={Boolean(currentResult) || typedValue.length === 0}
                  onClick={handleKeypadSubmit}
                  className="inline-flex items-center justify-center gap-2 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 disabled:opacity-45 text-white border-2 border-orange-600 border-b-[5px] font-display text-2xl sm:text-3xl cursor-pointer disabled:cursor-default active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-amber-400"
                >
                  <CheckCircle2 className="w-7 h-7 shrink-0" />
                  정답 확인하기
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 즉각적인 피드백 및 정답 안내 */}
        {currentResult && (
          <div
            className={`mt-8 rounded-3xl p-6 sm:p-7 border-2 animate-float-up ${
              currentResult.isCorrect
                ? 'bg-emerald-50 border-emerald-300'
                : 'bg-rose-50 border-rose-300'
            }`}
            role="status"
            aria-live="assertive"
          >
            {currentResult.isCorrect ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div className="w-16 h-16 rounded-2xl bg-amber-100 border-2 border-amber-400 flex items-center justify-center shrink-0 animate-star-pop">
                    <Star className="w-10 h-10 fill-amber-400 text-amber-500" />
                  </div>
                  <div>
                    <p className="font-display text-3xl sm:text-4xl text-emerald-800">
                      정답이에요! 별 1개가 쌓였어요!
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                      {currentQuestion.a} × {currentQuestion.b} = {currentQuestion.answer} ({currentQuestion.chant})
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white border-2 border-emerald-700 border-b-[5px] font-display text-2xl sm:text-3xl cursor-pointer whitespace-nowrap shrink-0 active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-amber-400"
                >
                  <span>{isLastQuestion ? '결과 보러 가기' : '다음 문제'}</span>
                  <ArrowRight className="w-7 h-7 shrink-0" />
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
                  <div className="flex items-center gap-4 text-center sm:text-left">
                    <div className="w-16 h-16 rounded-2xl bg-rose-100 border-2 border-rose-300 flex items-center justify-center shrink-0">
                      <HelpCircle className="w-10 h-10 text-rose-600" />
                    </div>
                    <div>
                      <p className="font-display text-3xl sm:text-4xl text-rose-800">
                        아쉬워요! 정답은{' '}
                        <span className="text-emerald-700 underline decoration-emerald-400 decoration-4 underline-offset-4 tabular-nums">
                          {currentQuestion.answer}
                        </span>
                        이에요.
                      </p>
                      <p className="text-xl sm:text-2xl font-bold text-slate-800 mt-1.5 tabular-nums">
                        {currentQuestion.a} × {currentQuestion.b} = {currentQuestion.answer} ·{' '}
                        <span className="text-rose-700">{currentQuestion.chant}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white border-2 border-orange-600 border-b-[5px] font-display text-2xl sm:text-3xl cursor-pointer whitespace-nowrap shrink-0 active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-sky-500"
                  >
                    <span>{isLastQuestion ? '결과 보러 가기' : '알겠어요, 다음 문제'}</span>
                    <ArrowRight className="w-7 h-7 shrink-0" />
                  </button>
                </div>

                {/* 초등 3학년을 위한 곱셈 묶음 시각화 도우미 */}
                <div className="pt-4 border-t-2 border-rose-200/80">
                  <p className="text-lg font-bold text-slate-700 mb-3 text-center sm:text-left tabular-nums">
                    이렇게 생각해 봐요: {currentQuestion.a}개씩 {currentQuestion.b}묶음은 모두{' '}
                    {currentQuestion.answer}개예요!
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    {Array.from({ length: currentQuestion.b }).map((_, groupIdx) => (
                      <div
                        key={groupIdx}
                        className="inline-flex flex-wrap items-center justify-center gap-1 p-2 rounded-xl bg-white border border-rose-200 max-w-[96px]"
                        aria-hidden="true"
                      >
                        {Array.from({ length: currentQuestion.a }).map((__, dotIdx) => (
                          <span
                            key={dotIdx}
                            className="w-3 h-3 rounded-full bg-amber-400 border border-amber-500"
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
