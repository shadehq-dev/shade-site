import type { Copy, Locale } from '../lib/i18n.ts';
import { ext, mail, type LegalDoc } from './legal.ts';

const priv = 'privacy@shadehq.dev';
const ap = 'https://autoriteitpersoonsgegevens.nl';

/** One "what we collect" row: when, then what / why / how long (HTML). */
const row = (when: string, labels: [string, string, string], dd: [string, string, string]) =>
  `<div class="lg-row"><p class="lg-when">${when}</p><dl>${labels.map((dt, i) => `<div><dt>${dt}</dt><dd>${dd[i]}</dd></div>`).join('')}</dl></div>`;

const doc = (l: Locale): LegalDoc => {
  if (l === 'en') {
    const L: [string, string, string] = ['What', 'Why', 'How long'];
    return {
      title: 'Privacy <em>statement.</em>',
      lead: 'What this website collects about you, why, and what you can ask us to do with it. It covers shadehq.dev only; a business that runs SHADE writes its own.',
      short: "This site has no tracking cookies and no forms. Our host handles your IP address to deliver the pages and counts visits without cookies or a profile of you, and your light or dark choice stays in your own browser. If you write to us, we keep your message to answer it. We don't sell your data, share it for advertising or build profiles.",
      sections: [
        { id: 'who', title: 'Who we are', html: `<p>This statement covers shadehq.dev, the website of SHADE. SHADE is run by RG Digital, registered with the KvK under number 97419575, in the Netherlands. RG Digital is the controller for the personal data described here; it's named because the law asks for a responsible party, not because SHADE belongs to one company.</p><p>Questions about your data go to ${mail(priv)}.</p>` },
        { id: 'what', title: 'What we collect, and why', html: `<div class="lg-rows">${[
          row('You visit a page', L, [
            'Our host, Cloudflare, receives your IP address, your browser and the page you ask for, as every web server does.',
            'To deliver the pages and protect the site against attacks (legitimate interest, art. 6(1)(f) GDPR).',
            "We don't keep these logs ourselves. Cloudflare keeps them only as long as its own terms allow.",
          ]),
          row('We count visits', L, ['With Cloudflare Web Analytics: the page you read, the site that sent you, your country, the kind of device and your browser. A small script from Cloudflare measures it; it sets no cookies and stores nothing in your browser.', 'To see which pages people read (legitimate interest, art. 6(1)(f) GDPR). No profile of you, and no data for advertising.', 'Cloudflare keeps the full measurements for 7 days, then a sample of about 10% for the totals; we can see the totals of the past 6 months.']),
          row('You switch to light or dark', L, ['Your choice, stored in your own browser (local storage). It is never sent to us.', 'So the site remembers how you want to read it.', 'Until you switch back or clear the data for this site in your browser.']),
          row('You write to us', L, ['Your name, email address and message.', 'To answer you (your request, art. 6(1)(b) GDPR).', '12 months after our last reply, then deleted.']),
        ].join('')}</div><p>We don't use cookies, and we don't use your data for automated decisions.</p>` },
        { id: 'processors', title: 'Who handles it for us', html: '<p>Cloudflare (United States) hosts the site, and Proton (Switzerland) receives our mail. We have a processing agreement with each of them. Transfers to Cloudflare rely on the EU-US Data Privacy Framework and the European Commission\'s standard contractual clauses; Switzerland has an adequacy decision of its own.</p>' },
        { id: 'rights', title: 'Your rights', html: `<p>You can ask to see, correct, export or delete your data, to restrict its use, or object to it. Write to ${mail(priv)} and we'll answer within a month.</p><p>If you're not happy with our answer, you can complain to the Dutch Data Protection Authority, the ${ext(ap, 'Autoriteit Persoonsgegevens')}.</p>` },
        { id: 'changes', title: 'Changes', html: '<p>When this statement changes, so does the date at the top of the page.</p>' },
      ],
      others: ['licence', 'security'],
    };
  }
  const L: [string, string, string] = ['Wat', 'Waarom', 'Hoe lang'];
  return {
    title: 'Privacy<em>verklaring.</em>',
    lead: 'Wat deze website over je verzamelt, waarom, en wat je ons kunt vragen ermee te doen. Het gaat alleen over shadehq.dev; een bedrijf dat SHADE draait schrijft zijn eigen verklaring.',
    short: 'Deze site heeft geen trackingcookies en geen formulieren. Onze host verwerkt je IP-adres om de pagina\'s te leveren en telt bezoeken zonder cookies of een profiel van je, en je keuze voor licht of donker blijft in je eigen browser. Als je ons een bericht stuurt, bewaren we het om het te beantwoorden. We verkopen je gegevens niet, delen ze niet voor reclame en maken geen profielen.',
    sections: [
      { id: 'who', title: 'Wie we zijn', html: `<p>Deze verklaring gaat over shadehq.dev, de website van SHADE. SHADE wordt beheerd door RG Digital, ingeschreven bij de KvK onder nummer 97419575. RG Digital is de verwerkingsverantwoordelijke voor de persoonsgegevens die hier staan; dat staat hier omdat de wet om een verantwoordelijke vraagt, niet omdat SHADE van één bedrijf is.</p><p>Vragen over je gegevens gaan naar ${mail(priv)}.</p>` },
      { id: 'what', title: 'Wat we verzamelen, en waarom', html: `<div class="lg-rows">${[
        row('Je bezoekt een pagina', L, [
          'Onze host, Cloudflare, ontvangt je IP-adres, je browser en de pagina die je opvraagt, zoals bij elke webserver.',
          'Om de pagina\'s te leveren en de site te beschermen tegen aanvallen (gerechtvaardigd belang, art. 6 lid 1 onder f AVG).',
          'Zelf bewaren we deze logs niet. Cloudflare bewaart ze alleen zo lang als zijn eigen voorwaarden toestaan.',
        ]),
        row('We tellen bezoeken', L, ['Met Cloudflare Web Analytics: de pagina die je leest, de site waar je vandaan kwam, je land, het soort apparaat en je browser. Een klein script van Cloudflare meet het; het plaatst geen cookies en bewaart niets in je browser.', 'Om te zien welke pagina\'s mensen lezen (gerechtvaardigd belang, art. 6 lid 1 onder f AVG). Geen profiel van je, en geen gegevens voor reclame.', 'Cloudflare bewaart de volledige metingen 7 dagen, daarna een steekproef van ongeveer 10% voor de totalen; wij zien de totalen van de afgelopen 6 maanden.']),
        row('Je kiest licht of donker', L, ['Je keuze, opgeslagen in je eigen browser (local storage). Die wordt nooit naar ons gestuurd.', 'Zodat de site onthoudt hoe je wilt lezen.', 'Tot je terugschakelt of de gegevens van deze site in je browser wist.']),
        row('Je stuurt ons een bericht', L, ['Je naam, e-mailadres en bericht.', 'Om je te antwoorden (je verzoek, art. 6 lid 1 onder b AVG).', '12 maanden na ons laatste antwoord, daarna gewist.']),
      ].join('')}</div><p>We gebruiken geen cookies, en we gebruiken je gegevens niet voor geautomatiseerde besluiten.</p>` },
      { id: 'processors', title: 'Wie het voor ons verwerkt', html: '<p>Cloudflare (Verenigde Staten) host de site en Proton (Zwitserland) ontvangt onze mail. Met elk van hen hebben we een verwerkersovereenkomst. Doorgifte aan Cloudflare berust op het EU-VS Data Privacy Framework en de standaardcontractbepalingen van de Europese Commissie; voor Zwitserland geldt een eigen adequaatheidsbesluit.</p>' },
      { id: 'rights', title: 'Je rechten', html: `<p>Je kunt vragen je gegevens in te zien, te verbeteren, te exporteren of te verwijderen, of het gebruik ervan te beperken. Ook kun je bezwaar maken tegen het gebruik. Schrijf naar ${mail(priv)} en we antwoorden binnen een maand.</p><p>Ben je niet tevreden met ons antwoord, dan kun je een klacht indienen bij de ${ext(ap, 'Autoriteit Persoonsgegevens')}.</p>` },
      { id: 'changes', title: 'Wijzigingen', html: '<p>Als deze verklaring verandert, verandert de datum bovenaan de pagina mee.</p>' },
    ],
    others: ['licence', 'security'],
  };
};

export const privacy: Copy<LegalDoc> = { en: doc('en'), nl: doc('nl') };
