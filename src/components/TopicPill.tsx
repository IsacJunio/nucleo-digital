import type { Topic } from '../domain/types';

interface TopicPillProps {
  topic?: Topic;
}

export function TopicPill({ topic }: TopicPillProps) {
  if (!topic) return null;
  return (
    <span className="topic-pill">
      <span className="topic-dot" style={{ backgroundColor: topic.accentColor }} aria-hidden="true" />
      {topic.shortTitle}
    </span>
  );
}
