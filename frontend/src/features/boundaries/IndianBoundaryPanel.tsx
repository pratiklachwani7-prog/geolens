import { useState } from 'react';
import { INDIAN_BOUNDARY_NOTICE, INDIAN_REGIONS } from './indianRegions';
import './indian-boundaries.css';

export type IndianBoundaryStyle = {
  visible: boolean;
  fillColor: string;
  outlineColor: string;
  opacity: number;
  weight: number;
};

export const defaultIndianBoundaryStyle = (): IndianBoundaryStyle => ({
  visible: true,
  fillColor: '#d9a651',
  outlineColor: '#826022',
  opacity: 0.2,
  weight: 2,
});

type Props = {
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onFit?: (ids: string[]) => void;
  style?: IndianBoundaryStyle;
  onStyleChange?: (style: Partial<IndianBoundaryStyle>) => void;
};

/** Local source-backed selection works without a geocoder or visible markers. */
export function IndianBoundaryPanel({
  selectedIds,
  onSelectionChange,
  onFit,
  style = defaultIndianBoundaryStyle(),
  onStyleChange,
}: Props) {
  const [query, setQuery] = useState('');
  const selected = new Set(selectedIds);
  const normalized = query.trim().toLocaleLowerCase();
  const visible = INDIAN_REGIONS.filter((region) =>
    [region.name, region.id, ...region.aliases].some((value) =>
      value.toLocaleLowerCase().includes(normalized),
    ),
  );
  return (
    <details className="indian-boundaries">
      <summary>
        Indian states & union territories{' '}
        <span>{selectedIds.length} selected</span>
      </summary>
      <div className="indian-boundary-body">
        <p className="hint">
          Select generalized region outlines independently of location markers.
          All 36 source regions are available; no search requests are made.
        </p>
        <label htmlFor="indian-region-filter">Filter Indian regions</label>
        <input
          id="indian-region-filter"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Gujarat, Maharashtra, IN-TN…"
          maxLength={120}
        />
        <div
          className="indian-region-list"
          role="group"
          aria-label="Indian administrative regions"
        >
          {visible.map((region) => (
            <label className="check" key={region.id}>
              <input
                type="checkbox"
                aria-label={region.name}
                checked={selected.has(region.id)}
                onChange={(event) =>
                  onSelectionChange(
                    event.target.checked
                      ? [...selectedIds, region.id]
                      : selectedIds.filter((id) => id !== region.id),
                  )
                }
              />
              <span>
                {region.name}
                <small>
                  {region.kind === 'union-territory'
                    ? 'Union territory'
                    : 'State'}{' '}
                  · {region.id}
                </small>
              </span>
            </label>
          ))}
          {visible.length === 0 && (
            <p role="status" className="hint">
              No matching Indian region.
            </p>
          )}
        </div>
        <div className="indian-boundary-actions">
          <button
            className="secondary"
            disabled={!selectedIds.length}
            onClick={() => onSelectionChange([])}
          >
            Clear Indian regions
          </button>
          {onFit && (
            <button
              className="secondary"
              disabled={!selectedIds.length}
              onClick={() => onFit(selectedIds)}
            >
              Fit selected regions
            </button>
          )}
        </div>
        {onStyleChange && (
          <details className="indian-region-style">
            <summary>Region appearance</summary>
            <label className="check">
              <input
                type="checkbox"
                checked={style.visible}
                onChange={(event) =>
                  onStyleChange({ visible: event.target.checked })
                }
              />
              Show Indian region boundaries
            </label>
            <div className="color-row">
              <label>
                Region fill color
                <input
                  type="color"
                  value={style.fillColor}
                  onChange={(event) =>
                    onStyleChange({ fillColor: event.target.value })
                  }
                />
              </label>
              <label>
                Region outline color
                <input
                  type="color"
                  value={style.outlineColor}
                  onChange={(event) =>
                    onStyleChange({ outlineColor: event.target.value })
                  }
                />
              </label>
            </div>
            <label>
              Region opacity
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={style.opacity}
                onChange={(event) =>
                  onStyleChange({ opacity: Number(event.target.value) })
                }
              />
            </label>
            <label>
              Region outline width
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={style.weight}
                onChange={(event) =>
                  onStyleChange({ weight: Number(event.target.value) })
                }
              />
            </label>
          </details>
        )}
        <p className="indian-boundary-notice">
          {INDIAN_BOUNDARY_NOTICE}{' '}
          <a
            href="https://www.naturalearthdata.com/about/terms-of-use/"
            target="_blank"
            rel="noreferrer"
          >
            Source & license
          </a>
        </p>
      </div>
    </details>
  );
}
