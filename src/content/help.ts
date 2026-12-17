import type { Copy } from '../lib/i18n.ts';
import { links } from '../lib/i18n.ts';

interface Need { key: string; label: string; title: string; text: string; where: string; href: string; placeholder: string; bring: string[] }

const en = {
  hero: {
    title: 'Ask the <em>community.</em>',
    lead: "People who build and run SHADE answer in the open, so the answer you get is the one the next person finds. Search what's been asked first: it may already be there.",
    docs: 'Read the docs first',
    where: 'Where to ask',
  },
  need: {
    title: 'What do you <em>need?</em>',
    groupLabel: 'What you need',
    top: 'help',
    bring: 'Bring this along',
    list: [
      { key: 'question', label: 'A question', title: 'Ask on GitHub Discussions.', text: 'How do I, should I, does it: questions and ideas go to Discussions, where the answer stays findable for the next person who wonders the same.', where: 'GitHub Discussions', href: links.discussions, placeholder: '', bring: ["What you're trying to do, in a sentence", 'The SHADE version and the modules you run', "What you've already tried"] },
      { key: 'broke', label: 'Something broke', title: 'Open an issue.', text: "A bug in SHADE or an official module goes to the issue tracker, so it's fixed once for everyone who runs it.", where: 'The issue tracker', href: links.issues, placeholder: '', bring: ['The SHADE version and the modules you run', 'The steps that make it happen', 'What you expected, and what happened instead'] },
      { key: 'flaw', label: 'A security flaw', title: 'Tell us privately.', text: "Please don't open a public issue. Email us, or use GitHub's private vulnerability reporting, and we'll answer before anything is published. A flaw in one particular site goes to the contact in that site's security.txt.", where: 'security@shadehq.dev', href: links.security, placeholder: '', bring: ['What you found, and where', 'How to reproduce it', "How you'd like to be credited, if at all"] },
      { key: 'site', label: 'My site misbehaves', title: 'Start with whoever built it.', text: 'Your frontend, your custom modules and your server are supported by the developer or host who made them. They know your setup; the project only knows SHADE.', where: 'Your developer or host', href: '', placeholder: '', bring: ['The page or screen where it happens', 'When it started', 'What changed around then'] },
      { key: 'setup', label: 'Someone to set it up', title: 'Any developer or host can.', text: 'Nobody needs a partnership or permission to set SHADE up and look after it. Self-host with `shade install` on your own server, or on Coolify with the ready-made template, or ask a developer or web agency you already work with, or a host that offers managed hosting.', where: 'A developer or host', href: '', placeholder: '', bring: ['What your business or organisation does', 'What it runs on today', 'Whether you want to run it yourself or have it run for you'] },
      { key: 'follow', label: 'Just to follow along', title: 'Follow the releases.', text: 'The changelog in the docs lists what changed in each release. Watch the repository, or read along in Discussions.', where: 'Changelog in the docs', href: links.changelog, placeholder: '', bring: [] },
    ] as Need[],
  },
};

export const help: Copy<typeof en> = {
  en,
  nl: {
    hero: {
      title: 'Vraag het <em>aan elkaar.</em>',
      lead: 'Mensen die SHADE bouwen en draaien antwoorden in het openbaar, dus het antwoord dat jij krijgt is het antwoord dat de volgende vindt. Zoek eerst wat er al gevraagd is: misschien staat het er al.',
      docs: 'Lees eerst de docs',
      where: 'Waar je het vraagt',
    },
    need: {
      title: 'Wat heb je <em>nodig?</em>',
      groupLabel: 'Wat je nodig hebt',
      top: 'hulp',
      bring: 'Neem dit mee',
      list: [
        { key: 'question', label: 'Een vraag', title: 'Vraag het op GitHub Discussions.', text: 'Hoe doe ik dit, moet ik dat, kan het: vragen en ideeën gaan naar Discussions, waar het antwoord vindbaar blijft voor de volgende die hetzelfde vraagt.', where: 'GitHub Discussions', href: links.discussions, placeholder: '', bring: ['Wat je probeert te doen, in één zin', 'De SHADE-versie en de modules die je draait', 'Wat je al hebt geprobeerd'] },
        { key: 'broke', label: 'Er is iets stuk', title: 'Open een issue.', text: 'Een fout in SHADE of een officiële module gaat naar de issuetracker, zodat hij één keer wordt opgelost voor iedereen die het draait.', where: 'De issuetracker', href: links.issues, placeholder: '', bring: ['De SHADE-versie en de modules die je draait', 'De stappen waardoor het gebeurt', 'Wat je verwachtte, en wat er in plaats daarvan gebeurde'] },
        { key: 'flaw', label: 'Een beveiligingslek', title: 'Vertel het ons in vertrouwen.', text: 'Open alsjeblieft geen openbaar issue. Mail ons, of gebruik de privémeldfunctie voor kwetsbaarheden op GitHub, en we antwoorden voordat er iets gepubliceerd wordt. Een lek in één bepaalde site meld je bij het contact in de security.txt van die site.', where: 'security@shadehq.dev', href: links.security, placeholder: '', bring: ['Wat je vond, en waar', 'Hoe je het kunt nabootsen', 'Of en hoe je genoemd wilt worden'] },
        { key: 'site', label: 'Mijn site doet raar', title: 'Begin bij wie hem bouwde.', text: 'Je frontend, je eigen modules en je server worden ondersteund door de ontwikkelaar of host die ze bouwde of beheert. Die kennen jouw installatie; het project kent alleen SHADE.', where: 'Je ontwikkelaar of host', href: '', placeholder: '', bring: ['De pagina of het scherm waar het gebeurt', 'Wanneer het begon', 'Wat er rond die tijd veranderde'] },
        { key: 'setup', label: 'Iemand om het in te richten', title: 'Elke ontwikkelaar of host kan het.', text: 'Niemand heeft een partnerschap of toestemming nodig om SHADE op te zetten en te onderhouden. Draai `shade install` op je eigen server om zelf te hosten, of zet het op via Coolify met het kant-en-klare template, of vraag een ontwikkelaar of webbureau waar je al mee werkt, of een host die beheerde hosting aanbiedt.', where: 'Een ontwikkelaar of host', href: '', placeholder: '', bring: ['Wat je bedrijf of organisatie doet', 'Waar het nu op draait', 'Of je het zelf wilt draaien of voor je laten draaien'] },
        { key: 'follow', label: 'Alleen meelezen', title: 'Volg de releases.', text: 'In de changelog in de docs staat per release wat er veranderd is. Volg de repository, of lees mee in Discussions.', where: 'Changelog in de docs (Engels)', href: links.changelog, placeholder: '', bring: [] },
      ],
    },
  },
};
