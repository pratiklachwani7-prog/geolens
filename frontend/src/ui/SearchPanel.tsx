import { useEffect, useRef, useState } from 'react';
import type { Place } from '../domain/types';
import { parseBulk } from '../domain/workspace';
import type { createGeocoder } from '../providers/photon';

export function SearchPanel({
  search,
  bulk,
  onAdd,
}: {
  search: ReturnType<typeof createGeocoder>;
  bulk: boolean;
  onAdd: (place: Place) => boolean;
}) {
  const [query, setQuery] = useState(''),
    [results, setResults] = useState<Place[]>([]),
    [status, setStatus] = useState(''),
    [loading, setLoading] = useState(false);
  const [paste, setPaste] = useState(''),
    [split, setSplit] = useState(false),
    [queue, setQueue] = useState<string[]>([]),
    [index, setIndex] = useState(0);
  const controller = useRef<AbortController | null>(null),
    version = useRef(0);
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
        Worldwide search via{' '}
        <a
          href="https://github.com/komoot/photon#demo-server"
          target="_blank"
          rel="noreferrer"
        >
          Photon
        </a>
        . Coverage varies. Queries leave this browser; avoid private addresses.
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
            <button
              onClick={() => {
                if (onAdd(p)) {
                  setResults([]);
                  if (bulk && queue.length) advance();
                  else setStatus(`${p.name} added.`);
                } else setStatus('This location is already in your workspace.');
              }}
              aria-label={`Add ${p.name}, ${p.admin}`}
            >
              <strong>{p.name}</strong>
              <span>{p.admin || 'Administrative details unavailable'}</span>
              <small>
                {p.kind} · {p.lat.toFixed(4)}, {p.lon.toFixed(4)}
              </small>
              <span className="result-add" aria-hidden="true">
                +
              </span>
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
