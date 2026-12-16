// Product module cards: on a phone each heading button opens or closes its card.
export function initModuleCards(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-mod-toggle]').forEach((btn) => {
    const card = btn.closest('.pr-mod');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      card?.classList.toggle('is-open', open);
    });
  });
}
