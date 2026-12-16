import type { Copy, Locale } from '../lib/i18n.ts';
import { mail, type LegalDoc } from './legal.ts';

const sec = 'security@shadehq.dev';
const doc = (l: Locale): LegalDoc => (l === 'en' ? {
  title: 'Report a <em>vulnerability.</em>',
  lead: "If you find a security problem in SHADE, its official modules or this website, tell us privately first. We'll work with you on a fix before anything is published.",
  short: `Email ${mail(sec)} or use GitHub's private reporting. Never open a public issue for it. Test only on a setup you run yourself.`,
  sections: [
    { id: 'how', title: 'How to report', html: `<p>Email ${mail(sec)}, in English or Dutch, or use GitHub's private vulnerability reporting on the repository concerned: open its Security tab and choose "Report a vulnerability". Only the maintainers see it.</p><p>A hole in one particular setup belongs with the people who run it. Every setup names its own contact at <code>/.well-known/security.txt</code>.</p>` },
    { id: 'include', title: 'What to include', html: `<ul class="lg-list"><li>What's affected: the part of SHADE, the route or screen, and the version or commit.</li><li>How to reproduce it, step by step, or a proof of concept.</li><li>What an attacker could do with it, as you see it.</li></ul>` },
    { id: 'next', title: 'What happens next', html: `<p>We confirm we've received it within 5 working days, keep you informed while we look into it, and agree with you when the details are published. If you'd like, we credit you by name or handle in the advisory and the release notes. Tell us how, or that you'd rather not be named.</p>` },
    { id: 'rules', title: "Please don't", html: `<ul class="lg-list"><li>Test against someone else's setup. SHADE is open source and runs on your own machine, so run your own.</li><li>Access, change or delete data that isn't yours, or more than you need to show the problem.</li><li>Disrupt a service: no denial of service, spam or social engineering.</li></ul><p>We won't take legal action against research done in good faith under these rules.</p>` },
    { id: 'scope', title: 'Out of scope', html: `<p>Vulnerabilities in third-party packages that SHADE doesn't make worse (report those upstream, and tell us if SHADE needs a change), the configuration of a particular server, attacks by sheer volume, and physical attacks. There's no bug bounty at the moment.</p>` },
    { id: 'status', title: 'Supported versions', html: `<p>SHADE is at a pre-release, 0.1.0-next.2. Fixes land on the main branch and, once 0.1.0 is out, in releases. This section will then list which versions get security fixes.</p>` },
  ],
  others: ['licence', 'privacy'],
} : {
  title: 'Meld een <em>kwetsbaarheid.</em>',
  lead: 'Vind je een beveiligingsprobleem in SHADE, de officiële modules of deze website, meld het ons dan eerst privé. We werken met je aan een oplossing voordat er iets openbaar wordt.',
  short: `Mail ${mail(sec)} of gebruik de privémeldfunctie van GitHub. Open er nooit een openbaar issue voor. Test alleen op een installatie die je zelf draait.`,
  sections: [
    { id: 'how', title: 'Zo meld je het', html: `<p>Mail ${mail(sec)}, in het Engels of Nederlands, of gebruik de privémeldfunctie voor kwetsbaarheden van GitHub op de repository in kwestie: open het tabblad Security en kies "Report a vulnerability". Alleen de beheerders zien het.</p><p>Een lek in één bepaalde installatie meld je bij de mensen die hem draaien. Elke installatie vermeldt een eigen contact op <code>/.well-known/security.txt</code>.</p>` },
    { id: 'include', title: 'Wat je meestuurt', html: `<ul class="lg-list"><li>Wat er getroffen is: het deel van SHADE, de route of het scherm, en de versie of commit.</li><li>Hoe je het kunt nabootsen, stap voor stap, of een proof of concept.</li><li>Wat een aanvaller ermee zou kunnen doen, zoals jij het ziet.</li></ul>` },
    { id: 'next', title: 'Wat er daarna gebeurt', html: `<p>We bevestigen binnen 5 werkdagen dat we het hebben ontvangen, houden je op de hoogte terwijl we het onderzoeken, en spreken met je af wanneer de details openbaar worden. Als je wilt, noemen we je naam of handle in de advisory en de releasenotes. Laat ons weten hoe, of dat je liever niet genoemd wordt.</p>` },
    { id: 'rules', title: 'Doe dit alsjeblieft niet', html: `<ul class="lg-list"><li>Testen op de installatie van iemand anders. SHADE is open source en draait op je eigen machine, dus draai je eigen installatie.</li><li>Gegevens inzien, aanpassen of verwijderen die niet van jou zijn, of meer dan je nodig hebt om het probleem te laten zien.</li><li>Een dienst verstoren: geen denial of service, spam of social engineering.</li></ul><p>We stappen niet naar de rechter voor onderzoek dat te goeder trouw en volgens deze regels is gedaan.</p>` },
    { id: 'scope', title: 'Valt erbuiten', html: `<p>Kwetsbaarheden in pakketten van derden die SHADE niet erger maakt (meld die bij de bron, en laat het ons weten als SHADE iets moet aanpassen), de configuratie van een bepaalde server, aanvallen met puur veel verkeer, en fysieke aanvallen. Er is op dit moment geen beloningsprogramma (bug bounty).</p>` },
    { id: 'status', title: 'Ondersteunde versies', html: `<p>SHADE is nog bij een pre-release, 0.1.0-next.2. Oplossingen komen op de main-branch en, zodra 0.1.0 uit is, in releases. Dan staat hier welke versies beveiligingsupdates krijgen.</p>` },
  ],
  others: ['licence', 'privacy'],
});

export const security: Copy<LegalDoc> = { en: doc('en'), nl: doc('nl') };
