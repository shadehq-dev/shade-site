import type { Copy, Locale } from '../lib/i18n.ts';

// Items checked against the repositories and decision records on 17 December 2026 (after the restructure batches landed).
export type Area = 'base' | 'shop' | 'bookings' | 'website' | 'modules' | 'release';
export type Status = 'built' | 'building' | 'planned' | 'idea';
export type Release = '0.1.0' | 'later' | 'needed';

interface Item { area: Area; status: Status; release: Release; en: [string, string]; nl: [string, string] }

export const items: Item[] = [
  { area: 'base', status: 'built', release: '0.1.0', en: ['Accounts, roles and passkeys', 'Team and customer accounts, roles down to a single field, and sign-in with a passkey.'], nl: ['Accounts, rollen en passkeys', 'Accounts voor team en klanten, rollen tot op één veld, en inloggen met een passkey.'] },
  { area: 'base', status: 'built', release: '0.1.0', en: ['AI assistants over MCP', 'An assistant reads and drafts with a role of its own; a person publishes.'], nl: ['AI-assistenten via MCP', 'Een assistent leest en schrijft concepten met een eigen rol; een mens publiceert.'] },
  { area: 'base', status: 'built', release: '0.1.0', en: ['Privacy tools', 'Data requests, an audit log nobody can edit, and consent with a receipt.'], nl: ['Privacytools', 'Inzageverzoeken, een auditlog dat niemand kan aanpassen, en toestemming met een bewijs.'] },
  { area: 'shop', status: 'built', release: '0.1.0', en: ['Shop with EU VAT', 'Cart, checkout, stock, invoices and refunds, with VAT for every EU country.'], nl: ['Winkel met EU-btw', 'Winkelwagen, afrekenen, voorraad, facturen en terugbetalingen, met btw voor elk EU-land.'] },
  { area: 'shop', status: 'built', release: '0.1.0', en: ['Payments through Mollie', "iDEAL, cards and Mollie's other methods."], nl: ['Betalen via Mollie', 'iDEAL, kaarten en de andere methoden van Mollie.'] },
  { area: 'bookings', status: 'built', release: '0.1.0', en: ['Bookings with reminders', 'Free times per location, confirmed by email, with a reminder before and a waitlist.'], nl: ['Afspraken met herinneringen', 'Vrije tijden per locatie, bevestigd per e-mail, met vooraf een herinnering en een wachtlijst.'] },
  { area: 'website', status: 'built', release: '0.1.0', en: ['Visual website editor', 'Edit pages where you see them, checked for accessibility before they go live.'], nl: ['Visuele website-editor', "Bewerk pagina's waar je ze ziet, gecontroleerd op toegankelijkheid voordat ze live gaan."] },
  { area: 'modules', status: 'built', release: '0.1.0', en: ['Analytics without cookies', 'Visits, goals and campaigns without a consent banner.'], nl: ['Statistieken zonder cookies', 'Bezoeken, doelen en campagnes zonder toestemmingsbanner.'] },
  { area: 'modules', status: 'built', release: '0.1.0', en: ['Error forwarding', 'Errors to a GlitchTip or Sentry you choose, with personal details hidden.'], nl: ['Foutmeldingen doorsturen', 'Fouten naar een GlitchTip of Sentry die jij kiest, met persoonlijke gegevens verborgen.'] },
  { area: 'modules', status: 'built', release: '0.1.0', en: ['Forms and editorial', 'Intake forms with an inbox, and scheduled publishing with reviews.'], nl: ['Formulieren en redactie', 'Intakeformulieren met een inbox, en ingepland publiceren met beoordelingen.'] },
  { area: 'modules', status: 'built', release: '0.1.0', en: ['Import and Dutch services', 'Entries from a spreadsheet, addresses from a postcode, and company details from the KvK.'], nl: ['Import en Nederlandse diensten', 'Items uit een spreadsheet, adressen bij een postcode, en bedrijfsgegevens uit de KvK.'] },
  { area: 'base', status: 'built', release: '0.1.0', en: ['Organisations', 'Customer accounts grouped under a company, with roles per organisation and orders that wait for approval.'], nl: ['Organisaties', 'Klantaccounts gegroepeerd onder een bedrijf, met rollen per organisatie en bestellingen die op goedkeuring wachten.'] },
  { area: 'base', status: 'built', release: '0.1.0', en: ['Export your setup', 'Everything in your setup in one export, so your data is never stuck.'], nl: ['Je installatie exporteren', 'Alles uit je installatie in één export, zodat je gegevens nooit vastzitten.'] },
  { area: 'shop', status: 'built', release: '0.1.0', en: ['Discounts and promotions', 'Discount codes, automatic promotions and the lowest price of the past 30 days shown.'], nl: ['Kortingen en acties', 'Kortingscodes, automatische acties en de laagste prijs van de afgelopen 30 dagen getoond.'] },
  { area: 'release', status: 'building', release: '0.1.0', en: ['A first real setup', 'SHADE set up end to end on a real server and kept running. A temporary staging server served for testing and has been removed; this is not done yet.'], nl: ['Een eerste echte installatie', 'SHADE van begin tot eind ingericht op een echte server die blijft draaien. Een tijdelijke testserver is gebruikt om te testen en is weer verwijderd; dit is nog niet klaar.'] },
  { area: 'base', status: 'built', release: '0.1.0', en: ['Programs beside SHADE', 'Separate services a module needs, run next to your setup. Ported into shade/modules/ with every other module; their first release is next.'], nl: ['Programma’s naast SHADE', 'Losse diensten die een module nodig heeft, naast je installatie gedraaid. Net als elke andere module naar shade/modules/ verplaatst; hun eerste release volgt.'] },
  { area: 'release', status: 'built', release: '0.1.0', en: ['Code in the open', 'SHADE’s repositories public under the Apache License 2.0, scanned for secrets first, with checks on every change.'], nl: ['Code in het openbaar', 'De repositories van SHADE openbaar onder de Apache License 2.0, eerst gescand op geheimen, met controles bij elke wijziging.'] },
  { area: 'release', status: 'building', release: '0.1.0', en: ['Packages on npm', 'Pre-releases are on npm under the next tag. Still to come: 0.1.0, with packages and images built on GitHub with provenance.'], nl: ['Pakketten op npm', 'Pre-releases staan op npm onder de tag next. Nog te doen: 0.1.0, met pakketten en images gebouwd op GitHub met herkomstbewijs.'] },
  { area: 'website', status: 'building', release: '0.1.0', en: ['Sites on Cloudflare and Netlify', 'Your site built and served by either host, with the personal parts still coming from your setup. Built; not yet tried on a real deploy.'], nl: ['Sites op Cloudflare en Netlify', 'Je site gebouwd en geserveerd door een van beide hosts, met de persoonlijke delen nog steeds uit je installatie. Gebouwd; nog niet echt uitgerold.'] },
  { area: 'release', status: 'planned', release: '0.1.0', en: ['Penetration test', 'An outside tester checks SHADE before 0.1.0, on top of the scans that already run.'], nl: ['Penetratietest', 'Een externe tester controleert SHADE vóór 0.1.0, bovenop de scans die al draaien.'] },
  { area: 'base', status: 'building', release: '0.1.0', en: ['Install on NixOS', 'A native install without Docker. The flake is built and its checks pass when run by hand; not yet in CI. Experimental in 0.1.'], nl: ['Installeren op NixOS', 'Een native installatie zonder Docker. De flake is gebouwd en de controles slagen handmatig gedraaid; nog niet in CI. Experimenteel in 0.1.'] },
  { area: 'release', status: 'building', release: '0.1.0', en: ['Documentation', 'Guides for owners and developers, and the API described in OpenAPI.'], nl: ['Documentatie', 'Handleidingen voor eigenaren en ontwikkelaars, en de API beschreven in OpenAPI.'] },
    { area: 'website', status: 'planned', release: 'later', en: ['Import from WordPress', 'Pages, posts, custom fields and WooCommerce products brought over from a WordPress site.'], nl: ['Importeren uit WordPress', "Pagina's, berichten, eigen velden en WooCommerce-producten overgezet van een WordPress-site."] },
  { area: 'shop', status: 'planned', release: 'later', en: ['Gift cards', 'Gift cards to sell, redeem and check the balance of.'], nl: ['Cadeaubonnen', 'Cadeaubonnen verkopen, inwisselen en het saldo bekijken.'] },
  { area: 'shop', status: 'planned', release: 'later', en: ['Shipping', 'Sendcloud, then MyParcel: labels, rates, track and trace, and returns.'], nl: ['Verzenden', 'Sendcloud, daarna MyParcel: labels, tarieven, track-and-trace en retouren.'] },
  { area: 'shop', status: 'planned', release: 'later', en: ['Bookkeeping connector', 'Invoices, payments and customers sent to Moneybird, then Exact Online.'], nl: ['Koppeling met de boekhouding', 'Facturen, betalingen en klanten naar Moneybird, daarna Exact Online.'] },
  { area: 'shop', status: 'planned', release: 'later', en: ['E-invoices', 'Invoices in UBL for Peppol, sent through your bookkeeping software.'], nl: ['E-facturen', 'Facturen in UBL voor Peppol, verstuurd via je boekhoudsoftware.'] },
  { area: 'shop', status: 'planned', release: 'later', en: ['Stripe', 'A second payment provider beside Mollie, with subscriptions.'], nl: ['Stripe', 'Een tweede betaalprovider naast Mollie, met abonnementen.'] },
  { area: 'bookings', status: 'planned', release: 'later', en: ['Deposits and group bookings', 'Deposits and no-show fees, groups, rooms and equipment.'], nl: ['Aanbetalingen en groepsboekingen', 'Aanbetalingen en no-showkosten, groepen, ruimtes en apparatuur.'] },
  { area: 'bookings', status: 'planned', release: 'later', en: ['Calendar sync', 'Two-way sync with Google and Microsoft 365 for your staff.'], nl: ['Agenda-synchronisatie', 'Synchronisatie in twee richtingen met Google en Microsoft 365 voor je medewerkers.'] },
  { area: 'modules', status: 'planned', release: 'later', en: ['WhatsApp and SMS', 'Reminders and order updates on the channel your customers read, beside email.'], nl: ['WhatsApp en sms', 'Herinneringen en bestelupdates via het kanaal dat je klanten lezen, naast e-mail.'] },
  { area: 'modules', status: 'planned', release: 'later', en: ['Newsletter', 'Double opt-in, segments and abandoned-cart emails, synced with Brevo or Mailchimp if you use them.'], nl: ['Nieuwsbrief', 'Dubbele opt-in, segmenten en e-mails bij een verlaten winkelwagen, gesynchroniseerd met Brevo of Mailchimp als je die gebruikt.'] },
  { area: 'modules', status: 'planned', release: 'later', en: ['More from analytics', 'Funnels, events from the modules and revenue per campaign, still without cookies.'], nl: ['Meer uit statistieken', 'Trechters, gebeurtenissen uit de modules en omzet per campagne, nog steeds zonder cookies.'] },
  { area: 'modules', status: 'planned', release: 'later', en: ['n8n, Zapier and Make', 'Triggers and actions for the tools SHADE has no module for.'], nl: ['n8n, Zapier en Make', 'Triggers en acties voor de tools waar SHADE geen module voor heeft.'] },
  { area: 'release', status: 'planned', release: 'later', en: ['A public demo', 'A setup anyone can try in the browser, without installing anything.'], nl: ['Een openbare demo', 'Een installatie die iedereen in de browser kan proberen, zonder iets te installeren.'] },
  { area: 'base', status: 'idea', release: 'needed', en: ['Moving to a new setup', 'An export loaded into an empty setup, for when changing server or host needs more than a restore.'], nl: ['Verhuizen naar een nieuwe installatie', 'Een export geladen in een lege installatie, voor als wisselen van server of host meer vraagt dan een herstel.'] },
  { area: 'base', status: 'idea', release: 'needed', en: ['Several setups, one business', 'Linked setups that share customer accounts across brands, once a business outgrows one.'], nl: ['Meerdere installaties, één bedrijf', 'Gekoppelde installaties die klantaccounts delen over merken heen, zodra een bedrijf er één ontgroeit.'] },
  { area: 'modules', status: 'idea', release: 'needed', en: ['Session replay and experiments', "Only with consent, through PostHog's EU region or GrowthBook, if owners ask for it."], nl: ['Sessie-opnames en experimenten', 'Alleen met toestemming, via de EU-regio van PostHog of GrowthBook, als eigenaren erom vragen.'] },
];

