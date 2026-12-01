import { useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import {
  ALL_DANS,
  DAN_THEMES,
  getKoreanChant,
  type DanSelection,
  type SingleDan,
} from '../utils/gugudan';

interface ChartScreenProps {
  onBack: () => void;
  onStartPractice: (dan: DanSelection) => void;
}

export function ChartScreen({ onBack, onStartPractice }: ChartScreenProps) {
  const [selectedDan, setSelectedDan] = useState<SingleDan>(2);
  const theme = DAN_THEMES[selectedDan];

  return (
    <div className="space-y-6 animate-float-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl text-slate-900">
            구구단 표 보며 익히기
          </h1>
          <p className="text-lg sm:text-xl font-bold text-slate-700 mt-1">
            보고 싶은 단을 누르고 소리 내어 읽어 보세요!
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-300 border-b-4 font-display text-xl cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-sky-500"
        >
          <ArrowLeft className="w-5 h-5 shrink-0" />
          단 고르기로 돌아가기
        </button>
      </div>

      {/* 단 선택 탭 */}
      <div
        className="grid grid-cols-4 sm:grid-cols-8 gap-2.5"
        role="tablist"
        aria-label="구구단 표 단 선택"
      >
        {ALL_DANS.map((dan) => {
          const t = DAN_THEMES[dan];
          const active = dan === selectedDan;
          return (
            <button
              key={dan}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedDan(dan)}
              className={`py-3.5 rounded-2xl font-display text-2xl sm:text-3xl border-2 border-b-4 transition-all cursor-pointer tabular-nums focus-visible:outline-3 focus-visible:outline-orange-500 ${
                active
                  ? `${t.accentBg} text-white border-slate-900/20 -translate-y-0.5 shadow-sm`
                  : `${t.cardBg} ${t.numberText} ${t.cardBorder} hover:opacity-90`
              }`}
            >
              {dan}단
            </button>
          );
        })}
      </div>

      {/* 선택한 단의 1~9 곱셈 카드 */}
      <div className={`rounded-3xl ${theme.cardBg} border-2 ${theme.cardBorder} p-6 sm:p-8`}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className={`font-display text-4xl sm:text-5xl ${theme.numberText}`}>
            {selectedDan}단 전체 보기
          </h2>
          <button
            type="button"
            onClick={() => onStartPractice(selectedDan)}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white border-2 border-orange-600 border-b-4 font-display text-2xl cursor-pointer whitespace-nowrap shrink-0 active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-amber-400"
          >
            <Play className="w-6 h-6 fill-white shrink-0" />
            {selectedDan}단 10문제 풀기
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((b) => {
            const answer = selectedDan * b;
            return (
              <div
                key={b}
                className="flex flex-col items-center justify-center rounded-2xl bg-white border-2 border-white/80 p-5 shadow-sm"
              >
                <div className="font-display text-4xl sm:text-5xl text-slate-900 tabular-nums tracking-wide">
                  <span className={theme.numberText}>{selectedDan}</span>
                  <span className="text-orange-500 mx-2">×</span>
                  <span className="text-sky-600">{b}</span>
                  <span className="text-slate-400 mx-2">=</span>
                  <span className="text-emerald-600">{answer}</span>
                </div>
                <div className="text-xl font-bold text-slate-600 mt-2">
                  {getKoreanChant(selectedDan, b)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
