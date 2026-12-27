import { memo, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Place, PlaceStyle } from '../domain/types';
import { PlaceStyleEditor } from './PlaceStyleEditor';
import { useEntityChoice } from './useEntitySelection';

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
  onStyle: (id: string, style: PlaceStyle) => void;
  onToggleBulk?: (id: string) => void;
  checked?: boolean;
  memberships?: string;
  groups?: readonly { id: string; name: string }[];
  onAssign?: (placeId: string, groupId: string, move: boolean) => boolean;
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
  onStyle,
  groups,
  onAssign,
}: Props) {
  const [styling, setStyling] = useState(false);
  const [groupTarget, setGroupTarget] = useEntityChoice(groups);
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
          className="place-style-swatch secondary"
          aria-label={`Style ${p.name}`}
          aria-expanded={styling}
          style={{ '--swatch-color': color } as CSSProperties}
          onClick={() => setStyling((value) => !value)}
        >
          <span aria-hidden="true" />
        </button>
        <button
          className="secondary place-focus"
          aria-label={`Focus ${p.name}`}
          onClick={() => onFocus(p.id)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="5" />
            <path d="M12 2v5m0 10v5M2 12h5m10 0h5" />
          </svg>
        </button>
      </div>
      {styling && (
        <PlaceStyleEditor place={p} color={color} onChange={onStyle} />
      )}
      <details className="place-more">
        <summary aria-label={`Actions and coordinates for ${p.name}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="5" cy="12" r="1" />
            <circle cx="12" cy="12" r="1" />
            <circle cx="19" cy="12" r="1" />
          </svg>
        </summary>
        <small className="place-coordinates">
          {p.lat.toFixed(5)}°, {p.lon.toFixed(5)}°
        </small>
        {!!groups?.length && onAssign && (
          <div className="place-group-actions">
            <label>
              Group for {p.name}
              <select
                value={groupTarget ?? ''}
                onChange={(event) => setGroupTarget(event.target.value || null)}
              >
                <option value="">Choose group</option>
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="property-actions">
              <button
                disabled={!groupTarget}
                aria-label={`Add ${p.name} to group`}
                onClick={() => {
                  if (groupTarget && onAssign(p.id, groupTarget, false))
                    setGroupTarget(null);
                }}
              >
                Add
              </button>
              <button
                disabled={!groupTarget}
                aria-label={`Move ${p.name} to group`}
                onClick={() => {
                  if (groupTarget && onAssign(p.id, groupTarget, true))
                    setGroupTarget(null);
                }}
              >
                Move
              </button>
            </div>
            <small>Add keeps other groups. Move replaces memberships.</small>
          </div>
        )}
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
