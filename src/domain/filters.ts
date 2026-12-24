import type { Post } from './types.ts';

export interface PostFilterOptions {
  topicSlug?: string;
  query?: string;
  tag?: string;
}

export function sortPostsNewestFirst(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => {
    const dateDiff = b.publishedAt.localeCompare(a.publishedAt);
    if (dateDiff !== 0) return dateDiff;
    return a.title.localeCompare(b.title, 'pt-BR');
  });
}

export function filterPosts(posts: Post[], options: PostFilterOptions): Post[] {
  const normalizedQuery = options.query?.trim().toLowerCase() ?? '';
  const normalizedTag = options.tag?.trim().toLowerCase() ?? '';

  return sortPostsNewestFirst(
    posts.filter((post) => {
      if (options.topicSlug && post.topicSlug !== options.topicSlug) {
        return false;
      }

      if (normalizedTag) {
        const hasTag = post.tags.some((t) => t.toLowerCase() === normalizedTag);
        if (!hasTag) return false;
      }

      if (normalizedQuery) {
        const haystack = [
          post.title,
          post.subtitle,
          post.summary,
          ...post.tags,
          ...post.keyTakeaways,
          ...post.sources.map((s) => `${s.title} ${s.publisher}`),
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    })
  );
}

export function extractUniqueTags(posts: Post[]): string[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'))
    .map(([tag]) => tag);
}
