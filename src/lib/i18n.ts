// Locales, routes and shared links. English at /, Dutch under /nl/ (as in shade-site).
export type Locale = 'en' | 'nl';
export const locales: Locale[] = ['en', 'nl'];

/** Copy for both languages. The English shape is the type; the Dutch must match it. */
export type Copy<T> = { en: T; nl: T };

export type PageKey =
  | 'home' | 'product' | 'compare' | 'approach' | 'developers'
  | 'roadmap' | 'help' | 'security' | 'licence' | 'privacy';

const paths: Record<PageKey, string> = {
  home: '/',
  product: '/product',
  compare: '/compare',
  approach: '/approach',
  developers: '/developers',
  roadmap: '/roadmap',
  help: '/help',
  security: '/security',
  licence: '/licence',
  privacy: '/privacy',
};

/** Every page, in nav order; the sitemap lists these. */
export const pageKeys = Object.keys(paths) as PageKey[];

/** The path of a page in a locale, with an optional #hash. */
export function href(locale: Locale, page: PageKey, hash = ''): string {
  const p = paths[page];
  const base = locale === 'en' ? p : p === '/' ? '/nl/' : `/nl${p}`;
  return hash ? `${base}#${hash}` : base;
}

export const links = {
  docs: 'https://docs.shadehq.dev',
  github: 'https://github.com/shadehq-dev/shade',
  issues: 'https://github.com/shadehq-dev/shade/issues',
  discussions: 'https://github.com/shadehq-dev/shade/discussions',
  changelog: 'https://docs.shadehq.dev/project/changelog',
  security: 'mailto:security@shadehq.dev',
} as const;
