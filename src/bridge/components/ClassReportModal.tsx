import { useId, useMemo, useRef, useState } from 'react';
import { Check, TrendingDown, TrendingUp, Upload } from 'lucide-react';
import { Checkbox } from 'react-aria-components';
import { Button } from '@/bridge/components/ui/Button';
import { ClassReportPieChart } from '@/bridge/components/ClassReportPieChart';
import { FieldSelect } from '@/bridge/components/ui/FieldSelect';
import { FieldTextArea } from '@/bridge/components/ui/FieldTextArea';
import { FieldTextInput } from '@/bridge/components/ui/FieldTextInput';
import { REPORT_DRAFT_BODY, REPORT_DRAFT_TITLE } from '@/bridge/mockData';
import {
  DEFAULT_GRADE_SLICES,
  DEFAULT_KNOWLEDGE_POINTS,
  mockStudentReportRows,
  type GradeSlice,
} from '@/bridge/mockClassReportData';
import { cx } from '@/bridge/cx';

const STEPS = [
  { id: 'basics', label: 'Report basics' },
  { id: 'insights', label: 'Insights & charts' },
  { id: 'audience', label: 'Audience' },
] as const;

type Phase = 'basics' | 'insights' | 'audience' | 'success';

function stepIndex(phase: Phase): number {
  switch (phase) {
    case 'basics':
      return 0;
    case 'insights':
      return 1;
    case 'audience':
    case 'success':
      return 2;
    default:
      return 0;
  }
}

const REPORT_KIND_OPTIONS = [
  { value: 'exam', label: 'Single exam (whole class)' },
  { value: 'midterm', label: 'Mid-term / half-semester summary' },
] as const;

function composeReportBody(
  reportKind: string,
  summary: string,
  slices: GradeSlice[],
  knowledge: string[],
  students: ReturnType<typeof mockStudentReportRows>,
): string {
  const kindLabel = reportKind === 'midterm' ? 'Mid-term / half-semester summary' : 'Single exam (whole class)';
  const lines: string[] = [];
  lines.push(`**Report type:** ${kindLabel}`, '', '## Summary', summary.trim() || '—', '');
  lines.push('## Grade distribution');
  for (const s of slices) {
    lines.push(`- ${s.band}: ${s.count} students`);
  }
  lines.push('', '## Key knowledge assessed');
  knowledge.filter(Boolean).forEach((k, i) => lines.push(`${i + 1}. ${k}`));
  lines.push('', '## Class snapshot (rank · score · vs last assessment)');
  students.forEach((r) => {
    const sign = r.delta >= 0 ? '+' : '';
    lines.push(`${r.rank}. ${r.name} — ${r.score} (${sign}${r.delta} vs last)`);
  });
  return lines.join('\n');
}