export const statuses: Status[] = ['built', 'building', 'planned', 'idea'];

/** Progress to 0.1.0, counted from the items. */
export function progress() {
  const target = items.filter((i) => i.release === '0.1.0');
  const done = target.filter((i) => i.status === 'built').length;
  return { done, total: target.length, percent: Math.round((done / target.length) * 100) };
}

const en = {
  hero: {
    title: "What's built, <em>and what's next.</em>",
    lead: "Everything that's built or planned, in one list. Give an item a thumbs-up on GitHub: that's how we decide what comes after 0.1.0.",
  },
  progress: {
    title: 'On the way to 0.1.0.',
    lead: "The first stable version. The code is public and pre-releases are out on the next tag. What's built works today; what's left includes a real setup and an outside penetration test. The restructure batches have landed, and there's still no date for 0.1.0 yet.",
    label: 'Progress to 0.1.0',
    of: 'of',
    done: 'done',
    note: 'Counted from the list below. It changes as items move.',
  },
  board: {
    title: 'The list.',
    groupLabel: 'Show part',
    all: 'Everything',
    areas: { base: 'The base', shop: 'Shop', bookings: 'Bookings', website: 'Website', modules: 'Modules', release: 'Release' } as Record<Area, string>,
    lanes: { built: 'Built', building: 'Started', planned: 'Planned', idea: 'When needed' } as Record<Status, string>,
    releases: { '0.1.0': '0.1.0', later: 'After 0.1.0', needed: 'When needed' } as Record<Release, string>,
    empty: 'Nothing here for this part.',
    vote: 'Vote on GitHub',
  },
  changes: {
    title: 'Changes per release.',
    lead: 'Three pre-releases are out, 0.1.0-next.0 to next.2. 0.1.0 itself isn’t released yet. The changelog in the docs lists what changed in each, in plain words.',
    follow: 'Read the changelog',
  },
};

