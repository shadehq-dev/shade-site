import type { Copy } from '../lib/i18n.ts';

const en = {
  hero: {
    title: 'Why SHADE, and not <em>something else?</em>',
    lead: 'We try to be fair here, because owners can tell when a comparison is rigged. Pick an alternative to see where SHADE fits and where the other choice is better.',
  },
  vs: {
    heading: 'The comparisons',
    groupLabel: 'Compare SHADE with',
    or: 'or',
    withShade: 'With SHADE',
    list: [
      { key: 'wordpress', label: 'WordPress', title: 'WordPress with plugins', sub: 'The site that slowly grew a shop, bookings and a customer list.', shade: 'The shop, bookings and website come from one project, are built to work together and are all free. One set of roles, one audit log and one update for everything.', otherLabel: 'Choose WordPress when', other: 'you need something very specific, or the cheapest widely available hosting. WordPress has thousands of themes and plugins; SHADE has ten official modules, and needs a server of its own.' },
      { key: 'custom', label: 'A custom build', title: 'A custom build', sub: 'Made to measure by one developer or agency.', shade: 'The same fit through modules and your own frontend, on an open, documented base that any competent developer can pick up when the first one moves on.', otherLabel: 'Build custom when', other: 'your needs are truly unusual. SHADE is less free-form than starting from scratch.' },
      { key: 'saas', label: 'SaaS tools', title: 'SaaS tools', sub: 'A hosted shop, a booking tool and a form tool, each on its own subscription.', shade: 'One place with your customers in one list instead of three, and no monthly fee per tool. You can take your setup with you when you leave.', otherLabel: 'Keep SaaS when', other: "you want nobody to set up or run anything. With SaaS that's in the subscription; with SHADE, you, a developer or a host does it." },
      { key: 'backends', label: 'Developer back ends', title: 'Developer back ends', sub: 'Payload, Directus, EmDash and similar tools developers build content systems with.', shade: 'Accounts, roles, privacy rules, bookings and a shop come done, each business gets its own setup, and free use never depends on the size of your organisation.', otherLabel: 'Choose one of those when', other: 'your site is mainly there to be read, or your developer wants to shape every part themselves.' },
    ],
    written: 'Written on 25 November 2026. Products change; tell us on GitHub if something here is out of date.',
  },
  speed: {
    title: 'On speed.',
    lead: "Your shop's pages are built ahead of time and can be served from a CDN, so browsing stays fast even when it's busy. Checkout runs on your own setup, which is plenty for most shops.",
    note: "We'll publish numbers against other shops only once we've measured them on a real setup.",
    label: 'Your shop under load',
    top: ['your shop', 'under load'],
    rows: [
      { cls: '', name: 'Product pages', how: 'Served from a CDN' },
      { cls: '', name: 'Search and browsing', how: 'Served from a CDN' },
      { cls: 'is-held', name: 'Cart and checkout', how: 'Your own setup' },
      { cls: 'is-off', name: 'Sell-outs in minutes', how: 'Pick a hosted shop' },
    ],
  },
  unsure: {
    title: 'Not sure <em>which fits?</em>',
    lead: "Describe what your business or organisation does and what it runs on today. People who have set SHADE up will tell you honestly whether it fits, and what to use if it doesn't.",
    ask: 'Ask the community',
    see: "See what's in it",
  },
};

export const compare: Copy<typeof en> = {
  en,
  nl: {
    hero: {
      title: 'Waarom SHADE, en niet <em>iets anders?</em>',
      lead: 'We proberen hier eerlijk te zijn, want eigenaren zien het meteen als een vergelijking scheef is. Kies een alternatief om te zien waar SHADE past en waar de andere keuze beter is.',
    },
    vs: {
      heading: 'De vergelijkingen',
      groupLabel: 'Vergelijk SHADE met',
      or: 'of',
      withShade: 'Met SHADE',
      list: [
        { key: 'wordpress', label: 'WordPress', title: 'WordPress met plugins', sub: 'De site waar langzaam een winkel, afspraken en een klantenlijst bij kwamen.', shade: 'De winkel, afspraken en website komen uit één project, zijn gebouwd om samen te werken en zijn allemaal gratis. Eén set rollen, één auditlog en één update voor alles.', otherLabel: 'Kies WordPress als', other: "je iets heel specifieks nodig hebt, of de goedkoopste hosting die overal te krijgen is. WordPress heeft duizenden thema's en plugins; SHADE heeft tien officiële modules en een eigen server nodig." },
        { key: 'custom', label: 'Maatwerk', title: 'Maatwerk', sub: 'Op maat gemaakt door één ontwikkelaar of bureau.', shade: 'Net zo op maat, via modules en je eigen frontend, op een open, gedocumenteerde basis die elke goede ontwikkelaar kan oppakken als de eerste vertrekt.', otherLabel: 'Kies maatwerk als', other: 'je behoeften echt ongewoon zijn. SHADE geeft minder vrijheid dan helemaal opnieuw beginnen.' },
        { key: 'saas', label: 'SaaS-tools', title: 'SaaS-tools', sub: 'Een gehoste winkel, een boekingstool en een formulierentool, elk met een eigen abonnement.', shade: 'Eén plek met je klanten in één lijst in plaats van drie, en geen maandbedrag per tool. Je neemt je installatie mee als je weggaat.', otherLabel: 'Houd SaaS als', other: 'je wilt dat niemand iets hoeft op te zetten of te draaien. Bij SaaS zit dat in het abonnement; bij SHADE doe je dat zelf, of doet een ontwikkelaar of host het.' },
        { key: 'backends', label: 'Back-ends voor ontwikkelaars', title: 'Back-ends voor ontwikkelaars', sub: 'Payload, Directus, EmDash en vergelijkbare tools waarmee ontwikkelaars contentsystemen bouwen.', shade: 'Accounts, rollen, privacyregels, afspraken en een winkel zitten erin, elk bedrijf krijgt een eigen installatie, en gratis gebruik hangt nooit af van de grootte van je organisatie.', otherLabel: 'Kies een van deze als', other: 'je site vooral bedoeld is om gelezen te worden, of je ontwikkelaar elk onderdeel zelf wil vormgeven.' },
      ],
      written: 'Geschreven op 25 november 2026. Producten veranderen; laat het ons op GitHub weten als iets hier niet meer klopt.',
    },
    speed: {
      title: 'Over snelheid.',
      lead: "De pagina's van je winkel worden vooraf gebouwd en kunnen vanaf een CDN geserveerd worden, dus bladeren blijft snel, ook als het druk is. Afrekenen draait op je eigen installatie, en dat is voor de meeste winkels ruim genoeg.",
      note: 'We publiceren pas cijfers naast andere winkels als we ze op een echte installatie hebben gemeten.',
      label: 'Je winkel onder druk',
      top: ['je winkel', 'onder druk'],
      rows: [
        { cls: '', name: "Productpagina's", how: 'Vanaf een CDN' },
        { cls: '', name: 'Zoeken en bladeren', how: 'Vanaf een CDN' },
        { cls: 'is-held', name: 'Winkelwagen en afrekenen', how: 'Je eigen installatie' },
        { cls: 'is-off', name: 'In minuten uitverkocht', how: 'Kies een gehoste winkel' },
      ],
    },
    unsure: {
      title: 'Weet je niet <em>wat past?</em>',
      lead: 'Beschrijf wat je bedrijf of organisatie doet en waar het nu op draait. Mensen die SHADE hebben ingericht vertellen je eerlijk of het past, en wat je anders kunt gebruiken.',
      ask: 'Stel je vraag',
      see: 'Bekijk wat erin zit',
    },
  },
};
