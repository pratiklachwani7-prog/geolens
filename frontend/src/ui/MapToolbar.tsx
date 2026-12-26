import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
export function MapToolbar({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node))
        root.current
          ?.querySelectorAll('details[open]')
          .forEach((item) => item.removeAttribute('open'));
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, []);
  return (
    <div
      ref={root}
      className="map-toolbar"
      aria-label="Map controls"
      onClickCapture={(event) => {
        const summary = (event.target as HTMLElement).closest('summary');
        if (summary)
          root.current?.querySelectorAll('details[open]').forEach((item) => {
            if (item !== summary.parentElement) item.removeAttribute('open');
          });
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          const details = root.current?.querySelector('details[open]');
          if (details) {
            event.preventDefault();
            details.removeAttribute('open');
            details.querySelector('summary')?.focus();
          }
        }
      }}
    >
      {children}
    </div>
  );
}
