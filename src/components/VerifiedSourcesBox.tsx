import { ExternalLink, ShieldCheck } from 'lucide-react';
import type { SourceLink } from '../domain/types';

interface VerifiedSourcesBoxProps {
  sources: SourceLink[];
}

export function VerifiedSourcesBox({ sources }: VerifiedSourcesBoxProps) {
  return (
    <section className="sources-box" aria-labelledby="verified-sources-heading">
      <div className="sources-header">
        <h2 id="verified-sources-heading" className="sources-title">
          <ShieldCheck size={19} style={{ color: 'var(--verified-text)' }} />
          Fontes confiáveis verificadas
        </h2>
        <span className="hero-eyebrow" style={{ marginBottom: 0 }}>
          HTTPS + HTTP 200 validados
        </span>
      </div>

      <ul className="sources-list">
        {sources.map((source) => (
          <li key={source.url} className="source-item">
            <div>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="source-link"
              >
                {source.title}
                <ExternalLink size={14} />
              </a>
              <div className="source-meta">
                {source.publisher} • Verificado em {source.verifiedAt}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
