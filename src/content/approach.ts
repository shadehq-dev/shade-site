import type { Copy } from '../lib/i18n.ts';

const en = {
  hero: {
    acronym: [['S', 'elf-'], ['H', 'osted '], ['A', 'daptive '], ['D', 'ata '], ['E', 'ngine.']] as [string, string][],
    lead: 'Each part of the name says something about how we build SHADE, the system your business or organisation runs on.',
  },
  how: {
    label: 'How we build SHADE',
    cards: [
      { title: 'One system instead of many.', text: 'A website here, bookings there, a shop, forms and a mailing list somewhere else, each with its own bill and its own copy of your customers. SHADE puts it in one system, and whatever you start with can grow into what you need next.' },
      { title: 'You can take it with you.', text: 'Your data lives on a server you choose, and there are no licence keys. A new developer picks up where the last one left off, and a new host gets everything: the database, your media and your modules.' },
      { title: 'Free and open source.', text: 'Apache-2.0, every official module included, and anyone may host it. We only ask that nobody rebrands SHADE as their own product.' },
      { title: 'Help happens in the open.', text: 'Ask on GitHub Discussions or Discord, so the answer stays findable for the next person.', link: 'Where to ask' },
      { title: 'Built in Europe, usable anywhere.', text: 'European privacy rules are the baseline. Tax rules and payment providers can be swapped per country.' },
      { title: "Honest about how it's made.", text: 'Much of the code is written with AI, and a person reviews every change. AI never touches customer data, backups or secrets.' },
    ] as { title: string; text: string; link?: string }[],
    see: "See what's in it",
    follow: 'Follow it on GitHub',
  },
  sponsors: {
    title: 'Open to sponsors.',
    lead: "SHADE is free and stays free. If your organisation wants to help pay for the work, we'd welcome it, and sponsors are thanked here.",
    listLabel: 'Sponsors',
    contact: 'Get in touch on GitHub',
  },
};

export const approach: Copy<typeof en> = {
  en,
  nl: {
    hero: {
      acronym: en.hero.acronym,
      lead: 'Elk deel van de naam zegt iets over hoe we SHADE bouwen, het systeem waar je bedrijf of organisatie op draait.',
    },
    how: {
      label: 'Hoe we SHADE bouwen',
      cards: [
        { title: 'Eén systeem in plaats van vele.', text: 'Een website hier, afspraken daar, een winkel, formulieren en een mailinglijst ergens anders, elk met een eigen rekening en een eigen kopie van je klanten. SHADE brengt het samen in één systeem, en waar je ook mee begint, het kan uitgroeien tot wat je daarna nodig hebt.' },
        { title: 'Je kunt het meenemen.', text: 'Je gegevens staan op een server die jij kiest, en er zijn geen licentiesleutels. Een nieuwe ontwikkelaar gaat verder waar de vorige stopte, en een nieuwe host krijgt alles mee: de database, je media en je modules.' },
        { title: 'Gratis en open source.', text: 'Apache-2.0, elke officiële module inbegrepen, en iedereen mag het hosten. We vragen alleen dat niemand SHADE onder een eigen naam als eigen product verkoopt.' },
        { title: 'Vragen stel je in het openbaar.', text: 'Vraag het op GitHub Discussions of Discord, zodat het antwoord vindbaar blijft voor wie het daarna zoekt.', link: 'Waar je het vraagt' },
        { title: 'Gebouwd in Europa, overal te gebruiken.', text: 'Europese privacyregels zijn het uitgangspunt. Belastingregels en betaalproviders zijn per land in te stellen.' },
        { title: 'Eerlijk over hoe het gemaakt is.', text: 'Veel van de code is geschreven met AI, en een mens bekijkt elke wijziging. AI komt nooit aan klantgegevens, back-ups of geheimen.' },
      ],
      see: 'Bekijk wat erin zit',
      follow: 'Volg het op GitHub',
    },
    sponsors: {
      title: 'Open voor sponsors.',
      lead: 'SHADE is gratis en blijft gratis. Wil je organisatie meebetalen aan het werk, dan is dat welkom. Sponsors bedanken we hier.',
      listLabel: 'Sponsors',
      contact: 'Neem contact op via GitHub',
    },
  },
};
