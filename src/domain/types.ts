export type ImagePolicy = 'auto' | 'always' | 'never';

export interface Topic {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  accentColor: string;
  active: boolean;
  generateImages: ImagePolicy;
  maxPostsPerRun: number;
  /**
   * Lista opcional de domínios confiáveis permitidos para este tema.
   * Quando vazia, o validador usa a política padrão (HTTPS + anti-clickbait + verificação HTTP 200).
   */
  allowedDomains: string[];
  keywords: string[];
}

export interface SourceLink {
  title: string;
  publisher: string;
  url: string;
  verifiedAt: string; // ISO date string YYYY-MM-DD
}

export interface PostSection {
  heading: string;
  paragraphs: string[];
  bulletPoints?: string[];
}

export interface Post {
  slug: string;
  topicSlug: string;
  title: string;
  subtitle: string;
  summary: string;
  publishedAt: string; // ISO date string YYYY-MM-DD
  readingTimeMinutes: number;
  tags: string[];
  featured?: boolean;
  coverImage?: {
    src: string;
    alt: string;
    caption?: string;
  };
  keyTakeaways: string[];
  sections: PostSection[];
  sources: SourceLink[];
}

export interface ValidationIssue {
  level: 'error' | 'warning';
  scope: string;
  message: string;
}

export interface ValidationReport {
  valid: boolean;
  issues: ValidationIssue[];
}
