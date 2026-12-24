import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Post, Topic } from '../src/domain/types.ts';
import { collectPublishedSourceUrls } from '../src/domain/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const topics = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'content', 'topics.json'), 'utf-8')) as Topic[];
const postsDir = path.join(ROOT_DIR, 'content', 'posts');
const posts: Post[] = fs.existsSync(postsDir)
  ? fs
      .readdirSync(postsDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(fs.readFileSync(path.join(postsDir, f), 'utf-8')) as Post)
  : [];

const summary = {
  activeTopics: topics
    .filter((t) => t.active)
    .map((t) => ({
      slug: t.slug,
      title: t.title,
      description: t.description,
      generateImages: t.generateImages,
      maxPostsPerRun: t.maxPostsPerRun,
      allowedDomains: t.allowedDomains,
      existingPostCount: posts.filter((p) => p.topicSlug === t.slug).length,
    })),
  existingSlugs: posts.map((p) => p.slug),
  existingTitles: posts.map((p) => p.title),
  existingSourceUrls: [...collectPublishedSourceUrls(posts)],
};

console.log(JSON.stringify(summary, null, 2));
