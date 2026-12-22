import type { Copy, Locale } from '../lib/i18n.ts';
import { ext, links, type LegalDoc } from './legal.ts';

const contributing = `${links.github}/blob/main/CONTRIBUTING.md`;
const doc = (l: Locale): LegalDoc => (l === 'en' ? {
  title: 'Open source, <em>and yours.</em>',
  lead: 'SHADE is free to use for any purpose, commercially too. No licence fee, no licence key and no permission needed, and that includes hosting it for others.',
  short: 'Everything is under the Apache License 2.0: SHADE, every official module, the docs and this site. The one request concerns the name.',
  sections: [
    { id: 'code', title: 'The code', html: `<p>SHADE's code is licensed under the Apache License 2.0: the core, the API, the admin, the module SDK, the framework packages, every official module, the docs and this website. You may use it, change it and share it, also commercially, under the licence's terms. Each repository holds the full text and a <code>NOTICE</code> file.</p><p class="lg-note">The repositories are public on ${ext(links.github, 'GitHub')}.</p>` },
    { id: 'name', title: 'The name and logo', html: `<p>RG Digital made the name SHADE and its logo. They are not registered as a trademark. The licence lets you host, run and change SHADE, but please don't rebrand it and sell it as your own product.</p>` },
    { id: 'contributing', title: 'Contributing', html: `<p>Contributions come as issues, not pull requests. Open an issue for a bug or an idea; the team does the work itself. If your issue leads to a fix or a feature, you are credited in the commit that resolves it (<code>Reported by @&lt;username&gt;</code>) and in the release notes. ${ext(contributing, 'How to contribute')}</p>` },
    { id: 'third', title: 'Third-party software', html: `<p>SHADE uses open source packages under their own licences. Each repository lists them in its <code>NOTICE</code> file and its lockfile.</p>` },
  ],
  others: ['privacy', 'security'],
} : {
  title: 'Open source, <em>en van jou.</em>',
  lead: 'SHADE is gratis te gebruiken voor elk doel, ook commercieel. Je betaalt geen licentiekosten en hebt geen licentiesleutel of toestemming nodig, ook niet om het voor anderen te hosten.',
  short: 'Alles valt onder de Apache License 2.0: SHADE, elke officiële module, de docs en deze site. Het enige verzoek gaat over de naam.',
  sections: [
    { id: 'code', title: 'De code', html: `<p>De code van SHADE valt onder de Apache License 2.0: de kern, de API, de beheeromgeving, de module-SDK, de frameworkpakketten, elke officiële module, de docs en deze website. Je mag hem gebruiken, aanpassen en delen, ook commercieel, onder de voorwaarden van de licentie. Elke repository bevat de volledige tekst en een <code>NOTICE</code>-bestand.</p><p class="lg-note">De repositories staan openbaar op ${ext(links.github, 'GitHub')}.</p>` },
    { id: 'name', title: 'De naam en het logo', html: `<p>De naam SHADE en het logo zijn gemaakt door RG Digital. Ze zijn niet geregistreerd als merk. De licentie laat je SHADE hosten, draaien en aanpassen, maar verkoop het alsjeblieft niet onder een andere naam als je eigen product.</p>` },
    { id: 'contributing', title: 'Bijdragen', html: `<p>Bijdragen komen als issues, niet als pull requests. Open een issue voor een bug of een idee; het team doet het werk zelf. Leidt jouw issue tot een fix of een feature, dan word je genoemd in de commit die het oplost (<code>Reported by @&lt;username&gt;</code>) en in de release notes. ${ext(contributing, 'Zo draag je bij')}</p>` },
    { id: 'third', title: 'Software van derden', html: `<p>SHADE gebruikt open-sourcepakketten onder hun eigen licenties. Elke repository noemt ze in het <code>NOTICE</code>-bestand en de lockfile.</p>` },
  ],
  others: ['privacy', 'security'],
});

export const licence: Copy<LegalDoc> = { en: doc('en'), nl: doc('nl') };
