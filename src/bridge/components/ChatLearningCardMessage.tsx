import { BookOpen, ListChecks } from 'lucide-react';
import type { LearningCardItem } from '@/bridge/types';
import { LEARNING_CARD_TONIGHT_PRESET_LABELS } from '@/bridge/types';
import { subjectOnlyFromLine } from '@/bridge/learningCardSubject';

export function ChatLearningCardMessage({ card }: { card: LearningCardItem }) {
  const subjectShort = subjectOnlyFromLine(card.subject);
  const included = card.tonightActions.filter((a) => a.include);

  return (
    <div className="chat-lc-card" role="article" aria-label={`Learning card: ${card.title}`}>
      <div className="chat-lc-card__hero">
        <span className="chat-lc-card__hero-subject">{subjectShort || 'Subject'}</span>
      </div>
      <div className="chat-lc-card__body">
        <span className="chat-lc-card__tag">{card.subject}</span>
        <h4 className="chat-lc-card__title">{card.title}</h4>

        <div className="chat-lc-card__block">
          <p className="chat-lc-card__block-head">
            <BookOpen className="chat-lc-card__icon" strokeWidth={2} size={14} aria-hidden />
            Key concepts overview
          </p>
          <p className="chat-lc-card__summary">{card.summary}</p>
        </div>

        {included.length > 0 && (
          <div className="chat-lc-card__block">
            <p className="chat-lc-card__block-head">
              <ListChecks className="chat-lc-card__icon" strokeWidth={2} size={14} aria-hidden />
              Steps to mastery
            </p>
            <ul className="chat-lc-card__actions">
              {included.map((a) => (
                <li key={a.preset}>
                  <span className="chat-lc-card__action-title">
                    {LEARNING_CARD_TONIGHT_PRESET_LABELS[a.preset].title}
                  </span>
                  <span className="chat-lc-card__action-desc">
                    {LEARNING_CARD_TONIGHT_PRESET_LABELS[a.preset].description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
