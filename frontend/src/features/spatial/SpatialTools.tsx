import { useMemo } from 'react';
import type { ExplorationSettings, Place, Point } from '../../domain/types';
import {
  MAX_MEASUREMENT_POINTS,
  MAX_RADIUS_KM,
  MAX_SPATIAL_POINTS,
  spatialSummary,
} from './analysis';
import { measurePolyline, radiusMembers } from './measurements';
import { polygonArea } from './polygon';

export type SpatialToolsProps = {
  places: Place[];
  selectedId: string | null;
  radius: ExplorationSettings['radius'];
  onRadiusChange: (radius: ExplorationSettings['radius']) => void;
  measuring: boolean;
  onMeasuringChange: (measuring: boolean) => void;
  measured: Point[];
  onClearMeasurements: () => void;
};

const km = (value: number) =>
  `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} km`;

/** Presentation only: the owner retains workspace settings and map-click state. */
export function SpatialTools({
  places,
  selectedId,
  radius,
  onRadiusChange,
  measuring,
  onMeasuringChange,
  measured,
  onClearMeasurements,
}: SpatialToolsProps) {
  const analysis = useMemo(() => {
    try {
      return { summary: spatialSummary(places), error: '' };
    } catch (error) {
      return {
        summary: null,
        error: error instanceof Error ? error.message : 'Analysis unavailable.',
      };
    }
  }, [places]);
  const area = useMemo(() => polygonArea(places), [places]);
  const measurement = useMemo(() => {
    try {
      return { result: measurePolyline(measured), error: '' };
    } catch (error) {
      return {
        result: null,
        error:
          error instanceof Error ? error.message : 'Measurement unavailable.',
      };
    }
  }, [measured]);
  const center = places.find((place) => place.id === radius.centerId);
  const members = useMemo(() => {
    if (!center) return { indices: [], error: '' };
    try {
      return { indices: radiusMembers(places, center, radius.km), error: '' };
    } catch (error) {
      return {
        indices: [],
        error: error instanceof Error ? error.message : 'Radius unavailable.',
      };
    }
  }, [places, center, radius.km]);
  const { summary } = analysis;
  const label = (index: number) =>
    places[index]?.name || `Location ${index + 1}`;
  const selectedExists = places.some((place) => place.id === selectedId);
  return (
    <details className="appearance">
      <summary>Spatial tools</summary>
      <div className="appearance-body">
        <p className="hint">
          Spherical geographic estimates using mean Earth radius. Distances are
          not road or travel routes.
        </p>
        <h3>Workspace overview</h3>
        {analysis.error && (
          <p className="notice">
            {analysis.error} Radius and click measurements remain separate.
          </p>
        )}
        {!places.length && (
          <p className="hint">
            Add locations to compare their distances and geographic extent.
          </p>
        )}
        {summary?.closest && (
          <p>
            Closest: {label(summary.closest.indices[0])} ↔{' '}
            {label(summary.closest.indices[1])}, {km(summary.closest.km)}.
          </p>
        )}
        {summary?.farthest && (
          <p>
            Farthest: {label(summary.farthest.indices[0])} ↔{' '}
            {label(summary.farthest.indices[1])}, {km(summary.farthest.km)}.
          </p>
        )}
        {summary?.extremes && (
          <dl>
            <dt>North / south</dt>
            <dd>
              {label(summary.extremes.north)} / {label(summary.extremes.south)}
            </dd>
            <dt>West / east</dt>
            <dd>
              {label(summary.extremes.west)} / {label(summary.extremes.east)}
            </dd>
          </dl>
        )}
        {summary?.center && (
          <p>
            Extent midpoint: {summary.center.lat.toFixed(4)}°,{' '}
            {summary.center.lon.toFixed(4)}°.
          </p>
        )}
        {summary?.extent && (
          <p className="hint">
            Latitude {summary.extent.south.toFixed(3)}° to{' '}
            {summary.extent.north.toFixed(3)}°; longitude span{' '}
            {summary.extent.longitudeSpan.toFixed(3)}°
            {summary.extent.crossesDateline ? ' across the dateline' : ''}.
            East/west use the smallest longitude frame; midpoint is not a
            population or area centroid.
          </p>
        )}
        {places.length >= 3 && (
          <p>
            {area.areaKm2 === null
              ? `Outline area unavailable: ${area.reason}`
              : `Ordered outline area: ${area.areaKm2.toLocaleString(undefined, { maximumFractionDigits: 2 })} km² (great-circle edges).`}
          </p>
        )}
        <p className="hint">
          Pairs and polygon checks support up to {MAX_SPATIAL_POINTS} locations.
          Area follows the supplied workspace order, not a boundary dataset or
          convex hull.
        </p>
        <h3>Radius</h3>
        <label>
          Radius center
          <select
            aria-label="Radius center"
            value={center?.id ?? ''}
            onChange={(event) =>
              onRadiusChange({
                ...radius,
                centerId: event.target.value || null,
              })
            }
          >
            <option value="">Choose a center</option>
            {places.map((place) => (
              <option key={place.id} value={place.id}>
                {place.name}
              </option>
            ))}
          </select>
        </label>
        <button
          className="secondary"
          disabled={!selectedExists}
          onClick={() => onRadiusChange({ ...radius, centerId: selectedId })}
        >
          Use selected location as center
        </button>
        <label>
          Radius (km)
          <input
            type="number"
            min="0.1"
            max={MAX_RADIUS_KM}
            step="any"
            value={radius.km}
            onChange={(event) => {
              if (!event.target.value.trim()) return;
              const value = Number(event.target.value);
              if (
                Number.isFinite(value) &&
                value >= 0.1 &&
                value <= MAX_RADIUS_KM
              )
                onRadiusChange({ ...radius, km: value });
            }}
          />
        </label>
        <div className="map-actions" role="group" aria-label="Radius presets">
          {[1, 5, 10, 25, 50, 100].map((value) => (
            <button
              key={value}
              className="secondary"
              aria-label={`Radius ${value} km`}
              aria-pressed={radius.km === value}
              onClick={() => onRadiusChange({ ...radius, km: value })}
            >
              {value} km
            </button>
          ))}
        </div>
        <label>
          <input
            type="checkbox"
            checked={radius.visible}
            disabled={!center}
            onChange={(event) =>
              onRadiusChange({ ...radius, visible: event.target.checked })
            }
          />
          Show radius circle
        </label>
        <label>
          Radius color
          <input
            type="color"
            value={radius.color}
            onChange={(event) =>
              onRadiusChange({ ...radius, color: event.target.value })
            }
          />
        </label>
        {members.error && <p className="notice">{members.error}</p>}
        {center && !members.error && (
          <p>
            {members.indices.length} of {places.length} locations within{' '}
            {km(radius.km)} of {center.name}, including the center.
          </p>
        )}
        <p className="hint">
          Membership uses great-circle distance; the displayed circle is
          sampled. Very large or polar circles show an outline without fill
          because map projection can distort their enclosed area.
        </p>
        <h3>Map click measurement</h3>
        <label>
          <input
            type="checkbox"
            checked={measuring}
            onChange={(event) => onMeasuringChange(event.target.checked)}
          />
          Measure with map clicks
        </label>
        <p className="hint">
          When enabled, map clicks append an open geographic path. At most{' '}
          {MAX_MEASUREMENT_POINTS} clicks; no route or polygon is implied.
        </p>
        <p>
          {measured.length} clicks
          {measurement.result ? `; total ${km(measurement.result.km)}` : ''}.
        </p>
        {measurement.error && <p className="notice">{measurement.error}</p>}
        {!!measurement.result?.segments.length && (
          <ol aria-label="Latest measurement segments">
            {measurement.result.segments.slice(-5).map((segment) => (
              <li key={segment.to}>
                Click {segment.from + 1} → {segment.to + 1}: {km(segment.km)};{' '}
                {segment.bearing === null
                  ? 'bearing undefined'
                  : `initial bearing ${segment.bearing.toFixed(1)}°`}
                .
              </li>
            ))}
          </ol>
        )}
        <button
          className="secondary"
          disabled={!measured.length}
          onClick={onClearMeasurements}
        >
          Clear measurements
        </button>
      </div>
    </details>
  );
}
