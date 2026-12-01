import { RotateCcw, Home, Star, RefreshCw, X } from 'lucide-react';
import {
  getDanLabel,
  type AnsweredRecord,
  type DanSelection,
  type SavedProgress,
} from '../utils/gugudan';
import { MascotImage } from './MascotImage';
import { ConfettiOverlay } from './ConfettiOverlay';

const TROPHY_FOX_URL = `${import.meta.env.BASE_URL}src/assets/images/trophy_star_celebration_1795970144359.jpg`;

interface ResultScreenProps {
  dan: DanSelection;
  isReviewMode: boolean;
  records: AnsweredRecord[];
  progress: SavedProgress;
  onRetrySame: () => void;
  onRetryMissed: (missed: AnsweredRecord[]) => void;
  onGoHome: () => void;
}

function getPraiseMessage(correct: number, total: number): {
  headline: string;
  subtext: string;
} {
  const ratio = total > 0 ? correct / total : 0;
  if (ratio === 1) {
    return {
      headline: '와! 구구단 박사님이에요!',
      subtext: '한 문제도 틀리지 않고 별을 가득 모았어요. 정말 대단해요!',
    };
  }
  if (ratio >= 0.8) {
    return {
      headline: '정말 잘했어요! 멋져요!',
      subtext: '거의 다 맞혔어요! 조금만 더 연습하면 만점도 금방이에요!',
    };
  }
  if (ratio >= 0.5) {
    return {
      headline: '씩씩하게 잘 풀었어요!',
      subtext: '열심히 풀어서 별이 쑥쑥 쌓였어요. 틀린 문제도 같이 확인해 봐요!',
    };
  }
  return {
    headline: '끝까지 풀어서 정말 기특해요!',
    subtext: '괜찮아요! 아래 정답을 소리 내어 읽고 한 번 더 도전해 봐요!',
  };
}

export function ResultScreen({
  dan,
  isReviewMode,
  records,
  progress,
  onRetrySame,
  onRetryMissed,
  onGoHome,
}: ResultScreenProps) {
  const totalCount = records.length;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const missedRecords = records.filter((r) => !r.isCorrect);
  const praise = getPraiseMessage(correctCount, totalCount);
  const showFireworks = !isReviewMode && totalCount >= 10;

  return (
    <div className="space-y-8 animate-float-up">
      {showFireworks && <ConfettiOverlay active />}
      {/* 결과 축하 카드 */}
      <section className="rounded-3xl bg-white border-2 border-amber-300 p-6 sm:p-10 shadow-sm text-center">
        <div className="flex flex-col items-center">
          <div className="rounded-3xl bg-white border-2 border-amber-200 p-2 mb-5">
            <MascotImage
              src={TROPHY_FOX_URL}
              alt="커다란 황금 별을 들고 축하해 주는 귀여운 여우 친구"
              className="w-44 h-44 sm:w-52 sm:h-52 rounded-2xl"
            />
          </div>

          <p className="text-xl sm:text-2xl font-bold text-sky-700 mb-2">
            {isReviewMode
              ? `${getDanLabel(dan)} 틀린 문제 복습 완료`
              : `${getDanLabel(dan)} 10문제 완료`}
          </p>

          <h1 className="font-display text-4xl sm:text-6xl text-slate-900 leading-tight">
            {praise.headline}
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-slate-700 mt-3 max-w-2xl">
            {praise.subtext}
          </p>

          {/* 점수 및 이번에 얻은 별 */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-2xl sm:text-3xl font-display tabular-nums">
            <span className="text-emerald-700">
              {totalCount}문제 중 {correctCount}문제 정답
            </span>
            <span aria-hidden="true" className="text-amber-300">
              ·
            </span>
            <span className="inline-flex items-center gap-2 text-amber-700">
              <Star className="w-8 h-8 fill-amber-400 text-amber-500 shrink-0" />
              이번에 얻은 별 +{correctCount}개
            </span>
          </div>

          <p className="mt-2 text-lg sm:text-xl font-bold text-slate-600 tabular-nums">
            지금까지 모은 전체 별: {progress.totalStars}개
          </p>

          {/* 이번 판 별 줄 */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 max-w-2xl">
            {records.map((rec, idx) => (
              <div
                key={idx}
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex items-center justify-center ${
                  rec.isCorrect
                    ? 'bg-amber-100 border-amber-400 animate-star-pop'
                    : 'bg-rose-50 border-rose-200'
                }`}
                style={{ animationDelay: `${idx * 45}ms` }}
                title={`${rec.question.a} × ${rec.question.b} = ${rec.question.answer}`}
              >
                {rec.isCorrect ? (
                  <Star className="w-7 h-7 sm:w-8 sm:h-8 fill-amber-400 text-amber-500" />
                ) : (
                  <X className="w-6 h-6 text-rose-400 stroke-[2.75]" />
                )}
              </div>
            ))}
          </div>

          {/* 행동 버튼 */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {missedRecords.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryMissed(missedRecords)}
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white border-2 border-rose-600 border-b-[5px] font-display text-2xl sm:text-3xl cursor-pointer whitespace-nowrap shrink-0 active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-amber-400"
              >
                <RefreshCw className="w-7 h-7 shrink-0" />
                틀린 {missedRecords.length}문제만 다시 풀기
              </button>
            )}

            <button
              type="button"
              onClick={onRetrySame}
              className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white border-2 border-orange-600 border-b-[5px] font-display text-2xl sm:text-3xl cursor-pointer whitespace-nowrap shrink-0 active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-amber-400"
            >
              <RotateCcw className="w-7 h-7 shrink-0" />
              {getDanLabel(dan)} 다시 풀기
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white border-2 border-sky-600 border-b-[5px] font-display text-2xl sm:text-3xl cursor-pointer whitespace-nowrap shrink-0 active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-amber-400"
            >
              <Home className="w-7 h-7 shrink-0" />
              다른 단 고르기
            </button>
          </div>
        </div>
      </section>

      {/* 틀린 문제 정답 모음 (틀린 문제가 있을 때만 표시) */}
      {missedRecords.length > 0 && (
        <section className="rounded-3xl bg-rose-50 border-2 border-rose-200 p-6 sm:p-8">
          <h2 className="font-display text-3xl sm:text-4xl text-rose-900 mb-2">
            틀린 문제 정답을 꼭 기억해 봐요!
          </h2>
          <p className="text-lg sm:text-xl font-bold text-rose-800 mb-5">
            소리 내어 두 번씩 읽어 보면 다음에는 꼭 맞힐 수 있어요.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {missedRecords.map((rec, idx) => (
              <div
                key={`${rec.question.id}-${idx}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl bg-white border-2 border-rose-200 px-6 py-4"
              >
                <div className="font-display text-3xl sm:text-4xl tabular-nums text-slate-900">
                  <span className="text-sky-600">{rec.question.a}</span>
                  <span className="text-orange-500 mx-1.5">×</span>
                  <span className="text-violet-600">{rec.question.b}</span>
                  <span className="text-slate-400 mx-1.5">=</span>
                  <span className="text-emerald-600">{rec.question.answer}</span>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-xl font-bold text-rose-700">{rec.question.chant}</div>
                  <div className="text-base font-bold text-slate-500 tabular-nums">
                    내가 고른 답: {rec.userAnswer}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
