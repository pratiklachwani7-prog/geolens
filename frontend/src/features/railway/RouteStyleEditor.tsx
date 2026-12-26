import type { RailwayLayer, RouteStyle } from '../../domain/types';
export function RouteStyleEditor({
  layer,
  onChange,
}: {
  layer: RailwayLayer;
  onChange: (style: RouteStyle) => void;
}) {
  const style = layer.routeStyle ?? {
    pattern: 'dashed',
    width: 3,
    opacity: 0.85,
    casing: false,
  };
  const update = (changes: Partial<RouteStyle>) =>
    onChange({ ...style, ...changes });
  return (
    <section className="route-style-editor" aria-label="Route style">
      <div className="route-patterns" role="group" aria-label="Route patterns">
        {(
          [
            ['solid', 'Solid', ''],
            ['dashed', 'Dashed', '10 6'],
            ['dotted', 'Dotted', '1 6'],
            ['dash-dot', 'Dash-dot', '12 5 2 5'],
          ] as const
        ).map(([pattern, name, dash]) => (
          <button
            key={pattern}
            aria-label={`Route pattern ${name}`}
            aria-pressed={style.pattern === pattern}
            onClick={() => update({ pattern })}
          >
            <svg viewBox="0 0 80 16" aria-hidden="true">
              <path
                d="M4 8h72"
                stroke={layer.color}
                strokeWidth="3"
                strokeDasharray={dash}
                strokeLinecap="round"
              />
            </svg>
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="route-presets" role="group" aria-label="Route presets">
        <button
          className="secondary"
          onClick={() =>
            onChange({
              pattern: 'solid',
              width: 3,
              opacity: 0.85,
              casing: false,
            })
          }
        >
          Quiet
        </button>
        <button
          className="secondary"
          onClick={() =>
            onChange({ pattern: 'dashed', width: 5, opacity: 1, casing: true })
          }
        >
          Emphasis
        </button>
      </div>
      <details className="provider-details">
        <summary>Advanced route style</summary>
        <label>
          Route thickness
          <input
            type="number"
            min="1"
            max="10"
            step="1"
            value={style.width}
            onChange={(e) => {
              const width = e.target.valueAsNumber;
              if (width >= 1 && width <= 10) update({ width });
            }}
          />
        </label>
        <label>
          Route opacity
          <input
            type="number"
            min="0.15"
            max="1"
            step="0.05"
            value={style.opacity}
            onChange={(e) => {
              const opacity = e.target.valueAsNumber;
              if (opacity >= 0.15 && opacity <= 1) update({ opacity });
            }}
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={style.casing}
            onChange={(e) => update({ casing: e.target.checked })}
          />
          Route outline
        </label>
      </details>
      <p className="hint">
        Line styling does not change accuracy. Connections remain approximate.
      </p>
    </section>
  );
}
