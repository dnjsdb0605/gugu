export type SingleDan = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type DanSelection = SingleDan | 'all';
export type InputMode = 'choice' | 'keypad';

export interface Question {
  id: string;
  a: number;
  b: number;
  answer: number;
  choices: number[];
  chant: string;
}

export interface AnsweredRecord {
  question: Question;
  userAnswer: number;
  isCorrect: boolean;
}

export interface SavedProgress {
  totalStars: number;
  bestByDan: Record<string, number>;
  roundsCompleted: number;
}

export interface DanTheme {
  dan: SingleDan;
  label: string;
  subtitle: string;
  cardBg: string;
  cardBorder: string;
  cardHover: string;
  badgeText: string;
  numberText: string;
  accentBg: string;
}

export const ALL_DANS: SingleDan[] = [2, 3, 4, 5, 6, 7, 8, 9];

export const DAN_THEMES: Record<SingleDan, DanTheme> = {
  2: {
    dan: 2,
    label: '2단',
    subtitle: '둘씩 짝꿍',
    cardBg: 'bg-sky-100',
    cardBorder: 'border-sky-400',
    cardHover: 'hover:bg-sky-200/80',
    badgeText: 'text-sky-800',
    numberText: 'text-sky-700',
    accentBg: 'bg-sky-500',
  },
  3: {
    dan: 3,
    label: '3단',
    subtitle: '세 개씩 쏙쏙',
    cardBg: 'bg-emerald-100',
    cardBorder: 'border-emerald-400',
    cardHover: 'hover:bg-emerald-200/80',
    badgeText: 'text-emerald-800',
    numberText: 'text-emerald-700',
    accentBg: 'bg-emerald-500',
  },
  4: {
    dan: 4,
    label: '4단',
    subtitle: '네 개씩 척척',
    cardBg: 'bg-amber-100',
    cardBorder: 'border-amber-400',
    cardHover: 'hover:bg-amber-200/80',
    badgeText: 'text-amber-900',
    numberText: 'text-amber-700',
    accentBg: 'bg-amber-500',
  },
  5: {
    dan: 5,
    label: '5단',
    subtitle: '다섯씩 신나게',
    cardBg: 'bg-orange-100',
    cardBorder: 'border-orange-400',
    cardHover: 'hover:bg-orange-200/80',
    badgeText: 'text-orange-900',
    numberText: 'text-orange-700',
    accentBg: 'bg-orange-500',
  },
  6: {
    dan: 6,
    label: '6단',
    subtitle: '여섯씩 차근차근',
    cardBg: 'bg-rose-100',
    cardBorder: 'border-rose-400',
    cardHover: 'hover:bg-rose-200/80',
    badgeText: 'text-rose-900',
    numberText: 'text-rose-700',
    accentBg: 'bg-rose-500',
  },
  7: {
    dan: 7,
    label: '7단',
    subtitle: '일곱씩 도전!',
    cardBg: 'bg-violet-100',
    cardBorder: 'border-violet-400',
    cardHover: 'hover:bg-violet-200/80',
    badgeText: 'text-violet-900',
    numberText: 'text-violet-700',
    accentBg: 'bg-violet-500',
  },
  8: {
    dan: 8,
    label: '8단',
    subtitle: '여덟씩 씩씩하게',
    cardBg: 'bg-teal-100',
    cardBorder: 'border-teal-400',
    cardHover: 'hover:bg-teal-200/80',
    badgeText: 'text-teal-900',
    numberText: 'text-teal-700',
    accentBg: 'bg-teal-500',
  },
  9: {
    dan: 9,
    label: '9단',
    subtitle: '아홉씩 왕중왕',
    cardBg: 'bg-pink-100',
    cardBorder: 'border-pink-400',
    cardHover: 'hover:bg-pink-200/80',
    badgeText: 'text-pink-900',
    numberText: 'text-pink-700',
    accentBg: 'bg-pink-500',
  },
};

const DIGIT_KO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];

function numberToKorean(n: number): string {
  if (n < 10) return DIGIT_KO[n] || String(n);
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  const tensStr = tens === 1 ? '십' : `${DIGIT_KO[tens]}십`;
  return ones === 0 ? tensStr : `${tensStr}${DIGIT_KO[ones]}`;
}

/**
 * 초등학교 3학년에게 익숙한 자연스러운 구구단 리듬 읽기 반환
 * 예: 2×1=2 -> "이 일은 이", 7×8=56 -> "칠 팔에 오십육"
 */
