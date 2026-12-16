import type { Copy } from '../lib/i18n.ts';

// The design has no 404; this follows the page heroes. One page serves both languages,
// because static hosts serve a single 404.html.
export const notFound: Copy<{ eyebrow: string; title: string; lead: string; home: string; help: string }> = {
  en: { eyebrow: 'Error 404', title: "This page <em>isn't here.</em>", lead: 'It may have moved, or the link has a typo. Start again from the home page, or ask where to find it.', home: 'Go to the home page', help: 'Ask the community' },
  nl: { eyebrow: 'Fout 404', title: 'Deze pagina <em>is er niet.</em>', lead: 'Misschien is ze verhuisd, of zit er een typfout in de link. Begin opnieuw op de homepage, of vraag waar je het vindt.', home: 'Naar de homepage', help: 'Stel je vraag' },
};