export const roadmap: Copy<typeof en> = {
  en,
  nl: {
    hero: {
      title: 'Wat er gebouwd is, <em>en wat er komt.</em>',
      lead: 'Alles wat gebouwd of gepland is, in één lijst. Geef een punt een duim omhoog op GitHub: zo bepalen we wat er na 0.1.0 komt.',
    },
    progress: {
      title: 'Op weg naar 0.1.0.',
      lead: 'De eerste stabiele versie. De code is openbaar en er zijn pre-releases op de tag next. Wat gebouwd is werkt vandaag; wat nog rest is onder meer een echte installatie en een externe pentest. De herstructureringsbatches zijn geland, en er is nog steeds geen datum voor 0.1.0.',
      label: 'Voortgang naar 0.1.0',
      of: 'van',
      done: 'klaar',
      note: 'Geteld uit de lijst hieronder. Het verandert als items verschuiven.',
    },
    board: {
      title: 'De lijst.',
      groupLabel: 'Toon onderdeel',
      all: 'Alles',
      areas: { base: 'De basis', shop: 'Winkel', bookings: 'Afspraken', website: 'Website', modules: 'Modules', release: 'Release' },
      lanes: { built: 'Gebouwd', building: 'Begonnen', planned: 'Gepland', idea: 'Wanneer nodig' },
      releases: { '0.1.0': '0.1.0', later: 'Na 0.1.0', needed: 'Wanneer nodig' },
      empty: 'Niets hier voor dit onderdeel.',
      vote: 'Stem op GitHub',
    },
    changes: {
      title: 'Wijzigingen per release.',
      lead: 'Er zijn drie pre-releases, 0.1.0-next.0 tot en met next.2. 0.1.0 zelf is nog niet uit. In de changelog in de docs staat per versie in gewone woorden wat er veranderd is.',
      follow: 'Lees de changelog (Engels)',
    },
  },
};

export const itemText = (i: Item, locale: Locale) => i[locale];
