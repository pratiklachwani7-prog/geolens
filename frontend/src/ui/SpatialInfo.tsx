import { useMemo, useState } from 'react';
import type { Place, Mode } from '../domain/types';
import {
  bearing,
  compass,
  distanceKm,
  MAX_PAIR_POINTS,
  visualization,
} from '../domain/spatial';

export const formatDistance = (n: number) =>
  new Intl.NumberFormat('en', { maximumFractionDigits: n < 10 ? 2 : 1 }).format(
    n,
  ) + ' km';
export function SpatialInfo({
  places,
  mode,
  units = 'km',
}: {
  places: Place[];
  mode: Mode;
  units?: 'km' | 'mi';
}) {
  const displayDistance = (n: number) =>
    units === 'mi'
      ? new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format(
          n / 1.609344,
        ) + ' mi'
      : formatDistance(n);
  const [legsOpen, setLegsOpen] = useState(false);
  const [pairsOpen, setPairsOpen] = useState(false);
  const legs = useMemo(
    () =>
      places.slice(1).map((p, i) => ({
        from: places[i],
        to: p,
        km: distanceKm(places[i], p),
        bearing: bearing(places[i], p),
      })),
    [places],
  );
  const shape = useMemo(() => visualization(places, mode), [places, mode]);
  const total = legs.reduce((n, l) => n + l.km, 0);
  const perimeter = shape.edges.reduce((n, [a, b]) => n + distanceKm(a, b), 0);
  const pairs = useMemo(() => {
    if (!pairsOpen || places.length > MAX_PAIR_POINTS) return [];
    return places.flatMap((a, i) =>
      places.slice(i + 1).map((b) => ({ a, b, km: distanceKm(a, b) })),
    );
  }, [places, pairsOpen]);
  return (
    <section className="spatial-info" aria-labelledby="spatial-heading">
      <div className="spatial-title">
        <div>
          <h2 id="spatial-heading">Distances in list order</h2>
        </div>
        <span className="distance-disclaimer">Steps follow your list</span>
      </div>
      <div className="metrics">
        <div>
          <span>Places</span>
          <strong>{places.length.toLocaleString()}</strong>
        </div>
        {places.length >= 1000 && (
          <p className="notice">
            Large map: hide labels if it feels slow. Joining every pair and the
            pair list work with up to 50 places.
          </p>
        )}
        <div>
          <span>Total distance</span>
          <strong>{displayDistance(total)}</strong>
        </div>
        <div>
          <span>
            {mode === 'hull' ? 'Outline length' : 'Length around the shape'}
          </span>
          <strong>
            {places.length >= 3 && (mode === 'shape' || mode === 'hull')
              ? displayDistance(perimeter)
              : '—'}
          </strong>
        </div>
      </div>
      {shape.warning && (
        <p className="notice" role="status">
          {shape.warning}
        </p>
      )}
      {legs.length > 0 && (
        <details onToggle={(e) => setLegsOpen(e.currentTarget.open)}>
          <summary>
            Each step <span>{legs.length} steps</span>
          </summary>
          {legsOpen && (
            <div className="table-scroll">
              <table>
                <caption className="sr-only">
                  Consecutive geographical distances and clockwise bearing from
                  north
                </caption>
                <thead>
                  <tr>
                    <th>From → To</th>
                    <th>Distance</th>
                    <th>Direction</th>
                  </tr>
                </thead>
                <tbody>
                  {legs.map((l) => (
                    <tr key={`${l.from.id}:${l.to.id}`}>
                      <td>
                        {l.from.name} → {l.to.name}
                      </td>
                      <td>{displayDistance(l.km)}</td>
                      <td>
                        {l.bearing === null
                          ? 'Undefined'
                          : `${compass(l.bearing)} (${l.bearing.toFixed(1)}°)`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </details>
      )}
      {places.length > 1 && (
        <details onToggle={(e) => setPairsOpen(e.currentTarget.open)}>
          <summary>
            Every pair{' '}
            <span>
              {places.length > MAX_PAIR_POINTS
                ? '50-point safeguard'
                : `${(places.length * (places.length - 1)) / 2} pairs`}
            </span>
          </summary>
          {pairsOpen &&
            (places.length > MAX_PAIR_POINTS ? (
              <p className="hint">
                Pairwise comparison is available for up to 50 places.
                Consecutive distances remain available.
              </p>
            ) : (
              <div className="table-scroll">
                <table>
                  <caption className="sr-only">
                    All pairs of selected places and their geographical distance
                  </caption>
                  <thead>
                    <tr>
                      <th>Places</th>
                      <th>Distance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pairs.map((p) => (
                      <tr key={`${p.a.id}:${p.b.id}`}>
                        <td>
                          {p.a.name} ↔ {p.b.name}
                        </td>
                        <td>{displayDistance(p.km)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
        </details>
      )}
    </section>
  );
}