export function ClassReportModal({
  onClose,
  pushTeacherReport,
}: {
  onClose: () => void;
  pushTeacherReport: (title: string, body: string, toStudents: boolean, toParents: boolean) => void;
}) {
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const uploadDescId = useId();
  const [uploadLabel, setUploadLabel] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('basics');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [reportKind, setReportKind] = useState<string>('exam');
  const [gradeSlices] = useState<GradeSlice[]>(() => [...DEFAULT_GRADE_SLICES]);
  const [knowledge, setKnowledge] = useState<string[]>(() => [...DEFAULT_KNOWLEDGE_POINTS]);
  const studentRows = useMemo(() => mockStudentReportRows(), []);
  const [toStudents, setToStudents] = useState(true);
  const [toParents, setToParents] = useState(true);
  const [audienceHint, setAudienceHint] = useState(false);
  const audienceHintId = useId();

  const activeStep = stepIndex(phase);
  const canBasics = Boolean(title.trim()) && Boolean(summary.trim());

  const stepper = (
    <nav className="learning-card-steps" aria-label="Report wizard steps">
      <ol className="learning-card-steps__list">
        {STEPS.map((s, i) => {
          const done = i < activeStep;
          const current = i === activeStep;
          const upcoming = i > activeStep;
          return (
            <li
              key={s.id}
              className={cx(
                'learning-card-steps__item',
                done && 'is-done',
                current && 'is-current',
                upcoming && 'is-upcoming',
              )}
              aria-current={current ? 'step' : undefined}
            >
              <span className="learning-card-steps__badge" aria-hidden="true">
                {done ? <Check className="learning-card-steps__check" strokeWidth={2.5} size={14} /> : i + 1}
              </span>
              <span className="learning-card-steps__label">{s.label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );

  function submitPush() {
    if (!toStudents && !toParents) {
      setAudienceHint(true);
      return;
    }
    setAudienceHint(false);
    const t = title.trim() || 'Untitled class report';
    const body = composeReportBody(reportKind, summary, gradeSlices, knowledge, studentRows);
    pushTeacherReport(t, body, toStudents, toParents);
    setPhase('success');
  }

  if (phase === 'success') {
    return (
      <>
        <div className="modal__header modal__header--learning-card">
          <h3 id="modal-report-title" className="modal__title">
            Class report
          </h3>
          <p className="modal__lede">Report pushed to Messages (demo).</p>
        </div>
        <div className="modal__scroll learning-card-main__scroll">
          <p className="form-success" role="status">
            Report pushed. Students and/or parents will see it under Chat.
          </p>
        </div>
        <div className="modal__footer">
          <div className="modal__actions">
            <Button variant="primary" pill type="button" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="modal__header modal__header--learning-card modal__header--class-report">
        <div className="modal__header__lead">
          <h3 id="modal-report-title" className="modal__title">
            Class report
          </h3>
          <p className="modal__lede">
            Build a class-level report for one exam or a mid-term summary: summary, grade mix, key topics, and how each
            student moved vs last time. Then push to <strong>Messages</strong> (demo).
          </p>
        </div>
        <div className="modal__header__toolbar">
          <p className="class-report-upload-desc" id={uploadDescId}>
            The AI analyzes exam papers or uploaded documents holistically.
          </p>
          <input
            ref={uploadInputRef}
            type="file"
            className="visually-hidden"
            tabIndex={-1}
            aria-describedby={uploadDescId}
            accept=".pdf,.doc,.docx,.txt,application/pdf"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setUploadLabel(f ? f.name : null);
            }}
          />
          <Button
            type="button"
            variant="secondary"
            pill
            sm
            className="class-report-upload-btn"
            aria-describedby={uploadDescId}
            onClick={() => uploadInputRef.current?.click()}
          >
            <Upload className="class-report-upload-btn__icon" strokeWidth={2} size={16} aria-hidden />
            Upload document
          </Button>
          {uploadLabel ? (
            <span className="class-report-upload-filename" title={uploadLabel}>
              Selected: {uploadLabel}
            </span>
          ) : null}
        </div>
      </div>

      <div className="learning-card-wizard">
        {stepper}
        <div className="learning-card-main">
          {phase === 'basics' && (
            <form
              className="book-form learning-card-form"
              id="form-class-report-basics"
              onSubmit={(e) => {
                e.preventDefault();
                if (!canBasics) return;
                setPhase('insights');
              }}
            >
              <div className="modal__scroll learning-card-main__scroll">
                <FieldTextInput
                  id="cr-title"
                  label="Report title"
                  value={title}
                  onChange={setTitle}
                  isRequired
                  placeholder="e.g. G9 Math — Unit 3 exam (Apr 2026)"
                />
                <FieldSelect
                  id="cr-kind"
                  label="Report type"
                  value={reportKind}
                  onValueChange={setReportKind}
                  options={[...REPORT_KIND_OPTIONS]}
                />
                <FieldTextArea
                  id="cr-summary"
                  label="Summary"
                  value={summary}
                  onChange={setSummary}
                  rows={6}
                  isRequired
                  placeholder="Overall class performance, what went well, what to reinforce next…"
                />
                <div className="class-report-demo-fill">
                  <Button
                    variant="text"
                    type="button"
                    id="btn-class-report-draft"
                    onClick={() => {
                      setTitle(REPORT_DRAFT_TITLE);
                      setSummary(REPORT_DRAFT_BODY);
                    }}
                  >
                    Load sample text (demo)
                  </Button>
                </div>
              </div>
              <div className="modal__footer">
                <div className="modal__actions">
                  <Button variant="text" type="button" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button variant="primary" pill type="submit" disabled={!canBasics}>
                    Continue to insights
                  </Button>
                </div>
              </div>
            </form>
          )}

          {phase === 'insights' && (
            <form
              className="book-form learning-card-form"
              id="form-class-report-insights"
              onSubmit={(e) => {
                e.preventDefault();
                setPhase('audience');
              }}
            >
              <div className="modal__scroll learning-card-main__scroll class-report-insights-scroll">
                <section className="class-report-section" aria-labelledby="cr-grade-heading">
                  <h4 id="cr-grade-heading" className="class-report-section__title">
                    Grade distribution
                  </h4>
                  <p className="class-report-section__hint">Demo counts for 30 students — shown in the pie chart and pushed in the report body.</p>
                  <div className="class-report-grade-block">
                    <div className="class-report-pie-wrap">
                      <ClassReportPieChart slices={gradeSlices} size={200} />
                    </div>
                    <ul className="class-report-legend" aria-label="Grade breakdown">
                      {gradeSlices.map((s) => (
                        <li key={s.band} className="class-report-legend__row">
                          <span className="class-report-legend__swatch" style={{ background: s.color }} aria-hidden />
                          <span className="class-report-legend__label">{s.label}</span>
                          <span className="class-report-legend__count">{s.count}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>

                <section className="class-report-section" aria-labelledby="cr-kn-heading">
                  <h4 id="cr-kn-heading" className="class-report-section__title">
                    Key knowledge assessed
                  </h4>
                  <p className="class-report-section__hint">Top topics this assessment focused on (editable).</p>
                  {[0, 1, 2].map((i) => (
                    <FieldTextInput
                      key={i}
                      id={`cr-kn-${i}`}
                      label={`Knowledge ${i + 1}`}
                      value={knowledge[i] ?? ''}
                      onChange={(v) =>
                        setKnowledge((prev) => {
                          const next = [...prev];
                          next[i] = v;
                          return next;
                        })
                      }
                      placeholder={['e.g. 圆周率 π 与周长', 'e.g. 勾股定理', 'e.g. 一次函数'][i]}
                    />
                  ))}
                </section>

                <section className="class-report-section" aria-labelledby="cr-st-heading">
                  <h4 id="cr-st-heading" className="class-report-section__title">
                    Student status
                  </h4>
                  <p className="class-report-section__hint">
                    30 students — rank, score, and change vs last assessment (demo data).
                  </p>
                  <div className="class-report-table-wrap">
                    <table className="class-report-table">
                      <thead>
                        <tr>
                          <th scope="col">Rank</th>
                          <th scope="col">Name</th>
                          <th scope="col">Score</th>
                          <th scope="col">vs last</th>
                        </tr>
                      </thead>
                      <tbody>
                        {studentRows.map((r) => (
                          <tr key={r.name}>
                            <td>{r.rank}</td>
                            <td>{r.name}</td>
                            <td>{r.score}</td>
                            <td>
                              <span
                                className={cx(
                                  'class-report-delta',
                                  r.delta > 0 && 'class-report-delta--up',
                                  r.delta < 0 && 'class-report-delta--down',
                                  r.delta === 0 && 'class-report-delta--flat',
                                )}
                              >
                                {r.delta > 0 ? (
                                  <TrendingUp className="class-report-delta__icon" strokeWidth={2} size={14} aria-hidden />
                                ) : r.delta < 0 ? (
                                  <TrendingDown className="class-report-delta__icon" strokeWidth={2} size={14} aria-hidden />
                                ) : null}
                                {r.delta > 0 ? `+${r.delta}` : r.delta}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
              <div className="modal__footer">
                <div className="modal__actions">
                  <Button variant="text" type="button" onClick={() => setPhase('basics')}>
                    Back
                  </Button>
                  <Button variant="primary" pill type="submit">
                    Continue to audience
                  </Button>
                </div>
              </div>
            </form>
          )}

          {phase === 'audience' && (
            <form
              className="book-form learning-card-form"
              id="form-class-report-audience"
              onSubmit={(e) => {
                e.preventDefault();
                submitPush();
              }}
            >
              <div className="modal__scroll learning-card-main__scroll">
                <fieldset className="field field--audience">
                  <legend className="field__label">Push to</legend>
                  <div className="audience-chips">
                    <Checkbox isSelected={toStudents} onChange={setToStudents} className="audience-chip audience-chip--rac">
                      <span>👨‍🎓 Students</span>
                    </Checkbox>
                    <Checkbox isSelected={toParents} onChange={setToParents} className="audience-chip audience-chip--rac">
                      <span>👪 Parents</span>
                    </Checkbox>
                  </div>
                  <p className="field__hint" id={audienceHintId} role="alert" hidden={!audienceHint}>
                    Select at least one audience.
                  </p>
                </fieldset>
              </div>
              <div className="modal__footer">
                <div className="modal__actions">
                  <Button variant="text" type="button" onClick={() => setPhase('insights')}>
                    Back
                  </Button>
                  <Button variant="primary" pill type="submit">
                    Push report
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
