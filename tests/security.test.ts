import { describe, expect, it } from 'vitest';
import { normalizeUrl, validateSourceUrl } from '../src/domain/security';

describe('validateSourceUrl', () => {
  it('aceita links HTTPS válidos de domínios públicos', () => {
    const res = validateSourceUrl('https://www.postgresql.org/docs/current/indexes.html');
    expect(res.safe).toBe(true);
    expect(res.hostname).toBe('postgresql.org');
  });

  it('rejeita links HTTP sem criptografia', () => {
    const res = validateSourceUrl('http://example.com/artigo');
    expect(res.safe).toBe(false);
    expect(res.reason).toContain('HTTPS');
  });

  it('bloqueia encurtadores de URL por segurança', () => {
    const res = validateSourceUrl('https://bit.ly/3xyzabc');
    expect(res.safe).toBe(false);
    expect(res.reason).toContain('Encurtadores');
  });

  it('bloqueia localhost e endereços IP diretos', () => {
    expect(validateSourceUrl('https://localhost:3000/test').safe).toBe(false);
    expect(validateSourceUrl('https://192.168.0.1/admin').safe).toBe(false);
  });

  it('respeita a allowlist quando configurada no tema', () => {
    const allowlist = ['postgresql.org', 'mysql.com'];
    expect(validateSourceUrl('https://dev.mysql.com/doc/', allowlist).safe).toBe(true);
    expect(validateSourceUrl('https://outrosite.com/post', allowlist).safe).toBe(false);
  });

  it('remove parâmetros UTM na normalização para deduplicação', () => {
    const normalized = normalizeUrl('https://arxiv.org/abs/1706.03762?utm_source=twitter&utm_medium=social#top');
    expect(normalized).toBe('https://arxiv.org/abs/1706.03762');
  });
});
