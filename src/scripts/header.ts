// Header behaviour: the Product menu, the language menu, the drawer and the light/dark switch.
// Escape closes an open menu or drawer and returns focus to its button.

const MODE_KEY = 'shade-site-mode';

function disclosure(btn: HTMLButtonElement, panel: HTMLElement, opts: { outside?: HTMLElement } = {}) {
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  };
  const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
  btn.addEventListener('click', () => set(!isOpen()));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      set(false);
      btn.focus();
    }
  });
  if (opts.outside) {
    const root = opts.outside;
    document.addEventListener('click', (e) => {
      if (isOpen() && !root.contains(e.target as Node)) set(false);
    });
    // Tabbing out of the menu closes it.
    root.addEventListener('focusout', (e) => {
      const next = e.relatedTarget as Node | null;
      if (isOpen() && next && !root.contains(next)) set(false);
    });
  }
  // A wider window shows the full nav, so a drawer left open is closed.
  return set;
}

export function initHeader() {
  const lp = document.querySelector<HTMLElement>('[data-popup]');
  const lpBtn = lp?.querySelector<HTMLButtonElement>('[data-popup-btn]');
  const lpPanel = lp?.querySelector<HTMLElement>('[data-popup-panel]');
  if (lp && lpBtn && lpPanel) disclosure(lpBtn, lpPanel, { outside: lp });

  const group = document.querySelector<HTMLElement>('[data-navgroup]');
  const groupBtn = group?.querySelector<HTMLButtonElement>('[data-navgroup-btn]');
  const groupPanel = group?.querySelector<HTMLElement>('[data-navgroup-panel]');
  if (group && groupBtn && groupPanel) disclosure(groupBtn, groupPanel, { outside: group });

  const drawerBtn = document.querySelector<HTMLButtonElement>('[data-drawer-btn]');
  const drawer = document.getElementById('r-drawer');
  if (drawerBtn && drawer) {
    const set = disclosure(drawerBtn, drawer);
    const wide = window.matchMedia('(min-width: 1100px)');
    wide.addEventListener('change', (e) => { if (e.matches) set(false); });
  }

  const root = document.documentElement;
  const modeBtn = document.querySelector<HTMLButtonElement>('[data-mode-btn]');
  if (modeBtn) {
    const sync = () => modeBtn.setAttribute('aria-pressed', String(root.classList.contains('is-day')));
    sync();
    modeBtn.addEventListener('click', () => {
      const day = !root.classList.contains('is-day');
      root.classList.toggle('is-day', day);
      try { localStorage.setItem(MODE_KEY, day ? 'day' : 'night'); } catch { /* private window: not kept */ }
      sync();
    });
  }
}