export function getKoreanChant(a: number, b: number): string {
  const answer = a * b;
  const aKo = DIGIT_KO[a];
  const bKo = DIGIT_KO[b];
  const ansKo = numberToKorean(answer);

  if (b === 1) {
    return `${aKo} 일은 ${ansKo}`;
  }
  if (answer < 10) {
    if (b === 3) return `${aKo} 삼은 ${ansKo}`;
    return `${aKo} ${bKo} ${ansKo}`;
  }
  if (b === 6 || b === 7 || b === 8) {
    return `${aKo} ${bKo}에 ${ansKo}`;
  }
  return `${aKo} ${bKo} ${ansKo}`;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateChoices(a: number, b: number): number[] {
  const correct = a * b;
  const candidateSet = new Set<number>();

  // 자주 헷갈리는 인접 곱셈값을 우선 후보로 생성
  const nearCandidates = [
    a * (b + 1),
    b > 1 ? a * (b - 1) : a * (b + 2),
    (a + 1) * b,
    a > 2 ? (a - 1) * b : (a + 2) * b,
    correct + a,
    correct - a,
    correct + 1,
    correct - 1,
    correct + 2,
    correct - 2,
    correct + 10,
    correct - 10,
  ].filter((v) => v > 0 && v !== correct && v <= 99);

  for (const val of shuffle(nearCandidates)) {
    if (candidateSet.size >= 3) break;
    candidateSet.add(val);
  }

  let fallback = correct + 3;
  while (candidateSet.size < 3) {
    if (fallback !== correct && fallback > 0) {
      candidateSet.add(fallback);
    }
    fallback += 1;
  }

  return shuffle([correct, ...Array.from(candidateSet)]);
}

function createQuestion(a: number, b: number, index: number): Question {
  return {
    id: `${a}x${b}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    a,
    b,
    answer: a * b,
    choices: generateChoices(a, b),
    chant: getKoreanChant(a, b),
  };
}

/**
 * 선택한 단으로 10문제를 생성합니다.
 * - 단일 단(2~9단): 1~9까지 모두 1번씩 + 2~9 중 복습 1문제 = 총 10문제 (연속 중복 방지)
 * - 전체 섞기('all'): 2~9단에서 서로 다른 10문제 추출
 */
export function generateQuestions(dan: DanSelection): Question[] {
  if (dan === 'all') {
    const pool: Array<{ a: number; b: number }> = [];
    for (const d of ALL_DANS) {
      for (let b = 2; b <= 9; b++) {
        pool.push({ a: d, b });
      }
    }
    const picked = shuffle(pool).slice(0, 10);
    return picked.map((item, idx) => createQuestion(item.a, item.b, idx));
  }

  const baseMultipliers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const bonusMultiplier = 2 + Math.floor(Math.random() * 8); // 2~9 중 하나 복습
  let multipliers = shuffle([...baseMultipliers, bonusMultiplier]);

  // 같은 문제가 바로 연달아 나오지 않도록 조정
  for (let i = 1; i < multipliers.length; i++) {
    if (multipliers[i] === multipliers[i - 1]) {
      const swapIdx = (i + 2) % multipliers.length;
      [multipliers[i], multipliers[swapIdx]] = [multipliers[swapIdx], multipliers[i]];
    }
  }

  return multipliers.map((b, idx) => createQuestion(dan, b, idx));
}

export function generateReviewQuestions(missed: AnsweredRecord[]): Question[] {
  return shuffle(missed).map((record, idx) =>
    createQuestion(record.question.a, record.question.b, idx)
  );
}

export function getDanLabel(dan: DanSelection): string {
  return dan === 'all' ? '모두 섞어 도전' : `${dan}단`;
}

const STORAGE_KEY = 'gugudan_star_game_v1';

export function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { totalStars: 0, bestByDan: {}, roundsCompleted: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      totalStars: typeof parsed.totalStars === 'number' ? parsed.totalStars : 0,
      bestByDan:
        parsed.bestByDan && typeof parsed.bestByDan === 'object' ? parsed.bestByDan : {},
      roundsCompleted:
        typeof parsed.roundsCompleted === 'number' ? parsed.roundsCompleted : 0,
    };
  } catch {
    return { totalStars: 0, bestByDan: {}, roundsCompleted: 0 };
  }
}

export function saveRoundResult(
  dan: DanSelection,
  starsEarned: number,
  isFullTenRound: boolean
): SavedProgress {
  const current = loadProgress();
  const key = String(dan);
  const prevBest = current.bestByDan[key] ?? 0;

  const updated: SavedProgress = {
    totalStars: current.totalStars + starsEarned,
    bestByDan: isFullTenRound
      ? { ...current.bestByDan, [key]: Math.max(prevBest, starsEarned) }
      : current.bestByDan,
    roundsCompleted: current.roundsCompleted + 1,
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors cleanly
  }

  return updated;
}
