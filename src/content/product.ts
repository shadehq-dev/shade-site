import type { Copy } from '../lib/i18n.ts';

type Mod = { key: string; name: string; status: string; what: string; items: string[]; next?: string };

const en = {
  hero: {
    title: "What's <em>in it.</em>",
    lead: 'Three rings, from the middle out: your data, the modules that work with it, and what you build on top. All of it is free and open source.',
    jumpLabel: 'On this page',
    jump: ['01 Your data', '02 Modules', '03 What you build'],
    rings: { outer: 'what you build', mid: 'modules', core: 'your data' },
    chips: ['Shop', 'Bookings', 'Website', 'Your module'],
    tiles: ['Your site', 'Your app'],
  },
  data: {
    eyebrow: '01 · your data',
    title: 'Everything the business keeps, in one place.',
    lead: "The middle of every setup. It's the same whichever modules you switch on, so nothing is glued together.",
    groups: [
      { title: 'Who can do what', items: [
        ['Accounts for your team and customers', 'Your team works in the admin; customers sign in on your site to see their orders and bookings, alone or for their company.'],
        ['Roles that fit how you work', 'Use a ready-made role like editor, or make your own. Hide a single field, such as purchase prices, from a role.'],
        ['Safer sign-in', 'Passkeys or a code from a phone, and a second check before anyone changes who may do what.'],
      ] },
      { title: 'What the business keeps', items: [
        ['Anything you need to track', 'Products, projects, events, locations: set up what your business keeps, with drafts and earlier versions to go back to.'],
        ['The rules already built in', 'EU VAT and the One-Stop-Shop, invoice numbers without gaps, records kept seven years.'],
        ['Emails that arrive', 'Confirmations and reminders through your own mail provider, with bounces noticed and handled.'],
      ] },
      { title: 'Kept safe', items: [
        ['Answer a data request quickly', 'Find everything you hold on a person in one place, then export or erase it.'],
        ['A record nobody can change', 'The audit log shows who changed what and when. Not even an admin can edit it.'],
        ['Backups that are tested', 'Encrypted every night, and restored into a test copy every week to prove they work.'],
        ['Consent done properly', 'One banner that asks before anything is tracked, and keeps proof of each answer.'],
        ['No hidden connections', "Your setup only talks to outside services you switched on, and they're all listed."],
      ] },
    ],
  },
  mods: {
    eyebrow: '02 · modules',
    title: 'Switch on what you need.',
    lead: 'Each module works with the same customers, orders and records. The official modules come from the signed catalogue (catalogue.shadehq.dev), installed with the flavour you choose on the first run; switching one on later needs no new deploy, and all ten are free.',
    next: 'next',
    big: [
      { key: 'shop', name: 'Shop', status: 'built', what: 'Sell online, with the EU rules handled for you.', items: ["Pay with iDEAL, a card or Mollie's other methods", 'VAT for every EU country, business customers and exports', "Stock held while someone pays, released if they don't", 'A PDF invoice for every order, credit invoices for refunds', 'Shipping by flat rate or weight, with a tracking email'], next: 'Stripe, discount codes, gift cards' },
      { key: 'bookings', name: 'Bookings', status: 'built', what: 'Let people book a time on your site, and run the day from the admin.', items: ['A time is held only once the visitor confirms by email', 'No double bookings, no oversold stock', 'Reminders a day ahead, or as many hours as you choose', 'Opening hours and a schedule per location', 'Customers see and cancel their own appointments', 'The appointment arrives ready for any calendar app'], next: 'Deposits, group bookings, calendar sync' },
      { key: 'website', name: 'Website', status: 'built', what: 'Edit pages where you see them, or leave it off and use your own frontend.', items: ['Change text, layout and styles on the page itself', 'Every page checked for accessibility before it goes live', 'Pages built on publish, so they load fast anywhere', 'Preview drafts on the real site', 'Old addresses forward when a page moves'], next: 'Copying pages' },
    ] as Mod[],
    small: [
      { key: 'analytics', name: 'Analytics', status: 'built', what: 'Visits counted without cookies or stored IP addresses, so no consent banner is needed.', items: ['Pages read, referrers, campaigns and button clicks'] },
      { key: 'payments', name: 'Payments', status: 'built', what: 'Mollie today, with room for other providers. The shop pays through it.', items: ['Refunds and payment status in the admin'] },
      { key: 'forms', name: 'Forms', status: 'built', what: 'Contact and quote forms with an inbox and spam kept out.', items: ['A table of everything that came in'] },
      { key: 'editorial', name: 'Editorial', status: 'built', what: 'Scheduled publishing, reviews, releases and translation status.', items: ['Comments on drafts'] },
      { key: 'import', name: 'Import', status: 'built', what: 'Bring entries in from a spreadsheet, and take them out again.', items: ['A dry run shows problems first'] },
      { key: 'errors', name: 'Error forwarding', status: 'built', what: 'Tells your developer when something breaks, with personal details hidden.', items: ['Off until you switch it on'] },
      { key: 'nl', name: 'Dutch services', status: 'built', what: 'Address lookup from a postcode, and company details from the KvK.', items: ['Fills in forms for your customers'] },
      { key: 'own', name: 'Your own module', status: 'yours', what: 'Anything particular to your business, on the same public SDK the official modules use.', items: ['Written by your developer, or with an AI'] },
    ] as Mod[],
  },
  build: {
    eyebrow: '03 · what you build',
    title: 'Any frontend, or none.',
    lead: 'Whatever sits on top reads the same data through one API and follows the same rules.',
    cards: [
      { tag: 'website', title: 'Pages in the visual editor', text: 'Your team edits the site where they see it. No code needed for text, layout or styles.' },
      { tag: 'any frontend', title: 'Your own site', text: 'Astro, Next, Nuxt or SvelteKit, or anything that reads the API. A token decides what each reader may see.' },
      { tag: 'apps and tools', title: 'Your app or an internal tool', text: 'A stock view for the warehouse, a portal for customers: they read and write the same data, under the same rules.' },
    ],
    ai: {
      tag: 'built with AI',
      title: 'An assistant drafts. A person publishes.',
      text: 'An AI connects with its own account and role. It reads content and saves drafts; nothing it writes goes live until someone reviews it, and it never sees orders.',
      rules: [['Read content', 'allowed'], ['Save a draft', 'allowed'], ['Publish', 'needs a person']],
      never: ['Read orders', 'never'],
    },
  },
  fit: { title: 'See whether it fits.', compare: 'How it compares', ask: 'Ask the community' },
};

