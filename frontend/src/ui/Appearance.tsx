import type { Settings } from '../domain/types';
import { defaultSettings } from '../domain/workspace';

export function Appearance({
  settings,
  onChange,
}: {
  settings: Settings;
  onChange: (s: Partial<Settings>) => void;
}) {
  return (
    <details className="appearance">
      <summary>Map appearance</summary>
      <div className="appearance-body">
        {(['markers', 'labels', 'boundaries', 'fill'] as const).map((key) => (
          <label className="check" key={key}>
            <input
              type="checkbox"
              checked={settings[key]}
              onChange={(e) => onChange({ [key]: e.target.checked })}
            />
            {
              {
                markers: 'Show markers',
                labels: 'Show place labels',
                boundaries: 'Show country boundaries',
                fill: 'Fill valid closed shapes',
              }[key]
            }
          </label>
        ))}
        <div className="color-row">
          <label>
            Marker color
            <input
              type="color"
              value={settings.markerColor}
              onChange={(e) => onChange({ markerColor: e.target.value })}
            />
          </label>
          <label>
            Line color
            <input
              type="color"
              value={settings.lineColor}
              onChange={(e) => onChange({ lineColor: e.target.value })}
            />
          </label>
        </div>
        <label>
          Line width{' '}
          <input
            type="range"
            min="1"
            max="8"
            value={settings.lineWidth}
            onChange={(e) => onChange({ lineWidth: Number(e.target.value) })}
          />
        </label>
        <label>
          Basemap
          <select
            value={settings.theme}
            onChange={(e) =>
              onChange({ theme: e.target.value as Settings['theme'] })
            }
          >
            <option value="standard">OpenStreetMap standard</option>
            <option value="grid">Local grid · no external tiles</option>
          </select>
        </label>
        <p className="hint">
          Country outlines are generalized. Indian states and union territories
          have a separate local layer below. Other unavailable regions retain
          markers.
        </p>
        <button
          className="secondary wide"
          onClick={() => onChange(defaultSettings())}
        >
          Reset visualization settings
        </button>
      </div>
    </details>
  );
}
