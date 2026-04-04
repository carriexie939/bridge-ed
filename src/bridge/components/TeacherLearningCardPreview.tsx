import { useState } from 'react';
import { BookOpen, Check, CircleCheck, ListChecks } from 'lucide-react';
import type { LearningCardItem, LearningCardTonightActionPreset } from '@/bridge/types';
import { LEARNING_CARD_TONIGHT_PRESET_LABELS } from '@/bridge/types';
import { Button } from '@/bridge/components/ui/Button';
import { useBridge } from '@/bridge/BridgeContext';
import { subjectOnlyFromLine } from '@/bridge/learningCardSubject';

const PRESET_TAG: Record<LearningCardTonightActionPreset, string> = {
  quiz: 'SHORT QUIZ',
  parent_led_practice: 'CREATIVE TASK',
  explain_to_parent: 'TEACH-BACK',
};

export function TeacherLearningCardPreview({ card, onClose }: { card: LearningCardItem; onClose: () => void }) {
  const { pushLearningCardToParentChat, showGeneric } = useBridge();
  const [confirmed, setConfirmed] = useState(false);
  const [completionDone, setCompletionDone] = useState(false);
  const included = card.tonightActions.filter((a) => a.include);
  const subjectShort = subjectOnlyFromLine(card.subject);

  function sendToParent() {
    pushLearningCardToParentChat(card);
    onClose();
    showGeneric(
      'New learning card',
      'The learning card was sent to parents. They will see it under Knowledge.',
      'Done!',
    );
  }

  return (
    <div className="lc-preview">
      <article className="lc-preview__card">
        <header className="lc-preview__hero">
          <p className="lc-preview__eyebrow">Learning card preview</p>
          <span className="lc-preview__tag">{card.subject}</span>
          <h2 id="modal-teacher-card-preview-title" className="lc-preview__title">
            {card.title}
          </h2>
        </header>

        <div className="lc-preview__body">
          <section className="lc-preview__section" aria-labelledby="lc-preview-summary-heading">
            <h3 id="lc-preview-summary-heading" className="lc-preview__section-title">
              <BookOpen className="lc-preview__section-icon" strokeWidth={2} size={17} aria-hidden />
              Key concepts overview
            </h3>
            <div className="lc-preview__overview">
              <div className="lc-preview__summary-box">
                <p className="lc-preview__summary-text">{card.summary}</p>
              </div>
              <div className="lc-preview__visual" aria-hidden="true">
                {subjectShort ? (
                  <span className="lc-preview__visual-subject">{subjectShort}</span>
                ) : null}
              </div>
            </div>
          </section>

          <section className="lc-preview__section lc-preview__section--steps" aria-labelledby="lc-preview-actions-heading">
            <h3 id="lc-preview-actions-heading" className="lc-preview__section-title">
              <ListChecks className="lc-preview__section-icon" strokeWidth={2} size={17} aria-hidden />
              Steps to mastery
            </h3>
            <ul className="lc-preview__task-list">
              {included.length === 0 ? (
                <li className="lc-preview__task-empty">No actions selected for this card.</li>
              ) : (
                included.map((action) => {
                  const copy = LEARNING_CARD_TONIGHT_PRESET_LABELS[action.preset];
                  return (
                    <li key={action.preset} className="lc-preview__task-row">
                      <span className="lc-preview__task-radio lc-preview__task-radio--static" aria-hidden />
                      <div className="lc-preview__task-body">
                        <span className="lc-preview__task-name">{copy.title}</span>
                        <span className="lc-preview__task-desc">{copy.description}</span>
                      </div>
                      <span className="lc-preview__task-kind">{PRESET_TAG[action.preset]}</span>
                    </li>
                  );
                })
              )}
            </ul>

            <div className="lc-preview__completion">
              <h4 id="lc-preview-status-heading" className="lc-preview__section-title">
                <CircleCheck className="lc-preview__section-icon" strokeWidth={2} size={17} aria-hidden />
                Status
              </h4>
              <button
                type="button"
                className="lc-preview__completion-btn"
                aria-labelledby="lc-preview-status-heading lc-preview-done-label"
                onClick={() => setCompletionDone((v) => !v)}
                aria-pressed={completionDone}
              >
                <span
                  className="lc-preview__task-radio"
                  data-done={completionDone ? 'true' : undefined}
                  aria-hidden
                >
                  {completionDone ? <Check strokeWidth={3} size={14} className="lc-preview__task-check" /> : null}
                </span>
                <span id="lc-preview-done-label" className="lc-preview__completion-label">
                  Done
                </span>
              </button>
            </div>
          </section>

          {confirmed ? (
            <p className="lc-preview__confirm-note" role="status">
              Review confirmed. You can send this card to parents below.
            </p>
          ) : null}
        </div>

        <footer className="lc-preview__actions">
          <Button variant="text" type="button" className="lc-preview__btn-back" onClick={onClose}>
            Back
          </Button>
          <div className="lc-preview__actions-primary">
            {!confirmed ? (
              <button type="button" className="lc-preview__confirm-btn" onClick={() => setConfirmed(true)}>
                Confirm task review
              </button>
            ) : (
              <button type="button" className="lc-preview__done-btn" onClick={sendToParent}>
                Send to parent
              </button>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}
