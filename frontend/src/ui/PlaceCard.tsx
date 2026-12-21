import { memo } from 'react';
import type { Place } from '../domain/types';

type Props = {
  place: Place;
  index: number;
  last: boolean;
  selected: boolean;
  color: string;
  onSelect: (id: string) => void;
  onFocus: (id: string) => void;
  onMove: (id: string, delta: number) => void;
  onEdit: (place: Place) => void;
  onRemove: (id: string) => void;
  onToggleBulk?: (id: string) => void;
  checked?: boolean;
  memberships?: string;
};

/** Stable callbacks keep large lists from rebuilding every card on map/style updates. */
export const PlaceCard = memo(function PlaceCard({
  place: p,
  index: i,
  last,
  selected,
  color,
  onSelect,
  onFocus,
  onMove,
  onEdit,
  onRemove,
  onToggleBulk,
  checked,
  memberships,
}: Props) {
  return (
    <li
      data-testid="location-card"
      data-location-id={p.id}
      className={selected ? 'active' : ''}
    >
      <div className="place-main">
        {onToggleBulk && (
          <label className="check">
            <input
              type="checkbox"
              aria-label={`Select ${p.name} for grouping`}
              checked={checked ?? false}
              onChange={() => onToggleBulk(p.id)}
            />
            <span className="sr-only">Group selection</span>
          </label>
        )}
        <span className="place-number" style={{ backgroundColor: color }}>
          {i + 1}
        </span>
        <button
          className="place-select"
          onClick={() => onSelect(p.id)}
          aria-pressed={selected}
        >
          <strong>{p.name}</strong>
          <span>
            {p.kind} · {p.admin || 'Details unavailable'}
          </span>
          {memberships && (
            <span className="membership-label">Groups: {memberships}</span>
          )}
        </button>
        <button
          className="secondary"
          aria-label={`Focus ${p.name}`}
          onClick={() => onFocus(p.id)}
        >
          Focus
        </button>
      </div>
      <details className="place-more">
        <summary aria-label={`Actions and coordinates for ${p.name}`}>
          Actions and coordinates
        </summary>
        <small className="place-coordinates">
          {p.lat.toFixed(5)}°, {p.lon.toFixed(5)}°
        </small>
        <div className="place-actions">
          <button
            className="drag-place"
            data-drag-id={p.id}
            aria-label={`Drag ${p.name} to reorder`}
            title="Drag within this page. Move buttons also work with a keyboard."
          >
            ⠿
          </button>
          <button
            aria-label={`Move ${p.name} up`}
            disabled={i === 0}
            onClick={() => onMove(p.id, -1)}
          >
            ↑
          </button>
          <button
            aria-label={`Move ${p.name} down`}
            disabled={last}
            onClick={() => onMove(p.id, 1)}
          >
            ↓
          </button>
          {p.custom && (
            <button aria-label={`Edit ${p.name}`} onClick={() => onEdit(p)}>
              Edit
            </button>
          )}
          <button
            className="remove"
            aria-label={`Remove ${p.name}`}
            onClick={() => onRemove(p.id)}
          >
            Remove
          </button>
        </div>
      </details>
    </li>
  );
});
