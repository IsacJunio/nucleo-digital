import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { getPostBySlug, getTopicBySlug } from '../data/repository';
import { TopicPill } from '../components/TopicPill';
import { VerifiedSourcesBox } from '../components/VerifiedSourcesBox';

export function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPostBySlug(slug) : undefined;
  const topic = post ? getTopicBySlug(post.topicSlug) : undefined;

  if (!post) {
    return (
      <div className="container">
        <div className="empty-state">
          <h1>Publicação não encontrada</h1>
          <Link to="/" className="back-link">
            <ArrowLeft size={16} /> Voltar para o início
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <article className="article-shell">
        <Link to={topic ? `/tema/${topic.slug}` : '/'} className="back-link">
          <ArrowLeft size={16} /> {topic ? `Voltar para ${topic.title}` : 'Voltar para o início'}
        </Link>

        <header className="article-header">
          <TopicPill topic={topic} />
          <h1 className="article-title">{post.title}</h1>
          <p className="article-subtitle">{post.subtitle}</p>

          <div className="article-meta">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Calendar size={15} /> Publicado em {post.publishedAt}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock size={15} /> {post.readingTimeMinutes} min de leitura
            </span>
          </div>
        </header>

        {post.coverImage && (
          <figure className="article-cover-figure">
            <img
              src={post.coverImage.src}
              alt={post.coverImage.alt}
              className="article-cover-img"
            />
            {post.coverImage.caption && (
              <figcaption className="article-cover-caption">{post.coverImage.caption}</figcaption>
            )}
          </figure>
        )}

        {post.keyTakeaways.length > 0 && (
          <aside className="takeaways-box" aria-label="Pontos principais">
            <h2 className="takeaways-title">Pontos-chave</h2>
            <ul className="takeaways-list">
              {post.keyTakeaways.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </aside>
        )}

        {post.sections.map((section) => (
          <section key={section.heading} className="article-section">
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
            {section.bulletPoints && section.bulletPoints.length > 0 && (
              <ul>
                {section.bulletPoints.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <div className="tag-bar" style={{ marginTop: '1.5rem' }}>
          {post.tags.map((tag) => (
            <span key={tag} className="tag-chip">
              #{tag}
            </span>
          ))}
        </div>

        <VerifiedSourcesBox sources={post.sources} />
      </article>
    </div>
  );
}
