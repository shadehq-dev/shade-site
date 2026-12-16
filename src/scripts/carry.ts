// Switching language keeps your place: the picked tabs, the roadmap filter, the open module cards
// and how far down the page you were. Both languages share one structure, so states are matched
// by their order on the page. Kept in sessionStorage for a few seconds, for that one page only.

const KEY = 'shade-site-carry';
const MAX_AGE = 10_000;

// Buttons whose state is the page's state; clicking one runs the page's own script.
const STATEFUL = '[data-pick], [data-area-pick], [data-mod-toggle]';
const isOn = (b: Element) => b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-expanded') === 'true';

// Hosts may add or drop a trailing slash on the way.
const path = (p: string) => p.replace(/\/+$/, '') || '/';

type Carry = { to: string; at: number; on: boolean[]; section: number; offset: number };

function sections(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('#main > section, #main > * > section'));
}

function save(to: string): void {
  const buttons = Array.from(document.querySelectorAll(STATEFUL));
  // The section at the top of the screen, and how far into it, as a share of its height
  // (the other language's text runs longer or shorter).
  let section = -1;
  let offset = 0;
  const top = (document.querySelector('.r-head')?.getBoundingClientRect().height ?? 0) + 1;
  sections().forEach((s, i) => {
    const r = s.getBoundingClientRect();
    if (r.top <= top && r.bottom > top) { section = i; offset = (top - r.top) / r.height; }
  });
  const carry: Carry = { to, at: Date.now(), on: buttons.map(isOn), section, offset };
  try { sessionStorage.setItem(KEY, JSON.stringify(carry)); } catch { /* storage blocked: nothing kept */ }
}

function restore(): void {
  let carry: Carry | null = null;
  try {
    carry = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    sessionStorage.removeItem(KEY);
  } catch { return; }
  if (!carry || carry.to !== path(location.pathname) || Date.now() - carry.at > MAX_AGE) return;
  const buttons = Array.from(document.querySelectorAll<HTMLElement>(STATEFUL));
  if (buttons.length !== carry.on.length) return; // a different structure: leave the page as it is
  // A picker or filter is set by clicking its button; a card toggles, so it is clicked only when it differs.
  buttons.forEach((b, i) => {
    const want = carry!.on[i];
    if (want !== isOn(b) && (want || b.hasAttribute('data-mod-toggle'))) b.click();
  });
  const s = sections()[carry.section];
  if (s && !location.hash) {
    const head = document.querySelector('.r-head')?.getBoundingClientRect().height ?? 0;
    const y = s.getBoundingClientRect().top + window.scrollY + carry.offset * s.offsetHeight - head - 1;
    window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
  }
}

export function initCarry(): void {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[hreflang]');
    if (!a || a.origin !== location.origin) return;
    save(path(a.pathname));
  });
  // Module scripts run while readyState is already 'interactive' but before DOMContentLoaded,
  // so wait for that event: by then every page script has set itself up. 'load' is the fallback.
  let done = false;
  const once = () => { if (!done) { done = true; restore(); } };
  if (document.readyState === 'complete') once();
  else { document.addEventListener('DOMContentLoaded', once); window.addEventListener('load', once); }
}
