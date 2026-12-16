import type { Copy, Locale, PageKey } from '../lib/i18n.ts';
import { links } from '../lib/i18n.ts';

/** Shared strings for the three legal pages (Security, Licence, Privacy). */
export const legal: Copy<{ eyebrow: string; lastChanged: string; toc: string; short: string; others: string; fillTitle: string; names: Record<'security' | 'licence' | 'privacy', string> }> = {
  en: { eyebrow: 'Legal', lastChanged: 'Last changed', toc: 'On this page', short: 'In short', others: 'Other legal pages', fillTitle: 'To fill in before launch', names: { security: 'Security', licence: 'Licence', privacy: 'Privacy' } },
  nl: { eyebrow: 'Juridisch', lastChanged: 'Laatst gewijzigd', toc: 'Op deze pagina', short: 'In het kort', others: "Andere juridische pagina's", fillTitle: 'In te vullen voor de lancering', names: { security: 'Beveiliging', licence: 'Licentie', privacy: 'Privacy' } },
};

/** When each legal page last changed. */
const dec3: Copy<string> & { iso: string } = { iso: '2026-12-03', en: '3 December 2026', nl: '3 december 2026' };
const dec5: typeof dec3 = { iso: '2026-12-05', en: '5 December 2026', nl: '5 december 2026' };
export const changed = { security: dec5, licence: dec5, privacy: dec3 };

/** A visible placeholder, still to be filled in before launch. */
export const fill = (locale: Locale, text: string) => `<span class="lg-fill" title="${legal[locale].fillTitle}">${text}</span>`;
export const mail = (address: string) => `<a class="r-link" href="mailto:${address}">${address}</a>`;
export const ext = (url: string, text: string) => `<a class="r-link" href="${url}">${text}</a>`;
export { links };

export interface LegalSection { id: string; title: string; html: string }
export interface LegalDoc { title: string; lead: string; short: string; sections: LegalSection[]; others: Extract<PageKey, 'security' | 'licence' | 'privacy'>[] }
