import { useCallback, useEffect, useRef } from 'react';
import { findRecordElements, focusFirstVisible, focusPageTitle } from './focus';

const SECOND_CLICK_WINDOW_MS = 600;

interface FocusRequest {
  trigger: HTMLElement | null;
  recordIds: string[];
}

/**
 * Keeps approve and reject safe after the list changes under the pointer, and
 * moves keyboard focus once the decision has been drawn.
 */
export function useDecisionFocus(isBusy: boolean) {
  const readyAtRef = useRef(0);
  const requestRef = useRef<FocusRequest | null>(null);

  useEffect(() => {
    if (isBusy || !requestRef.current) return;
    const { trigger, recordIds } = requestRef.current;
    requestRef.current = null;
    const timer = window.setTimeout(() => {
      if (focusFirstVisible([trigger, ...recordIds.flatMap(findRecordElements)])) return;
      focusPageTitle();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isBusy]);

  const isLocked = useCallback(() => performance.now() < readyAtRef.current, []);

  const finishDecision = useCallback((recordIds: string[]) => {
    readyAtRef.current = performance.now() + SECOND_CLICK_WINDOW_MS;
    requestRef.current = { trigger: null, recordIds };
  }, []);

  const failDecision = useCallback((trigger: HTMLElement | null) => {
    requestRef.current = { trigger, recordIds: [] };
  }, []);

  return { isLocked, finishDecision, failDecision };
}
