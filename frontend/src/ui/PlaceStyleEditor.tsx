import type { Place, PlaceStyle } from '../domain/types';
import { DATA_COLORS } from '../domain/workspace';

export function PlaceStyleEditor({
  place,
  color,
  onChange,
}: {
  place: Place;
  color: string;
  onChange: (id: string, style: PlaceStyle) => void;
}) {
  const style = place.style ?? { color };
  const change = (value: Partial<PlaceStyle>) =>
    onChange(place.id, { ...style, ...value });
  return (
    <fieldset
      className="place-style-editor"
      aria-label={`Marker style for ${place.name}`}
    >
      <legend>Marker style</legend>
      <label>
        Marker color
        <input
          type="color"
          value={style.color}
          onChange={(e) => change({ color: e.target.value })}
        />
      </label>
      <div
        className="group-color-presets"
        role="group"
        aria-label="Marker color presets"
      >
        {DATA_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Use marker color ${color}`}
            aria-pressed={style.color === color}
            style={{ backgroundColor: color }}
            onClick={() => change({ color })}
          />
        ))}
      </div>
      <label>
        Marker shape
        <select
          value={style.shape ?? 'pin'}
          onChange={(e) =>
            change({ shape: e.target.value as PlaceStyle['shape'] })
          }
        >
          <option value="pin">Place pin</option>
          <option value="circle">Circle</option>
          <option value="square">Square</option>
          <option value="diamond">Diamond</option>
        </select>
      </label>
      <label>
        Marker size
        <select
          value={style.size ?? 30}
          onChange={(e) => change({ size: Number(e.target.value) })}
        >
          <option value="24">Small</option>
          <option value="30">Medium</option>
          <option value="40">Large</option>
          <option value="48">Extra large</option>
        </select>
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={style.labels !== false}
          onChange={(e) => change({ labels: e.target.checked })}
        />
        Show label
      </label>
      <label>
        Custom label
        <input
          maxLength={80}
          value={style.label ?? ''}
          placeholder={place.name}
          onChange={(e) => change({ label: e.target.value })}
        />
      </label>
      <p className="hint">
        Visible groups supply marker colors. Your individual style returns when
        those memberships are hidden or removed. Global labels can hide every
        label.
      </p>
    </fieldset>
  );
}
