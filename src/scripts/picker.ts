// Groups of aria-pressed buttons that pick what is shown.
// [data-picker="name"] holds <button data-pick="key">; any element with data-show="name:key other"
// is shown only while one of its keys is picked. The server renders the default state,
// so without JavaScript the default choice stays readable.
export function initPickers(): void {
  document.querySelectorAll<HTMLElement>('[data-picker]').forEach((group) => {
    const name = group.dataset.picker!;
    const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('button[data-pick]'));
    const apply = (key: string) => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.pick === key));
      document.querySelectorAll<HTMLElement>(`[data-show^="${name}:"]`).forEach((el) => {
        const keys = el.dataset.show!.slice(name.length + 1).split(' ');
        el.hidden = !keys.includes(key);
      });
      group.dispatchEvent(new CustomEvent('pick', { detail: key, bubbles: true }));
    };
    for (const b of buttons) b.addEventListener('click', () => apply(b.dataset.pick!));
  });
}
