import { Link } from 'react-router-dom';
import { Clock, ShieldCheck } from 'lucide-react';
import type { Post, Topic } from '../domain/types';
import { TopicPill } from './TopicPill';

interface PostCardProps {
  post: Post;
  topic?: Topic;
}

function formatDatePtBr(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, (month ?? 1) - 1, day ?? 1);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function PostCard({ post, topic }: PostCardProps) {
  return (
    <article className="post-card">
      {post.coverImage && (
        <Link to={`/post/${post.slug}`} tabIndex={-1} aria-hidden="true">
          <img
            src={post.coverImage.src}
            alt={post.coverImage.alt}
            className="post-card-cover"
            loading="lazy"
          />
        </Link>
      )}
      <div className="post-card-body">
        <div className="post-meta-row">
          <TopicPill topic={topic} />
          <time dateTime={post.publishedAt}>{formatDatePtBr(post.publishedAt)}</time>
        </div>

        <h3 className="post-card-title">
          <Link to={`/post/${post.slug}`}>{post.title}</Link>
        </h3>

        <p className="post-card-summary">{post.summary}</p>

        <div className="post-card-footer">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <Clock size={14} /> {post.readingTimeMinutes} min
          </span>
          <span className="verified-badge">
            <ShieldCheck size={15} /> {post.sources.length}{' '}
            {post.sources.length === 1 ? 'fonte verificada' : 'fontes verificadas'}
          </span>
        </div>
      </div>
    </article>
  );
}
