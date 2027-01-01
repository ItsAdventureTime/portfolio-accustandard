import { useCallback, useLayoutEffect, useRef } from 'react';
import { focusFirstVisible, focusPageTitle } from './focus';

/**
 * Radix returns focus to its own Dialog.Trigger. These dialogs open from state,
 * so the element that had focus at that moment is remembered here instead.
 */
export function useDialogFocusReturn(isOpen: boolean) {
  const openerRef = useRef<Element | null>(null);

  useLayoutEffect(() => {
    if (isOpen) openerRef.current = document.activeElement;
  }, [isOpen]);

  return useCallback((event: Event) => {
    event.preventDefault();
    const focused = document.activeElement;
    if (focused && focused !== document.body) return;
    const opener = openerRef.current;
    if (!opener || opener === document.body) return;
    if (!focusFirstVisible([opener])) focusPageTitle();
  }, []);
}
