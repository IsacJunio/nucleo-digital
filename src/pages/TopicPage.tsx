import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { getPostsByTopic, getTopicBySlug } from '../data/repository';
import { extractUniqueTags, filterPosts } from '../domain/filters';
import { PostCard } from '../components/PostCard';

export function TopicPage() {
  const { slug } = useParams<{ slug: string }>();
  const topic = slug ? getTopicBySlug(slug) : undefined;
  const topicPosts = useMemo(() => (slug ? getPostsByTopic(slug) : []), [slug]);
  const tags = useMemo(() => extractUniqueTags(topicPosts), [topicPosts]);

  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  const filteredPosts = useMemo(
    () => filterPosts(topicPosts, { query, tag: selectedTag }),
    [topicPosts, query, selectedTag]
  );

  if (!topic) {
    return (
      <div className="container">
        <div className="empty-state">
          <h1>Tema não encontrado</h1>
          <p>Esse tema ainda não existe em content/topics.json.</p>
          <Link to="/" className="back-link">
            <ArrowLeft size={16} /> Voltar para o início
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> Todos os temas
      </Link>

      <section className="hero" style={{ paddingTop: '0.5rem' }}>
        <div className="topic-pill" style={{ marginBottom: '0.85rem' }}>
          <span
            className="topic-dot"
            style={{ backgroundColor: topic.accentColor }}
            aria-hidden="true"
          />
          Página temática • {topicPosts.length}{' '}
          {topicPosts.length === 1 ? 'publicação' : 'publicações'}
        </div>
        <h1 className="hero-title">{topic.title}</h1>
        <p className="hero-description" style={{ marginBottom: 0 }}>
          {topic.description}
        </p>
      </section>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Buscar em ${topic.title}...`}
            className="search-input"
            aria-label={`Buscar em ${topic.title}`}
          />
        </div>

        {tags.length > 0 && (
          <div className="tag-bar" role="group" aria-label="Tags do tema">
            <button
              type="button"
              className={`tag-chip${selectedTag === '' ? ' active' : ''}`}
              onClick={() => setSelectedTag('')}
            >
              Todas
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`tag-chip${selectedTag === tag ? ' active' : ''}`}
                onClick={() => setSelectedTag((prev) => (prev === tag ? '' : tag))}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {filteredPosts.length === 0 ? (
        <div className="empty-state">
          <p>Ainda não há publicações para esse filtro neste tema.</p>
        </div>
      ) : (
        <div className="posts-grid">
          {filteredPosts.map((post) => (
            <PostCard key={post.slug} post={post} topic={topic} />
          ))}
        </div>
      )}
    </div>
  );
}
