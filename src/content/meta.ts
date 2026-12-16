import type { Copy, PageKey } from '../lib/i18n.ts';

type Meta = { title: string; description: string };

// <title> and meta description per page (from the stored SEO fields, plugin → module).
export const meta: Copy<Record<PageKey | 'notFound', Meta>> = {
  en: {
    home: { title: 'One base that belongs to your business', description: 'SHADE keeps your customers, orders, bookings and content in one place you host, with sign-in, permissions and privacy built in. Ten official modules, all free.' },
    product: { title: "What's in SHADE: the base and the official modules", description: 'The base every setup shares, and the official modules you switch on: a shop, bookings, a website, analytics and more. All free and open source.' },
    compare: { title: 'SHADE compared with WordPress, a custom build, SaaS and developer back ends', description: 'A fair look at where SHADE fits and where WordPress, a custom build, SaaS tools or a developer back end is the better choice.' },
    approach: { title: 'Our approach: what the name SHADE stands for', description: 'Self-Hosted Adaptive Data Engine: one system instead of many, yours to take with you, free and open source, built in Europe, honest about how it is made.' },
    developers: { title: 'SHADE for developers, agencies and hosts', description: 'Build the frontend and the feature that sets a client apart; sign-in, roles, backups and updates come from one base. A module is one file to start.' },
    roadmap: { title: "SHADE roadmap: what's built, and what's next", description: "Everything that's built or planned, by status and part: built, started, planned, and what comes when it is needed." },
    help: { title: 'Help: where to ask about SHADE', description: 'Questions, bugs, security flaws, a site that misbehaves or someone to set it up: where to go for each, and what to bring along.' },
    security: { title: 'Security: report a vulnerability in SHADE', description: 'How to report a security problem in SHADE, its official modules or this website privately, what to include, and what happens next.' },
    licence: { title: 'Licence: SHADE is open source under the Apache License 2.0', description: 'SHADE, every official module, the docs and this site are under the Apache License 2.0: free to use, change and host, commercially too.' },
    privacy: { title: 'Privacy statement for shadehq.dev', description: 'What shadehq.dev collects about you, why, how long, who handles it, and what you can ask us to do with it.' },
    notFound: { title: 'Page not found', description: 'This page does not exist, or has moved.' },
  },
  nl: {
    home: { title: 'Eén basis die van je bedrijf is', description: 'SHADE bewaart je klanten, bestellingen, afspraken en content op één plek die je zelf host, met inloggen, rechten en privacy ingebouwd. Tien officiële modules, allemaal gratis.' },
    product: { title: 'Wat er in SHADE zit: de basis en de officiële modules', description: 'De basis die elke installatie deelt, en de officiële modules die je aanzet: een winkel, afspraken, een website, statistieken en meer. Alles gratis en open source.' },
    compare: { title: 'SHADE vergeleken met WordPress, maatwerk, SaaS en back-ends voor ontwikkelaars', description: 'Een eerlijke blik op waar SHADE past en waar WordPress, maatwerk, SaaS-tools of een back-end voor ontwikkelaars de betere keuze is.' },
    approach: { title: 'Onze aanpak: waar de naam SHADE voor staat', description: 'Self-Hosted Adaptive Data Engine: één systeem in plaats van vele, mee te nemen, gratis en open source, gebouwd in Europa, eerlijk over hoe het gemaakt is.' },
    developers: { title: 'SHADE voor ontwikkelaars, bureaus en hosts', description: 'Bouw de frontend en de functie die een klant onderscheidt; inloggen, rollen, back-ups en updates komen uit één basis. Een module begint als één bestand.' },
    roadmap: { title: 'Roadmap van SHADE: wat er gebouwd is, en wat er komt', description: 'Alles wat gebouwd of gepland is, per status en onderdeel: gebouwd, begonnen, gepland, en wat komt als het nodig is.' },
    help: { title: 'Hulp: waar je vragen over SHADE stelt', description: 'Vragen, fouten, beveiligingslekken, een site die raar doet of iemand om het in te richten: waar je met elk terechtkunt, en wat je meeneemt.' },
    security: { title: 'Beveiliging: meld een kwetsbaarheid in SHADE', description: 'Zo meld je een beveiligingsprobleem in SHADE, de officiële modules of deze website in vertrouwen, wat je meestuurt, en wat er daarna gebeurt.' },
    licence: { title: 'Licentie: SHADE is open source onder de Apache License 2.0', description: 'SHADE, elke officiële module, de docs en deze site vallen onder de Apache License 2.0: gratis te gebruiken, aan te passen en te hosten, ook commercieel.' },
    privacy: { title: 'Privacyverklaring van shadehq.dev', description: 'Wat shadehq.dev over je verzamelt, waarom, hoe lang, wie het verwerkt, en wat je ons kunt vragen ermee te doen.' },
    notFound: { title: 'Pagina niet gevonden', description: 'Deze pagina bestaat niet, of is verhuisd.' },
  },
};
