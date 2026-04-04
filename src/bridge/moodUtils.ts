import type { StudentMoodKind } from '@/data/entity/student-mood-backend';

export const MOOD_LEVEL_PLEASANT = [10, 30, 50, 70, 90] as const;

export function moodSpectrumLabel(v: number): string {
  const n = Number(v);
  if (n <= 20) return 'Very unpleasant';
  if (n <= 40) return 'Unpleasant';
  if (n <= 60) return 'Neutral';
  if (n <= 80) return 'Pleasant';
  return 'Very pleasant';
}

export function moodLevelFromPleasant(pleasant: number): number {
  const n = Math.max(0, Math.min(100, Math.round(Number(pleasant))));
  if (n <= 20) return 0;
  if (n <= 40) return 1;
  if (n <= 60) return 2;
  if (n <= 80) return 3;
  return 4;
}

/** Map slider 0–100 → persisted `StudentMoodKind` (five buckets). */
export function pleasantToStudentMoodKind(pleasant: number): StudentMoodKind {
  const n = Number(pleasant);
  if (n <= 20) return 'very_unpleasant';
  if (n <= 40) return 'unpleasant';
  if (n <= 60) return 'neutral';
  if (n <= 80) return 'pleasant';
  return 'very_pleasant';
}

const MOOD_KIND_EMOJI: Record<StudentMoodKind, string> = {
  very_unpleasant: '😣',
  unpleasant: '😕',
  neutral: '😐',
  pleasant: '🙂',
  very_pleasant: '😄',
};

const MOOD_KIND_LABEL: Record<StudentMoodKind, string> = {
  very_unpleasant: 'Very unpleasant',
  unpleasant: 'Unpleasant',
  neutral: 'Neutral',
  pleasant: 'Pleasant',
  very_pleasant: 'Very pleasant',
};

export function studentMoodKindEmoji(kind: StudentMoodKind): string {
  return MOOD_KIND_EMOJI[kind];
}

export function studentMoodKindLabel(kind: StudentMoodKind): string {
  return MOOD_KIND_LABEL[kind];
}
