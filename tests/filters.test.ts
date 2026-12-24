import { describe, expect, it } from 'vitest';
import { extractUniqueTags, filterPosts } from '../src/domain/filters';
import type { Post } from '../src/domain/types';

const samplePosts: Post[] = [
  {
    slug: 'post-antigo',
    topicSlug: 'como-funciona-ia',
    title: 'Redes Neurais Básicas',
    subtitle: 'Conceitos iniciais',
    summary: 'Como funcionam camadas densas em redes neurais.',
    publishedAt: '2026-12-01',
    readingTimeMinutes: 3,
    tags: ['IA', 'Fundamentos'],
    keyTakeaways: ['Camadas aprendem pesos.'],
    sections: [{ heading: 'Base', paragraphs: ['Texto'] }],
    sources: [{ title: 'Fonte', publisher: 'Pub', url: 'https://arxiv.org/abs/1706.03762', verifiedAt: '2026-12-01' }],
  },
  {
    slug: 'post-novo',
    topicSlug: 'como-funciona-banco-de-dados',
    title: 'Transações ACID no PostgreSQL',
    subtitle: 'Consistência de dados',
    summary: 'Atomicidade e isolamento em bancos relacionais.',
    publishedAt: '2026-12-20',
    readingTimeMinutes: 5,
    tags: ['PostgreSQL', 'Fundamentos'],
    keyTakeaways: ['ACID protege integridade.'],
    sections: [{ heading: 'ACID', paragraphs: ['Texto'] }],
    sources: [{ title: 'Docs', publisher: 'PG', url: 'https://www.postgresql.org/docs/', verifiedAt: '2026-12-20' }],
  },
];

describe('filters', () => {
  it('ordena posts mais recentes primeiro', () => {
    const result = filterPosts(samplePosts, {});
    expect(result[0].slug).toBe('post-novo');
  });

  it('filtra por tema e por termo de busca', () => {
    const byTopic = filterPosts(samplePosts, { topicSlug: 'como-funciona-ia' });
    expect(byTopic).toHaveLength(1);
    expect(byTopic[0].slug).toBe('post-antigo');

    const byQuery = filterPosts(samplePosts, { query: 'ACID' });
    expect(byQuery).toHaveLength(1);
    expect(byQuery[0].slug).toBe('post-novo');
  });

  it('extrai tags únicas ordenadas por frequência', () => {
    const tags = extractUniqueTags(samplePosts);
    expect(tags[0]).toBe('Fundamentos');
  });
});
