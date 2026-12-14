import { useState } from 'react';
import type { Place, Point } from '../domain/types';
import { validateCoordinates } from '../domain/spatial';

export function CoordinatesForm({
  editing,
  onSubmit,
  onCancel,
  onDrop,
  pinMode,
}: {
  editing: Place | null;
  onSubmit: (point: Point, name: string) => boolean;
  onCancel: () => void;
  onDrop: () => void;
  pinMode: boolean;
}) {
  const [name, setName] = useState(editing?.name ?? ''),
    [latitude, setLatitude] = useState(editing ? String(editing.lat) : ''),
    [longitude, setLongitude] = useState(editing ? String(editing.lon) : ''),
    [error, setError] = useState('');
  return (
    <div className="coordinates-panel">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const point = validateCoordinates(latitude, longitude);
          if (!point) {
            setError(
              'Enter decimal latitude from −90 to 90 and longitude from −180 to 180.',
            );
            return;
          }
          if (!name.trim()) {
            setError('Give this point a name.');
            return;
          }
          if (onSubmit(point, name.trim())) {
            setError('');
            if (!editing) {
              setName('');
              setLatitude('');
              setLongitude('');
            }
          } else setError('A location already exists at these coordinates.');
        }}
      >
        <label htmlFor="point-name">Point name</label>
        <input
          id="point-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
          placeholder="A place that matters"
        />
        <div className="coordinate-row">
          <label>
            Latitude
            <input
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              inputMode="decimal"
              placeholder="23.0225"
              aria-describedby="coordinate-help"
            />
          </label>
          <label>
            Longitude
            <input
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              inputMode="decimal"
              placeholder="72.5714"
              aria-describedby="coordinate-help"
            />
          </label>
        </div>
        <p id="coordinate-help" className="hint">
          Decimal degrees, latitude first. Coordinates stay in this browser.
        </p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary wide" type="submit">
          {editing ? 'Save point' : 'Add point'}
        </button>
        {editing && (
          <button type="button" className="text-button" onClick={onCancel}>
            Cancel editing
          </button>
        )}
      </form>
      <div className="pin-help">
        <strong>Or choose a point on the map</strong>
        <p>
          Enable the pin tool, then click or tap the map once. Use the
          coordinate form as a keyboard alternative.
        </p>
        <button
          className={pinMode ? 'primary wide' : 'secondary wide'}
          aria-pressed={pinMode}
          onClick={onDrop}
        >
          {pinMode ? 'Cancel pin placement' : 'Drop a pin'}
        </button>
      </div>
    </div>
  );
}
