import { pleasantToStudentMoodKind } from '@/bridge/moodUtils';
import { STUDENT_MOOD_SCHEMA_VERSION, type StudentMoodBackend } from './entity/student-mood-backend';

/** Deterministic id per student + local day (upsert same day). */
export function studentMoodStableId(studentId: string, localDate: string): string {
  return `sm:${studentId}:${localDate}`;
}

/** Import / IndexedDB raw row before normalization (legacy fields allowed). */
export type RawStudentMood = Partial<StudentMoodBackend> & {
  label?: string;
  studentDisplayName?: string;
  authorUserId?: string;
  schemaVersion?: number;
};

function parseReasonTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((t): t is string => typeof t === 'string');
}

/**
 * Normalize legacy rows (v1 had `label`; v2 had `studentDisplayName`; v3 had `authorUserId`;
 * v4 used older mood enum). Strips deprecated fields; output is always current schema.
 */
export function normalizeStudentMoodBackend(raw: RawStudentMood): StudentMoodBackend {
  const pleasant = Math.max(0, Math.min(100, Math.round(raw.pleasant ?? 50)));
  const mood = pleasantToStudentMoodKind(pleasant);

  const otherDetail = typeof raw.otherDetail === 'string' ? raw.otherDetail : '';

  return {
    id: raw.id!,
    schemaVersion: STUDENT_MOOD_SCHEMA_VERSION,
    studentId: raw.studentId!,
    localDate: raw.localDate!,
    pleasant,
    mood,
    note: typeof raw.note === 'string' ? raw.note : '',
    reasonTags: parseReasonTags(raw.reasonTags),
    otherDetail,
    createdAt: raw.createdAt!,
    updatedAt: raw.updatedAt!,
  };
}

export function buildStudentMoodFromCheckIn(params: {
  studentId: string;
  pleasant: number;
  note: string;
  localDate: string;
  reasonTags: string[];
  otherDetail: string;
}): StudentMoodBackend {
  const now = new Date().toISOString();
  const id = studentMoodStableId(params.studentId, params.localDate);
  const pleasant = Math.max(0, Math.min(100, Math.round(params.pleasant)));
  return {
    id,
    schemaVersion: STUDENT_MOOD_SCHEMA_VERSION,
    studentId: params.studentId,
    localDate: params.localDate,
    pleasant,
    mood: pleasantToStudentMoodKind(pleasant),
    note: params.note.trim(),
    reasonTags: [...params.reasonTags],
    otherDetail: params.otherDetail.trim(),
    createdAt: now,
    updatedAt: now,
  };
}
