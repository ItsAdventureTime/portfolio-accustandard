import { useCallback, useState } from 'react';

const readParam = (key: string): string | null =>
  typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get(key);

const writeParam = (key: string, value: string | null) => {
  const url = new URL(window.location.href);
  if (value === null) url.searchParams.delete(key);
  else url.searchParams.set(key, value);
  if (url.href !== window.location.href) window.history.replaceState(null, '', url);
};

/**
 * A tab or filter that survives a reload and can be shared as a link. Without a list of
 * `choices`, the screen checks the value itself, because its choices come from the records.
 */
export function useUrlChoice<T extends string = string>(key: string, fallback: T, choices?: readonly T[]): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    const param = readParam(key) as T | null;
    return param !== null && (!choices || choices.includes(param)) ? param : fallback;
  });
  const change = useCallback(
    (next: T) => {
      setValue(next);
      writeParam(key, next === fallback ? null : next);
    },
    [fallback, key],
  );
  return [value, change];
}

/**
 * Search text. A link can set it to open one record. Typed text stays out of the address,
 * because it can hold a client name and addresses end up in server logs.
 */
export function useSearchText(): [string, (text: string) => void] {
  const [text, setText] = useState(() => readParam('q') ?? '');
  const change = useCallback((next: string) => {
    setText(next);
    writeParam('q', null);
  }, []);
  return [text, change];
}
