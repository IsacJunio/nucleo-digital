import { describe, expect, it } from 'vitest';
import { validateCatalog } from '../src/domain/validation';
import type { Post, Topic } from '../src/domain/types';

const baseTopic: Topic = {
  slug: 'como-funciona-ia',
  title: 'Como funciona a IA',
  shortTitle: 'IA',
  description: 'Explicações claras sobre inteligência artificial e modelos modernos.',
  accentColor: '#0284c7',
  active: true,
  generateImages: 'auto',
  maxPostsPerRun: 2,
  allowedDomains: [],
  keywords: ['IA'],
};

const basePost: Post = {
  slug: 'entendendo-tokens',
  topicSlug: 'como-funciona-ia',
  title: 'Entendendo tokens em modelos de linguagem',
  subtitle: 'Como textos viram números antes de passar pela rede neural.',
  summary: 'Resumo completo explicando tokenização e embeddings em modelos de linguagem modernos.',
  publishedAt: '2026-12-24',
  readingTimeMinutes: 4,
  tags: ['LLM', 'Tokens'],
  keyTakeaways: ['Tokens são subunidades de texto.'],
  sections: [{ heading: 'Introdução', paragraphs: ['Conteúdo técnico claro.'] }],
  sources: [
    {
      title: 'Documentação oficial',
      publisher: 'Google AI',
      url: 'https://ai.google.dev/gemini-api/docs',
      verifiedAt: '2026-12-24',
    },
  ],
};

describe('validateCatalog', () => {
  it('aprova um catálogo consistente com tema e post válidos', () => {
    const report = validateCatalog([baseTopic], [basePost]);
    expect(report.valid).toBe(true);
    expect(report.issues).toHaveLength(0);
  });

  it('detecta post referenciando tema inexistente', () => {
    const report = validateCatalog([baseTopic], [{ ...basePost, topicSlug: 'tema-inexistente' }]);
    expect(report.valid).toBe(false);
    expect(report.issues.some((i) => i.message.includes('não existe'))).toBe(true);
  });

  it('bloqueia slugs e títulos duplicados', () => {
    const report = validateCatalog([baseTopic], [basePost, { ...basePost }]);
    expect(report.valid).toBe(false);
    expect(report.issues.some((i) => i.message.includes('duplicado'))).toBe(true);
  });

  it('rejeita hotlink externo em coverImage', () => {
    const report = validateCatalog(
      [baseTopic],
      [{ ...basePost, coverImage: { src: 'https://externo.com/foto.jpg', alt: 'Foto externa' } }]
    );
    expect(report.valid).toBe(false);
    expect(report.issues.some((i) => i.message.includes('/images/'))).toBe(true);
  });
});
