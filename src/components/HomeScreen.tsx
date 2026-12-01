import { Star, Shuffle, BookOpen, Grid2x2, Keyboard } from 'lucide-react';
import {
  ALL_DANS,
  DAN_THEMES,
  type DanSelection,
  type InputMode,
  type SavedProgress,
} from '../utils/gugudan';
import { MascotImage } from './MascotImage';

const MASCOT_FOX_URL = `${import.meta.env.BASE_URL}src/assets/images/mascot_star_fox_1795970142622.jpg`;

interface HomeScreenProps {
  progress: SavedProgress;
  inputMode: InputMode;
  onChangeInputMode: (mode: InputMode) => void;
  onSelectDan: (dan: DanSelection) => void;
  onOpenChart: () => void;
}

export function HomeScreen({
  progress,
  inputMode,
  onChangeInputMode,
  onSelectDan,
  onOpenChart,
}: HomeScreenProps) {
  const allBest = progress.bestByDan['all'] ?? 0;

  return (
    <div className="space-y-8 animate-float-up">
      {/* 밝고 따뜻한 환영 영역 */}
      <section className="rounded-3xl bg-white border-2 border-sky-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div className="rounded-3xl bg-white border-2 border-amber-200 p-2 shrink-0">
              <MascotImage
                src={MASCOT_FOX_URL}
                alt="별 목도리를 두르고 반갑게 인사하는 귀여운 여우 친구"
                className="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl"
              />
            </div>
            <div className="space-y-2.5">
              <h1 className="font-display text-4xl sm:text-5xl text-slate-900 leading-tight">
                어떤 단을 연습해 볼까요?
              </h1>
              <p className="text-lg sm:text-xl font-bold text-slate-700 leading-relaxed">
                단을 고르면 10문제가 나와요. 맞힐 때마다 반짝이는 별이 쌓여요!
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2 text-lg sm:text-xl font-bold text-amber-800">
                <span className="inline-flex items-center gap-2 tabular-nums">
                  <Star className="w-6 h-6 fill-amber-400 text-amber-500 shrink-0" />
                  지금까지 모은 별 {progress.totalStars}개
                </span>
                <span aria-hidden="true" className="text-amber-300">
                  ·
                </span>
                <span className="text-sky-800 tabular-nums">
                  완료한 연습 {progress.roundsCompleted}번
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenChart}
            className="inline-flex items-center gap-2.5 px-6 py-4 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 border-2 border-sky-300 border-b-4 font-display text-2xl transition-all active:translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-sky-500"
          >
            <BookOpen className="w-6 h-6 shrink-0" />
            구구단 표 먼저 보기
          </button>
        </div>
      </section>

      {/* 문제 푸는 방법 선택 */}
      <section className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h2 className="font-display text-3xl sm:text-4xl text-slate-900">
          2단부터 9단까지 골라 보세요
        </h2>

        <div
          className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-sky-100 border-2 border-sky-200"
          role="group"
          aria-label="문제 푸는 방법 고르기"
        >
          <button
            type="button"
            onClick={() => onChangeInputMode('choice')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-display text-xl transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-sky-500 ${
              inputMode === 'choice'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-sky-900 hover:bg-white/70'
            }`}
          >
            <Grid2x2 className="w-5 h-5 shrink-0" />
            4개 보기 고르기
          </button>
          <button
            type="button"
            onClick={() => onChangeInputMode('keypad')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-display text-xl transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-sky-500 ${
              inputMode === 'keypad'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-sky-900 hover:bg-white/70'
            }`}
          >
            <Keyboard className="w-5 h-5 shrink-0" />
            직접 숫자 쓰기
          </button>
        </div>
      </section>

      {/* 2단 ~ 9단 큰 타일 그리드 */}
      <section aria-label="구구단 선택 목록">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {ALL_DANS.map((dan) => {
            const theme = DAN_THEMES[dan];
            const best = progress.bestByDan[String(dan)] ?? 0;

            return (
              <button
                key={dan}
                type="button"
                onClick={() => onSelectDan(dan)}
                className={`group flex flex-col items-center justify-center rounded-3xl ${theme.cardBg} ${theme.cardHover} border-2 ${theme.cardBorder} border-b-[6px] p-6 sm:p-7 transition-all duration-150 hover:-translate-y-1 active:translate-y-0.5 cursor-pointer focus-visible:outline-4 focus-visible:outline-orange-500`}
              >
                <span
                  className={`font-display text-5xl sm:text-6xl ${theme.numberText} tabular-nums leading-none mb-2`}
                >
                  {theme.label}
                </span>
                <span className={`text-lg sm:text-xl font-bold ${theme.badgeText} mb-3`}>
                  {theme.subtitle}
                </span>
                <div className="flex items-center gap-1.5 text-base sm:text-lg font-bold text-slate-800 tabular-nums">
                  <Star
                    className={`w-5 h-5 shrink-0 ${
                      best > 0
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-400'
                    }`}
                  />
                  <span>{best > 0 ? `최고 ${best} / 10별` : '도전해 봐요!'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 전체 섞어 풀기 도전 배너 버튼 */}
      <section>
        <button
          type="button"
          onClick={() => onSelectDan('all')}
          className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 rounded-3xl bg-orange-500 hover:bg-orange-600 text-white border-2 border-orange-600 border-b-[6px] px-7 py-6 transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400"
        >
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Shuffle className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl leading-tight">
                2단~9단 모두 섞어서 도전!
              </div>
              <div className="text-lg sm:text-xl font-bold text-orange-50 mt-1">
                여러 단에서 골고루 나오는 10문제에 도전해 보세요
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 font-display text-2xl text-amber-100 whitespace-nowrap shrink-0 tabular-nums">
            <Star className="w-7 h-7 fill-amber-300 text-amber-300 shrink-0" />
            <span>{allBest > 0 ? `최고 ${allBest} / 10별` : '10문제 시작'}</span>
          </div>
        </button>
      </section>
    </div>
  );
}
