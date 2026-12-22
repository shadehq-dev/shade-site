import type { Copy } from '../lib/i18n.ts';

const moduleFile = `<b>import</b> { defineModule } <b>from</b> '@shadestack/module-sdk/server'
<b>import</b> { routes } <b>from</b> './server/routes'

<b>export default</b> defineModule({
  name: 'quotes',
  version: '0.1.0',
  shade: '^0.1.0',
  description: 'Quotes for the sales team.',
  <i>// What it may do, shown before it is switched on.</i>
  capabilities: { http: {} },
  server: { routes }
})`;

const curl = `curl https://admin.example.org/api/v1/content/site \\
  -H "Authorization: Bearer $SHADE_API_TOKEN"`;

const en = {
  hero: {
    eyebrow: 'For developers, agencies and hosts',
    title: "Write only <em>what's yours.</em>",
    lead: "SHADE is one open-source base for a business: its customers, bookings, orders and content in one place, with sign-in, permissions and privacy built in. Build its website, app or tools on top, and write only what's particular to that business.",
    docs: 'Read the docs',
    github: 'GitHub',
    note: 'Node 26, pnpm and Docker locally. Self-host in production with `shade install` on one small server: Caddy in front for HTTPS, with Postgres and Valkey beside it.',
  },
  pitch: {
    title: 'Yes, your client can take their setup elsewhere.',
    paras: [
      'That\'s exactly why they\'ll trust you with it. Clients who\'ve been burned by a lock-in are wary of the next developer, and being able to say "you can leave whenever you want" makes the first conversation much easier.',
      "Sign-in, roles, backups and updates come from one base every module shares, so you aren't getting fifteen separate plugins to understand each other. The base is modern and typed, you build the frontend in the framework you already like, and anything custom becomes a module you can reuse for the next client. If you want recurring work, host and maintain SHADE yourself. Nobody needs a partnership or permission for that.",
    ],
  },
  ai: {
    title: 'Building with an AI?',
    paras: [
      'Code an AI writes usually works, but it rarely knows which rules a business system has to follow: who may see what, what gets logged, how a person\'s data is erased, how invoices are numbered. On SHADE those rules are already in place. The AI writes your module, and the rules come with the setup.',
      'We build SHADE the same way, and say so. Much of its code is written with AI, a person reviews every change, and AI never touches customer data, backups or secrets.',
    ],
  },
  module: {
    title: 'A module is one file to start.',
    lead: 'Name it, say what it may do, point at your routes. The owner sees its capabilities before switching it on. Official modules use the same public SDK and live in shade/modules/ in the shade repository.',
    note: 'A trusted module runs inside the setup; any other runs in a sandbox. Official modules reach an instance through the signed catalogue (catalogue.shadehq.dev), installed with the flavour chosen on the first run: website, shop, bookings or bare.',
    install: 'Get the SDK pre-release:',
    top: ['module.ts', 'one file to start'],
    label: 'A module file',
    code: moduleFile,
  },
  front: {
    title: 'Any framework, or none.',
    lead: 'Packages for Astro, Next, Nuxt and SvelteKit, and a versioned API with an OpenAPI document for everything else. A token decides what each reader may see.',
    packages: ['@shadestack/astro', '@shadestack/next', '@shadestack/nuxt', '@shadestack/sveltekit', '@shadestack/client'],
    top: ['terminal', 'any frontend'],
    label: 'Fetch published content with curl',
    code: curl,
  },
  parts: {
    title: 'Boring where it should be.',
    leadBefore: 'Why each piece is there, and what it cost us, is in ',
    leadLink: 'Why this stack',
    leadAfter: '.',
    cards: [
      { title: 'TypeScript, end to end', text: 'Tables, routes, admin screens, schedules and background work, on one permission model and one event bus.' },
      { title: 'One image, anywhere Docker runs', text: 'Postgres for everything that must last, Valkey for work in flight. Nothing in the core names an orchestrator.' },
      { title: 'Not everything is TypeScript', text: 'A price model in Python or a converter in Go runs beside the setup as a program, in its own container, approved by an admin.' },
      { title: 'Shade Desk', text: 'A local app in Rust that runs every client site side by side on your own machine, each with its own address, database and logs.' },
      { title: 'Decisions, written down', text: "Why it's built this way lives next to the code, so the next developer doesn't have to guess." },
      { title: 'Open to issues', text: 'Apache-2.0. Open an issue for a bug or an idea; the team does the work, and you are credited in the commit and the release notes. Much of the code is written with AI, and a person reviews every change.' },
    ],
  },
  young: {
    eyebrow: 'The honest part',
    title: "You'd be <em>early.</em>",
    lead: "SHADE is young. Version 0.1.0 isn't out yet, only pre-releases on the next tag; the set of modules is small, and there's no production track record yet. The restructure batches have landed, so the work is running again. Tell your clients that too; it's part of the deal.",
    docs: 'Read the docs',
    community: 'Join the community',
  },
};

