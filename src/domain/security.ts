/**
 * Regras de segurança e confiabilidade para URLs de fontes externas.
 * Camada pura (sem I/O) para ser reutilizada tanto na UI quanto nos scripts CLI e testes.
 */

export const BLOCKED_SHORTENER_DOMAINS = new Set<string>([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'cutt.ly',
  'rebrand.ly',
  'shorturl.at',
]);

export const BLOCKED_UNTRUSTED_DOMAINS = new Set<string>([
  'clickbait-news.example',
  'spam-tech.example',
  'content-farm.example',
]);

export interface UrlSafetyResult {
  safe: boolean;
  hostname: string | null;
  normalizedUrl: string | null;
  reason?: string;
}

export function normalizeUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    parsed.hash = '';
    // Remove parâmetros comuns de rastreamento (UTM) para deduplicação consistente
    for (const key of [...parsed.searchParams.keys()]) {
      if (key.toLowerCase().startsWith('utm_') || key.toLowerCase() === 'fbclid' || key.toLowerCase() === 'gclid') {
        parsed.searchParams.delete(key);
      }
    }
    const clean = parsed.toString();
    return clean.endsWith('/') && parsed.pathname === '/' ? clean.slice(0, -1) : clean;
  } catch {
    return null;
  }
}

export function domainMatches(hostname: string, allowedDomain: string): boolean {
  const cleanHost = hostname.toLowerCase().replace(/^www\./, '');
  const cleanAllowed = allowedDomain.toLowerCase().trim().replace(/^www\./, '');
  if (!cleanAllowed) return false;
  return cleanHost === cleanAllowed || cleanHost.endsWith(`.${cleanAllowed}`);
}

export function validateSourceUrl(rawUrl: string, allowedDomains: string[] = []): UrlSafetyResult {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return {
      safe: false,
      hostname: null,
      normalizedUrl: null,
      reason: 'URL malformada ou inválida.',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      safe: false,
      hostname: parsed.hostname,
      normalizedUrl: null,
      reason: 'Apenas links HTTPS são permitidos.',
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  if (!host.includes('.') || host === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    return {
      safe: false,
      hostname: host,
      normalizedUrl: null,
      reason: 'Endereços locais ou IPs diretos não são aceitos como fonte pública.',
    };
  }

  if (BLOCKED_SHORTENER_DOMAINS.has(host)) {
    return {
      safe: false,
      hostname: host,
      normalizedUrl: null,
      reason: `Encurtadores de URL (${host}) são bloqueados por segurança.`,
    };
  }

  if (BLOCKED_UNTRUSTED_DOMAINS.has(host)) {
    return {
      safe: false,
      hostname: host,
      normalizedUrl: null,
      reason: `Domínio (${host}) está na lista de bloqueio.`,
    };
  }

  if (allowedDomains.length > 0) {
    const isAllowed = allowedDomains.some((allowed) => domainMatches(host, allowed));
    if (!isAllowed) {
      return {
        safe: false,
        hostname: host,
        normalizedUrl: null,
        reason: `Domínio "${host}" não está na allowlist configurada para este tema.`,
      };
    }
  }

  return {
    safe: true,
    hostname: host,
    normalizedUrl: normalizeUrl(rawUrl),
  };
}
