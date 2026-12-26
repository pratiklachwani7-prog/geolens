import { useLayoutEffect, useSyncExternalStore } from 'react';

export type ThemeChoice = 'light' | 'dark' | 'system';
const query = '(prefers-color-scheme: dark)';
function subscribe(listener: () => void) {
  const media = matchMedia(query);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}
function snapshot(): 'light' | 'dark' {
  return matchMedia(query).matches ? 'dark' : 'light';
}
export function useAppTheme(choice: ThemeChoice) {
  const system = useSyncExternalStore<'light' | 'dark'>(
    subscribe,
    snapshot,
    () => 'light',
  );
  const theme = choice === 'system' ? system : choice;
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return theme;
}
