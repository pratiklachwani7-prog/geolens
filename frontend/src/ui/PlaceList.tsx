import { useState } from 'react';
import type { ComponentProps } from 'react';
import type { Place } from '../domain/types';
import { PlaceCard } from './PlaceCard';

type Props = Omit<
  ComponentProps<typeof PlaceCard>,
  'place' | 'index' | 'last' | 'selected'
> & { places: Place[]; selectedId: string | null };
const PAGE_SIZE = 100;
export function PlaceList({ places, selectedId, ...card }: Props) {
  const [cursor, setCursor] = useState({ page: 0, selection: selectedId });
  const pages = Math.max(1, Math.ceil(places.length / PAGE_SIZE));
  const selectedIndex = places.findIndex((p) => p.id === selectedId);
  const desired =
    cursor.selection === selectedId
      ? cursor.page
      : Math.floor(Math.max(0, selectedIndex) / PAGE_SIZE);
  const page = Math.max(0, Math.min(pages - 1, desired)),
    start = page * PAGE_SIZE;
  return (
    <>
      <ol className="place-list" start={start + 1}>
        {places.slice(start, start + PAGE_SIZE).map((place, index) => (
          <PlaceCard
            key={place.id}
            {...card}
            place={place}
            index={start + index}
            last={start + index === places.length - 1}
            selected={selectedId === place.id}
          />
        ))}
      </ol>
      {pages > 1 && (
        <nav className="location-pages" aria-label="Location pages">
          <button
            className="secondary"
            aria-label="Previous locations page"
            disabled={page === 0}
            onClick={() => setCursor({ page: page - 1, selection: selectedId })}
          >
            Previous
          </button>
          <span role="status">
            {start + 1}–{Math.min(start + PAGE_SIZE, places.length)} of{' '}
            {places.length}
          </span>
          <button
            className="secondary"
            aria-label="Next locations page"
            disabled={page === pages - 1}
            onClick={() => setCursor({ page: page + 1, selection: selectedId })}
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}
