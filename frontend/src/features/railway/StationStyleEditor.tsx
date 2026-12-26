import type {
  RailwayLayer,
  StationStyle,
  StationSymbol,
} from '../../domain/types';
export const defaultStationStyle = (): StationStyle => ({
  visibility: 'auto',
  labels: 'auto',
  terminal: { shape: 'square', size: 24 },
  intermediate: { shape: 'circle', size: 8 },
  shared: { shape: 'ring', size: 14 },
});
export function StationStyleEditor({
  layer,
  onChange,
}: {
  layer: RailwayLayer;
  onChange: (style: StationStyle) => void;
}) {
  const style = layer.stationStyle ?? defaultStationStyle();
  const update = (changes: Partial<StationStyle>) =>
    onChange({ ...style, ...changes });
  return (
    <section className="station-style-editor" aria-label="Station style">
      <h4>Station markers</h4>
      <div className="route-presets" role="group" aria-label="Station presets">
        {(
          [
            ['Automatic', 'auto'],
            ['All stops', 'all'],
            ['Terminals', 'terminals'],
          ] as const
        ).map(([name, visibility]) => (
          <button
            className="secondary"
            key={visibility}
            aria-label={`Station preset ${name}`}
            aria-pressed={style.visibility === visibility}
            onClick={() => update({ visibility })}
          >
            {name}
          </button>
        ))}
      </div>
      <details className="provider-details">
        <summary>Advanced station style</summary>
        <label>
          Station labels
          <select
            value={style.labels}
            onChange={(e) =>
              update({ labels: e.target.value as StationStyle['labels'] })
            }
          >
            <option value="auto">Automatic</option>
            <option value="all">All visible stops</option>
            <option value="none">Hide labels</option>
          </select>
        </label>
        {(
          [
            ['terminal', 'Terminal'],
            ['intermediate', 'Intermediate'],
            ['shared', 'Shared'],
          ] as const
        ).map(([role, name]) => {
          const symbol = style[role];
          const change = (fields: Partial<StationSymbol>) =>
            update({ [role]: { ...symbol, ...fields } });
          return (
            <fieldset key={role}>
              <legend>{name} stations</legend>
              <label>
                {name} station shape
                <select
                  value={symbol.shape}
                  onChange={(e) =>
                    change({ shape: e.target.value as StationSymbol['shape'] })
                  }
                >
                  <option value="circle">Circle</option>
                  <option value="square">Square</option>
                  <option value="diamond">Diamond</option>
                  <option value="ring">Ring</option>
                </select>
              </label>
              <label>
                {name} station size
                <input
                  type="number"
                  min="6"
                  max="36"
                  value={symbol.size}
                  onChange={(e) => {
                    const size = e.target.valueAsNumber;
                    if (size >= 6 && size <= 36) change({ size });
                  }}
                />
              </label>
              <label>
                {name} station color
                <input
                  type="color"
                  value={symbol.color ?? layer.color}
                  onChange={(e) => change({ color: e.target.value })}
                />
              </label>
              {symbol.color && (
                <button
                  className="text-button"
                  onClick={() => {
                    const next = { ...symbol };
                    delete next.color;
                    update({ [role]: next });
                  }}
                >
                  Use route color for {name.toLowerCase()} stations
                </button>
              )}
            </fieldset>
          );
        })}
      </details>
      <p className="hint">
        Shared stations keep one marker. Visible routes combine colors and use
        the largest symbol. Major-stop classification is unavailable; it is not
        guessed.
      </p>
    </section>
  );
}
