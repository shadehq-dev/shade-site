// Roadmap filter: pressed buttons show one part; lane counts and empty notes follow.
export function initRoadmap(): void {
  const board = document.querySelector<HTMLElement>('[data-roadmap]');
  if (!board) return;
  const buttons = Array.from(board.querySelectorAll<HTMLButtonElement>('[data-area-pick]'));
  const apply = (area: string) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.areaPick === area)));
    board.querySelectorAll<HTMLElement>('[data-lane]').forEach((lane) => {
      let n = 0;
      lane.querySelectorAll<HTMLElement>('[data-area]').forEach((li) => {
        const show = area === 'all' || li.dataset.area === area;
        li.hidden = !show;
        if (show) n++;
      });
      const count = lane.querySelector('[data-count]');
      if (count) count.textContent = String(n);
      const empty = lane.querySelector<HTMLElement>('[data-empty]');
      if (empty) empty.hidden = n > 0;
    });
  };
  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.areaPick ?? 'all')));
}
