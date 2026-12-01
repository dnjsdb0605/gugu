import { Star, X } from 'lucide-react';
import type { AnsweredRecord } from '../utils/gugudan';

interface StarTrayProps {
  totalCount: number;
  currentIndex: number;
  records: AnsweredRecord[];
}

export function StarTray({ totalCount, currentIndex, records }: StarTrayProps) {
  const earnedStars = records.filter((r) => r.isCorrect).length;

  return (
    <div className="w-full rounded-3xl bg-white border-2 border-amber-200 px-5 py-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Star className="w-7 h-7 fill-amber-400 text-amber-500 shrink-0" />
          <span className="font-display text-2xl sm:text-3xl text-amber-700 tabular-nums">
            쌓인 별 {earnedStars}개
          </span>
        </div>
        <span className="font-display text-xl sm:text-2xl text-sky-700 tabular-nums">
          {Math.min(currentIndex + 1, totalCount)} / {totalCount} 문제
        </span>
      </div>

      <div
        className="grid gap-2 sm:gap-3"
        style={{ gridTemplateColumns: `repeat(${totalCount}, minmax(0, 1fr))` }}
        aria-label={`총 ${totalCount}문제 중 ${earnedStars}개의 별을 모았어요`}
      >
        {Array.from({ length: totalCount }).map((_, idx) => {
          const record = records[idx];
          const isCurrent = idx === currentIndex && !record;

          if (record?.isCorrect) {
            return (
              <div
                key={idx}
                className="aspect-square max-h-14 mx-auto w-full flex items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 animate-star-pop"
                title={`${idx + 1}번 문제 정답 - 별 획득`}
              >
                <Star className="w-7 h-7 sm:w-8 sm:h-8 fill-amber-400 text-amber-500" />
              </div>
            );
          }

          if (record && !record.isCorrect) {
            return (
              <div
                key={idx}
                className="aspect-square max-h-14 mx-auto w-full flex items-center justify-center rounded-2xl bg-rose-50 border-2 border-rose-200"
                title={`${idx + 1}번 문제 아쉬워요`}
              >
                <X className="w-6 h-6 sm:w-7 sm:h-7 text-rose-400 stroke-[2.75]" />
              </div>
            );
          }

          return (
            <div
              key={idx}
              className={`aspect-square max-h-14 mx-auto w-full flex items-center justify-center rounded-2xl border-2 transition-transform duration-150 ${
                isCurrent
                  ? 'bg-sky-50 border-sky-400 scale-105'
                  : 'bg-slate-50 border-slate-200'
              }`}
              title={`${idx + 1}번 문제`}
            >
              <Star
                className={`w-6 h-6 sm:w-7 sm:h-7 ${
                  isCurrent ? 'text-sky-300' : 'text-slate-200'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
