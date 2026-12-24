import type { Post, Topic, ValidationIssue, ValidationReport } from './types.ts';
import { normalizeUrl, validateSourceUrl } from './security.ts';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function validateTopics(topics: Topic[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seenSlugs = new Set<string>();

  if (!Array.isArray(topics) || topics.length === 0) {
    issues.push({
      level: 'error',
      scope: 'topics.json',
      message: 'É necessário ter pelo menos 1 tema cadastrado em content/topics.json.',
    });
    return issues;
  }

  for (const topic of topics) {
    const scope = `topic:${topic.slug || '(sem-slug)'}`;

    if (!topic.slug || !SLUG_REGEX.test(topic.slug)) {
      issues.push({
        level: 'error',
        scope,
        message: 'Slug inválido. Use apenas letras minúsculas, números e hífens.',
      });
    } else if (seenSlugs.has(topic.slug)) {
      issues.push({
        level: 'error',
        scope,
        message: `Slug de tema duplicado: "${topic.slug}".`,
      });
    } else {
      seenSlugs.add(topic.slug);
    }

    if (!topic.title || topic.title.trim().length < 3) {
      issues.push({ level: 'error', scope, message: 'Título do tema é obrigatório (mín. 3 caracteres).' });
    }

    if (!topic.description || topic.description.trim().length < 15) {
      issues.push({ level: 'error', scope, message: 'Descrição do tema deve ter pelo menos 15 caracteres.' });
    }

    if (!['auto', 'always', 'never'].includes(topic.generateImages)) {
      issues.push({ level: 'error', scope, message: 'generateImages deve ser "auto", "always" ou "never".' });
    }

    if (typeof topic.maxPostsPerRun !== 'number' || topic.maxPostsPerRun < 1 || topic.maxPostsPerRun > 5) {
      issues.push({ level: 'error', scope, message: 'maxPostsPerRun deve ser um número entre 1 e 5.' });
    }
  }

  return issues;
}

export function validatePosts(posts: Post[], topics: Topic[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const topicMap = new Map(topics.map((t) => [t.slug, t]));
  const seenPostSlugs = new Set<string>();
  const seenTitles = new Set<string>();

  for (const post of posts) {
    const scope = `post:${post.slug || '(sem-slug)'}`;

    if (!post.slug || !SLUG_REGEX.test(post.slug)) {
      issues.push({ level: 'error', scope, message: 'Slug de post inválido.' });
    } else if (seenPostSlugs.has(post.slug)) {
      issues.push({ level: 'error', scope, message: `Slug de post duplicado: "${post.slug}".` });
    } else {
      seenPostSlugs.add(post.slug);
    }

    const normalizedTitle = post.title?.trim().toLowerCase() ?? '';
    if (!normalizedTitle || normalizedTitle.length < 8) {
      issues.push({ level: 'error', scope, message: 'Título do post é obrigatório (mín. 8 caracteres).' });
    } else if (seenTitles.has(normalizedTitle)) {
      issues.push({ level: 'error', scope, message: `Título duplicado detectado: "${post.title}".` });
    } else {
      seenTitles.add(normalizedTitle);
    }

    const topic = topicMap.get(post.topicSlug);
    if (!topic) {
      issues.push({
        level: 'error',
        scope,
        message: `topicSlug "${post.topicSlug}" não existe em content/topics.json.`,
      });
    }

    if (!ISO_DATE_REGEX.test(post.publishedAt)) {
      issues.push({ level: 'error', scope, message: 'publishedAt deve estar no formato YYYY-MM-DD.' });
    }

    if (!post.summary || post.summary.trim().length < 30) {
      issues.push({ level: 'error', scope, message: 'Resumo (summary) deve ter pelo menos 30 caracteres.' });
    }

    if (!Array.isArray(post.sections) || post.sections.length === 0) {
      issues.push({ level: 'error', scope, message: 'O post deve conter pelo menos 1 seção de conteúdo.' });
    }

    if (!Array.isArray(post.sources) || post.sources.length === 0) {
      issues.push({ level: 'error', scope, message: 'O post deve citar pelo menos 1 fonte confiável verificada.' });
    } else {
      const seenPostSourceUrls = new Set<string>();
      for (const source of post.sources) {
        const result = validateSourceUrl(source.url, topic?.allowedDomains ?? []);
        if (!result.safe) {
          issues.push({
            level: 'error',
            scope,
            message: `Fonte rejeitada (${source.url}): ${result.reason}`,
          });
        } else if (result.normalizedUrl) {
          if (seenPostSourceUrls.has(result.normalizedUrl)) {
            issues.push({
              level: 'warning',
              scope,
              message: `URL de fonte repetida no mesmo post: ${result.normalizedUrl}`,
            });
          }
          seenPostSourceUrls.add(result.normalizedUrl);
        }

        if (!ISO_DATE_REGEX.test(source.verifiedAt)) {
          issues.push({
            level: 'error',
            scope,
            message: `Fonte "${source.title}" precisa de verifiedAt no formato YYYY-MM-DD.`,
          });
        }
      }
    }

    if (post.coverImage) {
      if (!post.coverImage.src.startsWith('/images/')) {
        issues.push({
          level: 'error',
          scope,
          message: 'coverImage.src deve apontar para uma imagem local em /images/... (sem hotlinks externos).',
        });
      }
      if (!post.coverImage.alt || post.coverImage.alt.trim().length < 5) {
        issues.push({ level: 'error', scope, message: 'coverImage.alt é obrigatório para acessibilidade.' });
      }
    }
  }

  return issues;
}

export function validateCatalog(topics: Topic[], posts: Post[]): ValidationReport {
  const issues = [...validateTopics(topics), ...validatePosts(posts, topics)];
  const hasErrors = issues.some((i) => i.level === 'error');
  return {
    valid: !hasErrors,
    issues,
  };
}

export function collectPublishedSourceUrls(posts: Post[]): Set<string> {
  const urls = new Set<string>();
  for (const post of posts) {
    for (const source of post.sources) {
      const normalized = normalizeUrl(source.url);
      if (normalized) urls.add(normalized);
    }
  }
  return urls;
}
