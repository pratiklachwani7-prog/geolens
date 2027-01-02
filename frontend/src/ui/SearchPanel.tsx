import { useEffect, useRef, useState } from 'react';
import type { Place } from '../domain/types';
import { parseBulk } from '../domain/workspace';
import type { createGeocoder } from '../providers/photon';
export type SearchDraft = { query: string; paste: string; split: boolean };

export function SearchPanel({
  search,
  bulk,
  onAdd,
  addedIds = [],
  draft,
  onDraftChange,
}: {
  search: ReturnType<typeof createGeocoder>;
  bulk: boolean;
  onAdd: (place: Place) => boolean;
  addedIds?: string[];
  draft?: SearchDraft;
  onDraftChange?: (change: Partial<SearchDraft>) => void;
}) {
  const [query, updateQuery] = useState(draft?.query ?? ''),
    [results, setResults] = useState<Place[]>([]),
    [status, setStatus] = useState(''),
    [loading, setLoading] = useState(false);
  const [paste, updatePaste] = useState(draft?.paste ?? ''),
    [split, updateSplit] = useState(draft?.split ?? false),
    [queue, setQueue] = useState<string[]>([]),
    [index, setIndex] = useState(0);
  function setQuery(value: string) {
    updateQuery(value);
    onDraftChange?.({ query: value });
  }
  function setPaste(value: string) {
    updatePaste(value);
    onDraftChange?.({ paste: value });
  }
  function setSplit(value: boolean) {
    updateSplit(value);
    onDraftChange?.({ split: value });
  }
  const controller = useRef<AbortController | null>(null),
    version = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(
    () => () => {
      version.current++;
      controller.current?.abort();
    },
    [],
  );
  function invalidate() {
    version.current++;
    controller.current?.abort();
    setLoading(false);
    setResults([]);
    setStatus('');
  }
  async function submit() {
    invalidate();
    const turn = version.current;
    const abort = new AbortController();
    controller.current = abort;
    setLoading(true);
    setStatus('Searching…');
    try {
      const found = await search(query, abort.signal);
      if (turn !== version.current) return;
      setResults(found);
      setStatus(
        found.length
          ? 'Choose the correct match below.'
          : 'No results found. Try a more specific name or add coordinates.',
      );
    } catch (error) {
      if (turn !== version.current) return;
      setStatus(
        error instanceof Error
          ? error.message
          : 'Search failed. Please try later.',
      );
    } finally {
      if (turn === version.current) setLoading(false);
    }
  }
  function advance() {
    invalidate();
    setIndex((i) => i + 1);
    setQuery(queue[index + 1] ?? '');
  }
  return (
    <div className="search-panel">
      {bulk && (
        <div className="bulk-entry">
          <label htmlFor="bulk-input">Paste your places</label>
          <textarea
            id="bulk-input"
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            placeholder={'Ahmedabad\nVadodara\nSurat'}
            maxLength={50000}
            rows={4}
          />
          <label className="check">
            <input
              type="checkbox"
              checked={split}
              onChange={(e) => setSplit(e.target.checked)}
            />{' '}
            Split simple comma-separated names
          </label>
          <p className="hint">
            Use newlines for addresses containing commas. Each place needs a
            manual search and confirmation.
          </p>
          <button
            className="secondary wide"
            disabled={!paste.trim()}
            onClick={() => {
              invalidate();
              const items = parseBulk(paste, split);
              setQueue(items);
              setIndex(0);
              setQuery(items[0] ?? '');
            }}
          >
            Prepare list
          </button>
          {queue.length > 0 && (
            <div className="queue-progress" role="status">
              {index >= queue.length
                ? `List complete · ${queue.length} items reviewed`
                : `Reviewing ${index + 1} of ${queue.length}: ${queue[index]}`}
            </div>
          )}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <label htmlFor="place-search">Search for a place</label>
        <div className="search-row">
          <input
            ref={input}
            id="place-search"
            value={query}
            onChange={(e) => {
              invalidate();
              setQuery(e.target.value);
            }}
            maxLength={250}
            placeholder="City, station, landmark…"
            autoComplete="off"
          />
          <button
            className="secondary clear-search"
            type="button"
            aria-label="Clear place search"
            disabled={!query}
            onClick={() => {
              invalidate();
              setQuery('');
              input.current?.focus();
            }}
          >
            Clear
          </button>
          <button
            className="primary"
            disabled={loading || !query.trim()}
            type="submit"
          >
            {loading
              ? 'Searching…'
              : bulk && queue.length
                ? 'Search next'
                : 'Search'}
          </button>
        </div>
      </form>
      <p className="hint">
        Worldwide search by{' '}
        <a
          href="https://github.com/komoot/photon#demo-server"
          target="_blank"
          rel="noreferrer"
        >
          Photon
        </a>
        . It receives what you type, so avoid private addresses. Small places
        may be missing.
      </p>
      {loading && (
        <button
          className="text-button"
          onClick={() => {
            invalidate();
            setStatus('Search cancelled.');
          }}
        >
          Cancel search
        </button>
      )}
      {status && (
        <p className="search-status" role="status">
          {status}
        </p>
      )}
      <ul className="results">
        {results.map((p) => (
          <li key={p.id}>
            <div className="result-copy">
              <strong>{p.name}</strong>
              <span>{placeKind(p.kind)}</span>
              <span>{p.admin || 'Administrative details unavailable'}</span>
              <details>
                <summary>Coordinates</summary>
                <small>
                  {p.lat.toFixed(4)}, {p.lon.toFixed(4)}
                </small>
              </details>
            </div>
            <button
              className="secondary result-action"
              disabled={addedIds.includes(p.id)}
              onClick={() => {
                if (onAdd(p)) {
                  if (bulk && queue.length) advance();
                  else {
                    invalidate();
                    setQuery('');
                    setStatus(`${p.name} added. Ready for your next place.`);
                  }
                  input.current?.focus();
                } else setStatus('This place is already on your map.');
              }}
              aria-label={`${addedIds.includes(p.id) ? 'Added' : 'Add'} ${p.name}, ${p.admin}`}
            >
              {addedIds.includes(p.id) ? 'Added' : 'Add'}
            </button>
          </li>
        ))}
      </ul>
      {bulk && index < queue.length && (
        <button className="text-button" onClick={advance}>
          Skip this item
        </button>
      )}
    </div>
  );
}

/** Presentation labels preserve the provider entity and raw fallback category. */
function placeKind(kind: string) {
  const labels: Record<string, string> = {
    administrative: 'Administrative area',
    station: 'Station',
    halt: 'Halt',
    railway_station: 'Railway station',
    railway_halt: 'Railway halt',
    town: 'Town',
    city: 'City',
    village: 'Village',
    country: 'Country',
    state: 'State',
    custom: 'Custom location',
  };
  return (
    labels[kind] ??
    kind.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase())
  );
}
