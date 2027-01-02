import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Place, Workspace } from '../domain/types';
import { bearing, compass, distanceKm } from '../domain/spatial';
import { groupPoints, visiblePlaces } from '../features/groups/groups';
import { groupSummary } from '../features/groups/comparison';
import { GroupComparison } from '../features/groups/GroupComparison';
import { SpatialInfo, formatDistance } from './SpatialInfo';
import { useEntityChoice } from './useEntitySelection';

export function MeasurePanel({
  workspace,
  units,
  children,
}: {
  workspace: Workspace;
  units: 'km' | 'mi';
  children: (places: Place[]) => ReactNode;
}) {
  const [view, setView] = useState<'distances' | 'shape' | 'tools' | 'groups'>(
    'distances',
  );
  const [scope, setScope] = useEntityChoice(workspace.groups);
  const [fromId, setFromId] = useState(''),
    [toId, setToId] = useState('');
  const [shapeMode, setShapeMode] = useState<'shape' | 'hull'>('shape');
  const group = workspace.groups?.find((g) => g.id === scope);
  const points = useMemo(
    () =>
      group
        ? groupPoints(
            { places: workspace.places, groups: workspace.groups },
            group.id,
          )
        : visiblePlaces({ places: workspace.places, groups: workspace.groups }),
    [workspace.places, workspace.groups, group],
  );
  const from = points.find((p) => p.id === fromId) ?? points[0],
    to = points.find((p) => p.id === toId) ?? points[1];
  const pair =
    from && to && from.id !== to.id
      ? { km: distanceKm(from, to), bearing: bearing(from, to) }
      : null;
  const shape = useMemo(
    () => (view === 'shape' ? groupSummary(points, shapeMode) : null),
    [points, shapeMode, view],
  );
  const display = (km: number) =>
    units === 'km'
      ? formatDistance(km)
      : new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(
          km / 1.609344,
        ) + ' mi';
  return (
    <section className="measure-panel" aria-label="Geographical measurement">
      <p className="measurement-disclaimer">
        Straight lines over the map, not travel distance.
      </p>
      <div
        className="entry-tabs measurement-tabs"
        role="group"
        aria-label="Measurement task"
      >
        {(['distances', 'shape', 'tools', 'groups'] as const).map((task) => (
          <button
            key={task}
            aria-pressed={view === task}
            onClick={() => setView(task)}
          >
            {task === 'distances'
              ? 'Distances'
              : task === 'shape'
                ? 'Area & shape'
                : task === 'tools'
                  ? 'Map tools'
                  : 'Groups'}
          </button>
        ))}
      </div>
      {view !== 'groups' && (
        <label>
          Places to measure
          <select
            aria-label="Places to measure"
            value={group?.id ?? 'all'}
            onChange={(e) =>
              setScope(e.target.value === 'all' ? null : e.target.value)
            }
          >
            <option value="all">All visible places</option>
            {workspace.groups?.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
                {g.visible ? '' : ' · hidden on map'}
              </option>
            ))}
          </select>
        </label>
      )}
      {view === 'distances' && (
        <>
          <h2>Between two places</h2>
          {points.length < 2 ? (
            <p className="hint">
              Add at least two places, or choose a group with two members.
            </p>
          ) : (
            <>
              <div className="measurement-pair">
                <label>
                  From
                  <select
                    aria-label="Measure from"
                    value={from?.id ?? ''}
                    onChange={(e) => setFromId(e.target.value)}
                  >
                    {points.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  To
                  <select
                    aria-label="Measure to"
                    value={to?.id ?? ''}
                    onChange={(e) => setToId(e.target.value)}
                  >
                    {points.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="measurement-answer">
                <span>Straight-line distance</span>
                <strong aria-label="Distance between chosen places">
                  {pair ? display(pair.km) : 'Choose two different places'}
                </strong>
                {pair && (
                  <small>
                    Direction at the start:{' '}
                    {pair.bearing === null
                      ? 'none, the places are opposite or the same'
                      : `${compass(pair.bearing)} (${pair.bearing.toFixed(1)}° from north)`}
                  </small>
                )}
              </div>
            </>
          )}
          <SpatialInfo
            places={points}
            mode={group?.mode ?? workspace.settings.mode}
            units={units}
          />
        </>
      )}
      {view === 'shape' && (
        <>
          <h2>Area and perimeter</h2>
          <p className="hint">Measuring does not change your map.</p>
          <label>
            Shape to measure
            <select
              value={shapeMode}
              onChange={(e) => setShapeMode(e.target.value as 'shape' | 'hull')}
            >
              <option value="shape">Join places in list order</option>
              <option value="hull">Outline around all places</option>
            </select>
          </label>
          <div className="measurement-answer">
            <span>Area</span>
            <strong>
              {shape?.area.areaKm2 === null || !shape
                ? 'Unavailable'
                : `${shape.area.areaKm2.toLocaleString('en', { maximumFractionDigits: 2 })} km²`}
            </strong>
            <small>
              {shape?.area.reason ?? 'An estimate, not a surveyed boundary.'}
            </small>
          </div>
          <div className="measurement-answer">
            <span>Perimeter</span>
            <strong>
              {shape && shape.count >= 3
                ? display(
                    shapeMode === 'hull'
                      ? shape.hullPerimeterKm
                      : shape.perimeterKm!,
                  )
                : 'Unavailable'}
            </strong>
          </div>
          {shape?.warning && (
            <p role="status" className="notice">
              {shape.warning}
            </p>
          )}
        </>
      )}
      {view === 'tools' && children(points)}
      {view === 'groups' && <GroupComparison workspace={workspace} />}
      <details className="measurement-method">
        <summary>How these estimates work</summary>
        <p>
          Distances are the shortest line over a round Earth, usually within
          about 0.5% of a survey-grade model. A road or railway is longer. Area
          needs at least three places and an outline that does not cross itself.
          Do not use these numbers for surveying.
        </p>
      </details>
    </section>
  );
}
