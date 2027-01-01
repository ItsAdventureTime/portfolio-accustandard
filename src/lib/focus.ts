const isVisible = (element: HTMLElement): boolean => element.getClientRects().length > 0;

/** Focus the first candidate that is on the page and visible. */
export function focusFirstVisible(candidates: Iterable<Element | null | undefined>): boolean {
  for (const candidate of candidates) {
    if (!(candidate instanceof HTMLElement) || !candidate.isConnected || !isVisible(candidate)) continue;
    candidate.focus();
    if (document.activeElement === candidate) return true;
  }
  return false;
}

/** Focus the title of the current screen. */
export function focusPageTitle(): boolean {
  const title = document.querySelector<HTMLElement>('#main-content h1, #main-content h2');
  if (!title) return false;
  if (!title.hasAttribute('tabindex')) title.setAttribute('tabindex', '-1');
  return focusFirstVisible([title]);
}

/** The table row button and the phone card heading of one record share this attribute. */
export function findRecordElements(recordId: string): Element[] {
  return Array.from(document.querySelectorAll(`[data-record-focus="${CSS.escape(recordId)}"]`));
}
