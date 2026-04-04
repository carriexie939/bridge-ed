/**
 * One mood check-in for a student (local calendar day).
 * Stored in IndexedDB / future API as `studentMoods`.
 * Display name comes from `UserBackend` via `studentId`, not duplicated here.
 */

/** Five-point spectrum (matches student check-in UI). */
export const STUDENT_MOOD_KINDS = [
  'very_unpleasant',
  'unpleasant',
  'neutral',
  'pleasant',
  'very_pleasant',
] as const;
export type StudentMoodKind = (typeof STUDENT_MOOD_KINDS)[number];

export const STUDENT_MOOD_SCHEMA_VERSION = 5 as const;

export interface StudentMoodBackend {
  id: string;
  schemaVersion: typeof STUDENT_MOOD_SCHEMA_VERSION;

  /** User id of the student (see `UserBackend` with `role === 'student'`). */
  studentId: string;

  /** Local calendar date (browser timezone), `YYYY-MM-DD`. */
  localDate: string;

  /** Slider value 0–100 from student check-in (kept for analytics / editing). */
  pleasant: number;
  mood: StudentMoodKind;

  /** Free-form note (optional). */
  note: string;

  /** Selected reason tags (`exam_results`, `teacher`, …). */
  reasonTags: string[];

  /** Text when `other` is in `reasonTags`. */
  otherDetail: string;

  createdAt: string;
  updatedAt: string;
}
