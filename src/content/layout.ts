import type { Copy } from '../lib/i18n.ts';

// Header, footer and the page shell.
const en = {
  skip: 'Skip to content',
  home: 'SHADE, home',
  nav: { product: 'Product', compare: 'Compare', approach: 'Approach', developers: 'Developers', roadmap: 'Roadmap', help: 'Help' },
  mainNav: 'Main',
  // The Product menu groups the pages about the product; room for more compare pages later.
  productMenu: {
    overview: 'Overview',
    hints: { product: 'What it does', compare: 'Next to the alternatives', approach: 'What the name stands for' },
  },
  more: 'More',
  language: 'Language',
  languageCode: 'EN',
  light: 'Light mode',
  getStarted: 'Get started',
  menu: 'Menu',
  footer: {
    brand: 'Your website, bookings and customer records in one place, and yours to take with you.',
    shade: 'SHADE',
    homeLink: 'Home',
    build: 'Build',
    docs: 'Docs',
    github: 'GitHub',
    help: 'Help',
    reportFlaw: 'Report a flaw',
    issues: 'Issues',
    legal: 'Legal',
    licence: 'Licence',
    privacy: 'Privacy',
    security: 'Security',
    legalLine:
      "SHADE is open source under the Apache License 2.0, every official module included, and free to use for any purpose. RG Digital (KvK 97419575) made the name and logo. The licence allows it, but please don't rebrand SHADE and sell it as your own product.",
  },
};

export const layout: Copy<typeof en> = {
  en,
  nl: {
    skip: 'Naar de inhoud',
    home: 'SHADE, home',
    nav: { product: 'Product', compare: 'Vergelijken', approach: 'Aanpak', developers: 'Ontwikkelaars', roadmap: 'Roadmap', help: 'Hulp' },
    mainNav: 'Hoofdmenu',
    productMenu: {
      overview: 'Overzicht',
      hints: { product: 'Wat het doet', compare: 'Naast de alternatieven', approach: 'Waar de naam voor staat' },
    },
    more: 'Meer',
    language: 'Taal',
    languageCode: 'NL',
    light: 'Licht',
    getStarted: 'Aan de slag',
    menu: 'Menu',
    footer: {
      brand: 'Je website, afspraken en klantgegevens op één plek, en mee te nemen waar je wilt.',
      shade: 'SHADE',
      homeLink: 'Home',
      build: 'Bouwen',
      docs: 'Docs',
      github: 'GitHub',
      help: 'Hulp',
      reportFlaw: 'Een lek melden',
      issues: 'Issuetracker',
      legal: 'Juridisch',
      licence: 'Licentie',
      privacy: 'Privacy',
      security: 'Beveiliging',
      legalLine:
        'SHADE is open source onder de Apache License 2.0, elke officiële module inbegrepen, en gratis te gebruiken voor elk doel. De naam en het logo zijn van RG Digital (KvK 97419575). De licentie staat het toe, maar geef SHADE alsjeblieft geen andere naam om het als je eigen product te verkopen.',
    },
  },
};
