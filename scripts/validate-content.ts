import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Post, Topic } from '../src/domain/types.ts';
import { validateCatalog } from '../src/domain/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TOPICS_PATH = path.join(ROOT_DIR, 'content', 'topics.json');
const POSTS_DIR = path.join(ROOT_DIR, 'content', 'posts');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const checkLiveLinks = process.argv.includes('--check-live-links');

function loadTopics(): Topic[] {
  const raw = fs.readFileSync(TOPICS_PATH, 'utf-8');
  return JSON.parse(raw) as Topic[];
}

function loadPosts(): Post[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.json')).sort();
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8');
    return JSON.parse(raw) as Post;
  });
}

async function checkUrlReachable(url: string): Promise<{ ok: boolean; status: number | string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    let response = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'NucleoDigital-LinkValidator/1.0 (+https://vercel.app)',
      },
    });

    // Alguns sites confiáveis bloqueiam HEAD (405/403) mas respondem 200 em GET
    if (response.status === 405 || response.status === 403 || response.status === 400) {
      response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; NucleoDigital-LinkValidator/1.0)',
        },
      });
    }

    if (!response.url.startsWith('https://')) {
      return { ok: false, status: `redirected-to-non-https (${response.url})` };
    }

    return { ok: response.status >= 200 && response.status < 400, status: response.status };
  } catch (err) {
    return { ok: false, status: err instanceof Error ? err.message : 'network-error' };
  } finally {
    clearTimeout(timeout);
  }
}

async function main(): Promise<void> {
  const topics = loadTopics();
  const posts = loadPosts();

  const report = validateCatalog(topics, posts);

  // Verifica se imagens locais referenciadas realmente existem em public/
  for (const post of posts) {
    if (post.coverImage?.src) {
      const relativeImg = post.coverImage.src.replace(/^\/+/, '');
      const fullImgPath = path.join(PUBLIC_DIR, relativeImg);
      if (!fs.existsSync(fullImgPath)) {
        report.issues.push({
          level: 'error',
          scope: `post:${post.slug}`,
          message: `Imagem referenciada não encontrada em public/: ${post.coverImage.src}`,
        });
        report.valid = false;
      }
    }
  }

  if (checkLiveLinks && posts.length > 0) {
    console.log('🔎 Verificando disponibilidade HTTP real de todas as fontes...');
    const uniqueUrls = new Map<string, string[]>();
    for (const post of posts) {
      for (const source of post.sources) {
        const list = uniqueUrls.get(source.url) ?? [];
        list.push(post.slug);
        uniqueUrls.set(source.url, list);
      }
    }

    for (const [url, slugs] of uniqueUrls.entries()) {
      const result = await checkUrlReachable(url);
      if (!result.ok) {
        report.issues.push({
          level: 'error',
          scope: `post:${slugs.join(',')}`,
          message: `Link inacessível ou inválido (${result.status}): ${url}`,
        });
        report.valid = false;
      } else {
        console.log(`  ✅ [${result.status}] ${url}`);
      }
    }
  }

  for (const issue of report.issues) {
    const icon = issue.level === 'error' ? '❌' : '⚠️';
    console.log(`${icon} [${issue.scope}] ${issue.message}`);
  }

  if (!report.valid) {
    console.error('\nValidação de conteúdo falhou. Corrija os erros antes de publicar.');
    process.exit(1);
  }

  console.log(`\n✅ Conteúdo válido! ${topics.length} temas e ${posts.length} publicações verificadas.`);
}

main();
