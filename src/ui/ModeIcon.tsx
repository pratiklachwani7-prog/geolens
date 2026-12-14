import type { Mode } from '../domain/types';

const paths: Record<Mode, string> = {
  markers: '',
  path: 'M3 15 8 5 17 12',
  shape: 'M3 15 8 5 17 12Z',
  all: 'M3 3h14v14H3ZM3 3l14 14M17 3 3 17',
  hull: 'M2 8 8 2 17 6 18 15 7 18Z',
};
export function ModeIcon({ mode }: { mode: Mode }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d={paths[mode]} />
      {mode === 'markers' && (
        <>
          <circle cx="3" cy="15" r="2" />
          <circle cx="8" cy="5" r="2" />
          <circle cx="17" cy="12" r="2" />
        </>
      )}
    </svg>
  );
}