export const product: Copy<typeof en> = {
  en,
  nl: {
    hero: {
      title: 'Wat er <em>in zit.</em>',
      lead: 'Drie ringen, van binnen naar buiten: je gegevens, de modules die ermee werken, en wat je erbovenop bouwt. Alles gratis en open source.',
      jumpLabel: 'Op deze pagina',
      jump: ['01 Je gegevens', '02 Modules', '03 Wat je bouwt'],
      rings: { outer: 'wat je bouwt', mid: 'modules', core: 'je gegevens' },
      chips: ['Winkel', 'Afspraken', 'Website', 'Je eigen module'],
      tiles: ['Je site', 'Je app'],
    },
    data: {
      eyebrow: '01 · je gegevens',
      title: 'Alles wat het bedrijf bijhoudt, op één plek.',
      lead: 'Het midden van elke installatie. Het blijft hetzelfde, welke modules je ook aanzet, dus er is niets aan elkaar geplakt.',
      groups: [
        { title: 'Wie wat mag', items: [
          ['Accounts voor je team en klanten', 'Je team werkt in de admin; klanten loggen in op je site om hun bestellingen en afspraken te zien, voor zichzelf of namens hun bedrijf.'],
          ['Rollen die passen bij hoe je werkt', 'Gebruik een kant-en-klare rol zoals redacteur, of maak je eigen. Verberg één veld, zoals inkoopprijzen, voor een rol.'],
          ['Veiliger inloggen', 'Passkeys of een code op je telefoon, en een tweede controle voordat iemand wijzigt wie wat mag.'],
        ] },
        { title: 'Wat het bedrijf bijhoudt', items: [
          ['Alles wat je wilt bijhouden', 'Producten, projecten, evenementen, locaties: richt in wat je bedrijf bijhoudt, met concepten en eerdere versies om naar terug te gaan.'],
          ['De regels al ingebouwd', 'EU-btw en de One-Stop-Shop, factuurnummers zonder gaten, gegevens zeven jaar bewaard.'],
          ['E-mails die aankomen', 'Bevestigingen en herinneringen via je eigen mailprovider, en bounces worden opgemerkt en afgehandeld.'],
        ] },
        { title: 'Veilig bewaard', items: [
          ['Snel een inzageverzoek beantwoorden', 'Vind alles wat je over iemand bewaart op één plek, en exporteer of wis het.'],
          ['Een logboek dat niemand kan wijzigen', 'Het auditlog laat zien wie wat wanneer wijzigde. Zelfs een beheerder kan het niet aanpassen.'],
          ['Back-ups die getest zijn', 'Elke nacht versleuteld, en elke week teruggezet in een testkopie om te bewijzen dat ze werken.'],
          ['Toestemming zoals het hoort', 'Eén banner die vraagt voordat er iets wordt gevolgd, en van elk antwoord een bewijs bewaart.'],
          ['Geen verborgen verbindingen', 'Je installatie praat alleen met externe diensten die je hebt aangezet, en die staan allemaal in een lijst.'],
        ] },
      ],
    },
    mods: {
      eyebrow: '02 · modules',
      title: 'Zet aan wat je nodig hebt.',
      lead: 'Elke module werkt met dezelfde klanten, bestellingen en gegevens. De officiële modules komen uit de gesigneerde catalogus (catalogue.shadehq.dev), geïnstalleerd met de flavour die je bij de eerste run kiest; een module later aanzetten vraagt geen nieuwe installatie, en alle tien zijn gratis.',
      next: 'hierna',
      big: [
        { key: 'shop', name: 'Winkel', status: 'gebouwd', what: 'Online verkopen, met de EU-regels voor je geregeld.', items: ['Betalen met iDEAL, een kaart of de andere methoden van Mollie', 'Btw voor elk EU-land, zakelijke klanten en export', 'Voorraad gereserveerd terwijl iemand betaalt, en vrijgegeven als de betaling uitblijft', 'Een pdf-factuur bij elke bestelling, creditfacturen bij terugbetalingen', 'Verzending per vast tarief of gewicht, met een track-and-trace-mail'], next: 'Stripe, kortingscodes, cadeaubonnen' },
        { key: 'bookings', name: 'Afspraken', status: 'gebouwd', what: 'Laat mensen een tijd boeken op je site, en regel de dag vanuit de admin.', items: ['Een tijdslot wordt pas vastgezet als de bezoeker per e-mail bevestigt', 'Nooit een dubbele afspraak of een uitverkocht artikel', 'Herinneringen een dag vooraf, of zoveel uur als je kiest', 'Openingstijden en een rooster per locatie', 'Klanten zien en annuleren hun eigen afspraken', 'De afspraak is toe te voegen aan elke agenda-app'], next: 'Aanbetalingen, groepsafspraken, agendakoppeling' },
        { key: 'website', name: 'Website', status: 'gebouwd', what: "Bewerk pagina's waar je ze ziet, of laat dit uit en gebruik je eigen frontend.", items: ['Verander tekst, indeling en stijlen op de pagina zelf', 'Elke pagina gecontroleerd op toegankelijkheid voordat hij live gaat', "Pagina's gebouwd bij publiceren, dus overal snel", 'Concepten bekijken op de echte site', 'Oude adressen sturen door als een pagina verhuist'], next: "Pagina's kopiëren" },
      ],
      small: [
        { key: 'analytics', name: 'Statistieken', status: 'gebouwd', what: 'Bezoeken geteld zonder cookies of bewaarde IP-adressen, dus geen toestemmingsbanner nodig.', items: ["Gelezen pagina's, verwijzers, campagnes en klikken op knoppen"] },
        { key: 'payments', name: 'Betalingen', status: 'gebouwd', what: 'Vandaag Mollie, met ruimte voor andere providers. De winkel rekent ermee af.', items: ['Terugbetalingen en betaalstatus in de admin'] },
        { key: 'forms', name: 'Formulieren', status: 'gebouwd', what: 'Contact- en offerteformulieren met een inbox, en spam buiten de deur.', items: ['Een tabel van alles wat binnenkwam'] },
        { key: 'editorial', name: 'Redactie', status: 'gebouwd', what: 'Ingepland publiceren, beoordelingen, releases en vertaalstatus.', items: ['Opmerkingen bij concepten'] },
        { key: 'import', name: 'Import', status: 'gebouwd', what: 'Haal items binnen uit een spreadsheet, en exporteer ze er weer naartoe.', items: ['Een proefrun laat eerst de problemen zien'] },
        { key: 'errors', name: 'Foutmeldingen doorsturen', status: 'gebouwd', what: 'Laat je ontwikkelaar weten wanneer er iets stukgaat, met persoonsgegevens verborgen.', items: ['Uit tot je het aanzet'] },
        { key: 'nl', name: 'Nederlandse diensten', status: 'gebouwd', what: 'Adres opzoeken bij een postcode, en bedrijfsgegevens uit de KvK.', items: ['Vult formulieren alvast in voor je klanten'] },
        { key: 'own', name: 'Je eigen module', status: 'van jou', what: 'Alles wat bijzonder is aan je bedrijf, op dezelfde openbare SDK die de officiële modules gebruiken.', items: ['Geschreven door je ontwikkelaar, of met een AI'] },
      ],
    },
    build: {
      eyebrow: '03 · wat je bouwt',
      title: 'Elke frontend, of geen.',
      lead: 'Wat erbovenop zit leest dezelfde gegevens via één API en volgt dezelfde regels.',
      cards: [
        { tag: 'website', title: "Pagina's in de visuele editor", text: 'Je team bewerkt de site direct op de pagina. Geen code nodig voor tekst, opmaak of stijlen.' },
        { tag: 'elke frontend', title: 'Je eigen site', text: 'Astro, Next, Nuxt of SvelteKit, of alles wat de API kan lezen. Een token bepaalt wat elke lezer mag zien.' },
        { tag: 'apps en tools', title: 'Je app of een interne tool', text: 'Een voorraadoverzicht voor het magazijn, een portaal voor klanten: ze lezen en schrijven dezelfde gegevens, onder dezelfde regels.' },
      ],
      ai: {
        tag: 'gebouwd met AI',
        title: 'Een assistent schrijft. Een mens publiceert.',
        text: 'Een AI maakt verbinding met een eigen account en rol. Hij leest content en bewaart concepten; niets wat hij schrijft gaat live tot iemand het nakijkt, en bestellingen ziet hij nooit.',
        rules: [['Content lezen', 'mag'], ['Concept bewaren', 'mag'], ['Publiceren', 'door een mens']],
        never: ['Bestellingen lezen', 'nooit'],
      },
    },
    fit: { title: 'Kijk of het past.', compare: 'Vergelijk', ask: 'Stel je vraag' },
  },
};
