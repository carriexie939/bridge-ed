import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useBridge } from '@/bridge/BridgeContext';
import { formatLocalYmd } from '@/bridge/moodWeek';
import { MOOD_LEVEL_PLEASANT, moodLevelFromPleasant } from '@/bridge/moodUtils';
import { DEMO_STUDENT_MOOD_PROFILE, PARENT_REPORT, TEACHER_MOOD_ROWS } from '@/bridge/mockData';
import { getDataLayer } from '@/data';
import { buildStudentMoodFromCheckIn, studentMoodStableId } from '@/data/student-mood-mappers';
import { PanelHeader } from '@/bridge/components/ui/PanelHeader';
import { cx } from '@/bridge/cx';

/** Emoji + label paired per step (same order as pleasantness scale). */
const MOOD_STEPS = [
  {
    level: 0,
    emoji: '😫',
    caps: 'Very unpleasant',
    faceClass: 'mood-checkin__face--vu',
    labelClass: 'mood-checkin__step-label--vu',
  },
  {
    level: 1,
    emoji: '😕',
    caps: 'Unpleasant',
    faceClass: 'mood-checkin__face--u',
    labelClass: 'mood-checkin__step-label--u',
  },
  {
    level: 2,
    emoji: '😐',
    caps: 'Neutral',
    faceClass: 'mood-checkin__face--n',
    labelClass: 'mood-checkin__step-label--n',
  },
  {
    level: 3,
    emoji: '🙂',
    caps: 'Pleasant',
    faceClass: 'mood-checkin__face--p',
    labelClass: 'mood-checkin__step-label--p',
  },
  {
    level: 4,
    emoji: '😄',
    caps: 'Very pleasant',
    faceClass: 'mood-checkin__face--vp',
    labelClass: 'mood-checkin__step-label--vp',
  },
] as const;

const REASON_TAGS = [
  { id: 'exam_results', label: 'Exam results' },
  { id: 'teacher', label: 'Teacher' },
  { id: 'classmates', label: 'Classmates' },
  { id: 'knowledge', label: 'Knowledge points' },
  { id: 'efficiency', label: 'Learning efficiency' },
  { id: 'other', label: 'Other' },
] as const;

