import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldCheck } from 'lucide-react';
import { getActiveTopics, getAllPosts } from '../data/repository';
import { extractUniqueTags, filterPosts } from '../domain/filters';
import { PostCard } from '../components/PostCard';

export function HomePage() {
  const topics = useMemo(() => getActiveTopics(), []);
  const allPosts = useMemo(() => getAllPosts(), []);
  const topicMap = useMemo(() => new Map(topics.map((t) => [t.slug, t])), [topics]);
  const tags = useMemo(() => extractUniqueTags(allPosts).slice(0, 10), [allPosts]);

  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  const filteredPosts = useMemo(
    () => filterPosts(allPosts, { query, tag: selectedTag }),
    [allPosts, query, selectedTag]
  );

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-eyebrow">
          <ShieldCheck size={15} /> Curadoria contínua com fontes HTTPS verificadas
        </div>
        <h1 className="hero-title">Entenda a tecnologia por dentro, sem ruído.</h1>
        <p className="hero-description">
          Explicações técnicas claras em português sobre inteligência artificial, bancos de dados e
          informática — com publicações atualizadas automaticamente a partir de fontes oficiais e
          links testados antes de ir ao ar.
        </p>

        <div className="topics-strip" aria-label="Páginas de temas">
          {topics.map((topic) => {
            const count = allPosts.filter((p) => p.topicSlug === topic.slug).length;
            return (
              <Link key={topic.slug} to={`/tema/${topic.slug}`} className="topic-tile">
                <div className="topic-tile-header">
                  <h2 className="topic-tile-title">
                    <span
                      className="topic-dot"
                      style={{ backgroundColor: topic.accentColor }}
                      aria-hidden="true"
                    />
                    {topic.title}
                  </h2>
                  <span className="topic-count">{count} {count === 1 ? 'post' : 'posts'}</span>
                </div>
                <p className="topic-tile-desc">{topic.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-label="Publicações recentes">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por assunto, termo técnico ou fonte..."
              className="search-input"
              aria-label="Buscar publicações"
            />
          </div>

          {tags.length > 0 && (
            <div className="tag-bar" role="group" aria-label="Filtrar por tag">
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
            <p>Nenhuma publicação encontrada para esse filtro.</p>
          </div>
        ) : (
          <div className="posts-grid">
            {filteredPosts.map((post) => (
              <PostCard key={post.slug} post={post} topic={topicMap.get(post.topicSlug)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