export const developers: Copy<typeof en> = {
  en,
  nl: {
    hero: {
      eyebrow: 'Voor ontwikkelaars, bureaus en hosts',
      title: 'Schrijf alleen <em>wat van jou is.</em>',
      lead: 'SHADE is één open-source basis voor een bedrijf: klanten, afspraken, bestellingen en content op één plek, met inloggen, rechten en privacy ingebouwd. Bouw de website, app of tools erbovenop, en schrijf alleen wat bijzonder is aan dat bedrijf.',
      docs: 'Lees de docs',
      github: 'GitHub',
      note: 'Node 26, pnpm en Docker lokaal. Zelf hosten in productie met `shade install` op één kleine server: Caddy ervoor voor HTTPS, met Postgres en Valkey ernaast.',
    },
    pitch: {
      title: 'Ja, je klant kan zijn installatie gewoon meenemen.',
      paras: [
        'Juist daarom durven ze het met je aan. Klanten die eerder vastzaten aan één leverancier, zijn voorzichtig bij de volgende ontwikkelaar. Als je eerlijk kunt zeggen dat ze kunnen vertrekken wanneer ze willen, wordt het eerste gesprek een stuk makkelijker.',
        'Inloggen, rollen, back-ups en updates komen uit één basis die elke module deelt, dus je hoeft niet vijftien losse plugins op elkaar af te stemmen. De basis is modern en volledig in TypeScript, je bouwt de frontend in het framework dat je al prettig vindt, en maatwerk wordt een module die je bij de volgende klant opnieuw gebruikt. Wil je terugkerende inkomsten? Host en onderhoud SHADE dan zelf. Daar is geen partnerschap of toestemming voor nodig.',
      ],
    },
    ai: {
      title: 'Bouw je met een AI?',
      paras: [
        'Code van een AI werkt meestal, maar de AI weet zelden welke regels een bedrijfssysteem moet volgen: wie wat mag zien, wat er wordt vastgelegd, hoe iemands gegevens worden gewist, hoe facturen worden genummerd. Op SHADE staan die regels al klaar. De AI schrijft je module, en de regels komen met de installatie mee.',
        'We bouwen SHADE op dezelfde manier, en zeggen dat er ook bij. Veel van de code is met AI geschreven, een mens beoordeelt elke wijziging, en AI komt nooit aan klantgegevens, back-ups of geheimen.',
      ],
    },
    module: {
      title: 'Een module begint als één bestand.',
      lead: 'Geef hem een naam, zeg wat hij mag en verwijs naar je routes. De eigenaar ziet wat de module kan voordat hij hem aanzet. Officiële modules gebruiken dezelfde openbare SDK en staan in shade/modules/ in de shade-repository.',
      note: 'Een vertrouwde module draait binnen de installatie; elke andere draait in een sandbox. Officiële modules bereiken een installatie via de gesigneerde catalogus (catalogue.shadehq.dev), geïnstalleerd met de flavour die bij de eerste run is gekozen: website, shop, bookings of bare.',
      install: 'Haal de pre-release van de SDK op:',
      top: ['module.ts', 'één bestand om te beginnen'],
      label: 'Een modulebestand',
      code: moduleFile,
    },
    front: {
      title: 'Elk framework, of geen.',
      lead: 'Pakketten voor Astro, Next, Nuxt en SvelteKit, en een geversioneerde API met een OpenAPI-document voor al het andere. Een token bepaalt wat elke lezer mag zien.',
      packages: en.front.packages,
      top: ['terminal', 'elke frontend'],
      label: 'Gepubliceerde content ophalen met curl',
      code: curl,
    },
    parts: {
      title: 'Saai waar het hoort.',
      leadBefore: 'Waarom elk onderdeel er is, en wat het ons kostte, staat in ',
      leadLink: 'Waarom deze stack',
      leadAfter: '.',
      cards: [
        { title: 'TypeScript, van begin tot eind', text: 'Tabellen, routes, beheerschermen, planningen en werk op de achtergrond, op één rechtenmodel en één eventbus.' },
        { title: 'Eén image, overal waar Docker draait', text: 'Postgres voor alles wat moet blijven, Valkey voor werk dat onderweg is. Niets in de kern gaat uit van een orchestrator.' },
        { title: 'Niet alles is TypeScript', text: 'Een prijsmodel in Python of een converter in Go draait naast de installatie als apart programma, in een eigen container, goedgekeurd door een beheerder.' },
        { title: 'Shade Desk', text: 'Een lokale app in Rust die al je klantsites naast elkaar draait op je eigen computer, elk met een eigen adres, database en logs.' },
        { title: 'Beslissingen, opgeschreven', text: 'Waarom het zo gebouwd is staat naast de code, zodat de volgende ontwikkelaar niet hoeft te raden.' },
        { title: 'Open voor issues', text: 'Apache-2.0. Open een issue voor een bug of een idee; het team doet het werk, en je wordt genoemd in de commit en de release notes. Veel van de code is geschreven met AI, en een mens bekijkt elke wijziging.' },
      ],
    },
    young: {
      eyebrow: 'Het eerlijke deel',
      title: 'Je bent <em>er vroeg bij.</em>',
      lead: 'SHADE is jong. Versie 0.1.0 is nog niet uit, alleen pre-releases op de tag next; het aantal modules is klein, en er is nog geen ervaring in productie. De herstructureringsbatches zijn geland, dus het werk loopt weer. Vertel dat ook aan je klanten; eerlijk zijn hoort erbij.',
      docs: 'Lees de docs',
      community: 'Praat mee',
    },
  },
};