export function MoodPanel({ active }: { active: boolean }) {
  const { role, currentUser, getHints, setModule, bumpStudentMoods } = useBridge();
  const hints = getHints();
  const [moodLevel, setMoodLevel] = useState(2);
  const [selectedTags, setSelectedTags] = useState<Set<string>>(() => new Set());
  const [otherText, setOtherText] = useState('');
  const [note, setNote] = useState('');
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const profile =
    currentUser?.role === 'student'
      ? { studentId: currentUser.id, displayName: currentUser.name }
      : DEMO_STUDENT_MOOD_PROFILE;

  useEffect(() => {
    if (role !== 'student' || !active) return;
    let cancelled = false;
    void (async () => {
      try {
        const layer = getDataLayer();
        const localDate = formatLocalYmd(new Date());
        const id = studentMoodStableId(profile.studentId, localDate);
        const existing = await layer.studentMoods.get(id);
        if (cancelled) return;
        if (existing) {
          setMoodLevel(moodLevelFromPleasant(existing.pleasant));
          setSelectedTags(new Set(existing.reasonTags ?? []));
          setOtherText(existing.otherDetail ?? '');
          setNote(existing.note ?? '');
        }
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [role, active, profile.studentId]);

  async function submitStudentMood() {
    setSaving(true);
    try {
      const layer = getDataLayer();
      const localDate = formatLocalYmd(new Date());
      const id = studentMoodStableId(profile.studentId, localDate);
      const existing = await layer.studentMoods.get(id);
      const pleasant = MOOD_LEVEL_PLEASANT[moodLevel] ?? 50;
      const tags = [...selectedTags];
      const otherDetail = tags.includes('other') ? otherText.trim() : '';
      const built = buildStudentMoodFromCheckIn({
        studentId: profile.studentId,
        pleasant,
        note,
        localDate,
        reasonTags: tags,
        otherDetail,
      });
      await layer.studentMoods.put({
        ...built,
        createdAt: existing?.createdAt ?? built.createdAt,
      });
      bumpStudentMoods();
      setSuccess(true);
    } catch (e) {
      console.error('[Mood] persist failed', e);
    } finally {
      setSaving(false);
    }
  }

  const showOtherField = selectedTags.has('other');

  function toggleTag(id: string) {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setSuccess(false);
  }

  return (
    <section
      className={cx('panel', 'panel--mood', active && 'is-visible', role === 'student' && 'panel--student-fill')}
      id="panel-mood"
      data-panel="mood"
      role="region"
      aria-labelledby="panel-mood-title"
      hidden={!active}
    >
      <PanelHeader
        titleId="panel-mood-title"
        title="Mood"
        hint={hints.mood}
        hintId="mood-role-hint"
        hidden={role === 'student'}
      />

      <div id="mood-student" className="mood-student-screen" hidden={role !== 'student'}>
        <div className="mood-checkin" id="mood-checkin-root">
          <header className="mood-checkin__toolbar">
            <button
              type="button"
              className="mood-checkin__icon-btn"
              id="mood-emotion-back"
              aria-label="Back"
              onClick={() => setModule('chat')}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <span className="mood-checkin__toolbar-title">Check-in</span>
            <button
              type="button"
              className="mood-checkin__icon-btn"
              id="mood-emotion-close"
              aria-label="Close"
              onClick={() => setModule('chat')}
            >
              <span aria-hidden="true">×</span>
            </button>
          </header>

          <div className="mood-checkin__sheet">
            <h2 className="mood-checkin__title">How are you feeling today?</h2>
            <p className="mood-checkin__subtitle">Take a moment to check in with yourself. Your feelings matter.</p>

            <div className="mood-checkin__spectrum" role="radiogroup" aria-label="How pleasant does it feel">
              {MOOD_STEPS.map((step) => {
                const selected = moodLevel === step.level;
                return (
                  <div key={step.level} className="mood-checkin__step">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={step.caps}
                      title={step.caps}
                      className={cx('mood-checkin__face-btn', selected && 'is-selected')}
                      onClick={() => {
                        setMoodLevel(step.level);
                        setSuccess(false);
                      }}
                    >
                      <span className={cx('mood-checkin__face', step.faceClass)} aria-hidden="true">
                        <span className="mood-checkin__emoji">{step.emoji}</span>
                      </span>
                    </button>
                    <span className={cx('mood-checkin__step-label', step.labelClass)}>{step.caps}</span>
                  </div>
                );
              })}
            </div>

            <div className="mood-checkin__section">
              <h3 className="mood-checkin__section-title">What&apos;s on your mind?</h3>
              <div className="mood-checkin__pills" role="group" aria-label="What influenced your mood">
                {REASON_TAGS.map((t) => {
                  const on = selectedTags.has(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={cx('mood-checkin__pill', on && 'is-selected')}
                      aria-pressed={on}
                      onClick={() => toggleTag(t.id)}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
              {showOtherField && (
                <label className="mood-checkin__other-field">
                  <span className="visually-hidden">Specify other</span>
                  <input
                    type="text"
                    className="mood-checkin__other-input"
                    placeholder="Please specify if &quot;Other&quot;…"
                    autoComplete="off"
                    value={otherText}
                    onChange={(e) => {
                      setOtherText(e.target.value);
                      setSuccess(false);
                    }}
                  />
                </label>
              )}
            </div>

            <div className="mood-checkin__section">
              <h3 className="mood-checkin__section-title">Anything to add?</h3>
              <label className="mood-checkin__note-wrap">
                <span className="visually-hidden">Optional note</span>
                <textarea
                  className="mood-checkin__textarea"
                  id="mood-note"
                  rows={4}
                  maxLength={2000}
                  placeholder="Share your thoughts here… It stays private within your journal."
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setSuccess(false);
                  }}
                />
              </label>
            </div>

            <div className="mood-checkin__actions">
              <button
                type="button"
                className="mood-checkin__submit"
                id="mood-submit"
                disabled={saving || !hydrated}
                onClick={() => void submitStudentMood()}
              >
                {saving ? 'Saving…' : 'Submit my feedback'}
                {!saving && <ChevronRight className="mood-checkin__submit-icon" strokeWidth={2.5} size={18} aria-hidden />}
              </button>
            </div>

            <p className="mood-checkin__success" id="mood-success" role="status" hidden={!success}>
              Saved. Your parent can see this week’s check-in on the dashboard.
            </p>
          </div>
        </div>
      </div>

      <div id="mood-parent" className="mood-block" hidden={role !== 'parent'}>
        <h3 className="mood-block__title dash-card__title--sky">This week at a glance</h3>
        <div className="report-cards" id="parent-mood-report">
          {PARENT_REPORT.map((r) => (
            <div key={r.label} className="report-card">
              <div className="report-card__label">{r.label}</div>
              <div className="report-card__value">{r.value}</div>
              <p className="report-card__note">{r.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div id="mood-teacher" className="mood-block" hidden={role !== 'teacher'}>
        <h3 className="mood-block__title dash-card__title--lavender">Class mood overview</h3>
        <div className="table-wrap">
          <table className="data-table" id="teacher-mood-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Dominant mood</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {TEACHER_MOOD_ROWS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) => (
                    <td key={`${row[0]}-${i}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
