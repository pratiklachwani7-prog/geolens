import { useRef, useState } from 'react';
import type { createGeocoder } from '../../providers/photon';
import type { Workspace, RailwayLayer } from '../../domain/types';
import type { RailwayService } from './railway';
import { stationChoices } from './provider';
import type { RailwayMatch } from './provider';
import { RealRailwaySearch } from './RealRailwaySearch';
import { RailwaySchedule } from './RailwaySchedule';
import { RouteStyleEditor } from './RouteStyleEditor';
import { StationStyleEditor } from './StationStyleEditor';
import {
  addTrainLayer,
  updateTrainLayer,
  removeTrainLayer,
  trainMetrics,
  compareTrains,
  resolveTrain,
  trainLabel,
} from './layers';

type Props = {
  geocode: ReturnType<typeof createGeocoder>;
  active?: boolean;
  managementOnly?: boolean;
  workspace: Workspace;
  onChange: (w: Workspace) => void;
  services: RailwayService[];
  onFit: (bounds: [number, number, number, number]) => void;
  selectedStationId: string | null;
  onStation: (id: string) => void;
  onRealService: (service: RailwayService) => void;
  onPreview?: (match: RailwayMatch | null) => void;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onManage: () => void;
  /** Set when styling was opened from a journey in Trains. */
  onReturn?: () => void;
};
export default function RailwayPanel(props: Props) {
  const { workspace, services } = props;
  const [status, setStatus] = useState(''),
    [compareIds, setCompareIds] = useState<string[]>([]);
  const selected = props.selectedLayerId,
    setSelected = props.onSelectLayer;
  const list = useRef<HTMLDivElement>(null);
  /** Return keyboard and scroll position to the row that was open. */
  function showList(id?: string) {
    setSelected(null);
    requestAnimationFrame(() => {
      const row =
        id && list.current?.querySelector<HTMLElement>(`[data-layer="${id}"]`);
      (row || list.current)?.focus();
    });
  }
  function change(operation: () => Workspace) {
    try {
      props.onChange(operation());
      setStatus('');
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : 'Railway change failed.',
      );
    }
  }
  function add(match: RailwayMatch) {
    change(() => {
      const next = addTrainLayer(workspace, match),
        layer = next.railwayLayers!.at(-1)!;
      const extent = trainMetrics(layer, services)?.extent;
      if (extent) props.onFit(extent.bounds);
      return next;
    });
  }
  const stations = stationChoices(services),
    layers = workspace.railwayLayers ?? [],
    active = layers.find((l) => l.id === selected);
  const selectedStation = stations.find(
    (s) =>
      `rail:${s.id}` === props.selectedStationId ||
      s.id === props.selectedStationId,
  );
  const compared = compareTrains(
    layers.filter((l) => compareIds.includes(l.id)),
    services,
  );
  return (
    <section aria-label="Railway explorer">
      {!props.managementOnly && (
        <RealRailwaySearch
          geocode={props.geocode}
          services={services}
          active={props.active}
          workspace={workspace}
          onService={props.onRealService}
          onAdd={add}
          onStyle={(id) => {
            setSelected(id);
            props.onManage();
          }}
          onFocus={(id) => {
            const layer = workspace.railwayLayers?.find((l) => l.id === id);
            const extent = layer && trainMetrics(layer, services)?.extent;
            if (extent) props.onFit(extent.bounds);
          }}
          onRemove={(id) => {
            change(() => removeTrainLayer(workspace, id));
            if (selected === id) setSelected(null);
          }}
          onPreview={(match) => props.onPreview?.(match)}
        />
      )}
      {props.managementOnly && layers.some((l) => l.providerId === 'loko') && (
        <p className="rail-source-credit">
          <a href="https://loko.devh.in" target="_blank" rel="noreferrer">
            Train data by Loko
          </a>
        </p>
      )}
      {props.managementOnly && layers.length > 0 && (
        <div ref={list} tabIndex={-1} className="rail-layers">
          {!active && (
            <button
              className="secondary"
              onClick={() => {
                const extent = compareTrains(
                  layers.filter((l) => l.visible),
                  services,
                ).combinedExtent;
                if (!extent) {
                  setStatus('No known visible train coordinates to fit.');
                  return;
                }
                props.onFit(extent.bounds);
              }}
            >
              Fit visible trains
            </button>
          )}
          {active && (
            <div className="inspector-back">
              {props.onReturn && (
                <button className="text-button" onClick={props.onReturn}>
                  ← Back to journey
                </button>
              )}
              <button
                className="text-button"
                onClick={() => showList(active.id)}
              >
                ← All train layers
              </button>
            </div>
          )}
          {!active && (
            <ul className="rail-layer-list">
              {layers.map((layer) => {
                const loaded = resolveTrain(layer, services),
                  label = trainLabel(layer, services),
                  name = `${label.name} ${label.number} · ${layer.fromSequence}–${layer.toSequence}`;
                return (
                  <li key={layer.id} className="train-layer-row">
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={layer.visible}
                        onChange={(e) =>
                          change(() =>
                            updateTrainLayer(workspace, layer.id, {
                              visible: e.target.checked,
                            }),
                          )
                        }
                      />
                      <span
                        className="group-swatch"
                        style={{ backgroundColor: layer.color }}
                        aria-hidden="true"
                      />
                      <span className="sr-only">{name}</span>
                    </label>
                    <button
                      className="layer-name"
                      data-layer={layer.id}
                      aria-label={`Select railway layer ${name}`}
                      onClick={() => setSelected(layer.id)}
                    >
                      <strong>{label.name}</strong>
                      <small>
                        {label.number} · Stops {layer.fromSequence}–
                        {layer.toSequence}
                        {layer.providerId === 'geolens-synthetic'
                          ? ' · Saved fictional reference'
                          : loaded
                            ? ' · Scheduled'
                            : ' · Timetable not loaded'}
                      </small>
                    </button>
                    <label
                      className="check compare-pick"
                      title={`Compare train ${name}`}
                    >
                      <input
                        type="checkbox"
                        checked={compareIds.includes(layer.id)}
                        onChange={(e) =>
                          setCompareIds((old) =>
                            e.target.checked
                              ? [...old, layer.id]
                              : old.filter((id) => id !== layer.id),
                          )
                        }
                      />
                      <span className="sr-only">Compare train {name}</span>
                      <span aria-hidden="true">Compare</span>
                    </label>
                    <button
                      className="text-button remove-layer"
                      aria-label={`Remove train ${name}`}
                      title={`Remove train ${name}`}
                      onClick={() => {
                        change(() => removeTrainLayer(workspace, layer.id));
                        showList();
                      }}
                    >
                      <span aria-hidden="true">×</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {active && (
            <TrainDetails
              key={active.id}
              layer={active}
              services={services}
              onChange={(changes) =>
                change(() => updateTrainLayer(workspace, active.id, changes))
              }
              onRemove={() => {
                change(() => removeTrainLayer(workspace, active.id));
                showList();
              }}
              onFit={props.onFit}
              onStation={props.onStation}
            />
          )}
        </div>
      )}
      {props.managementOnly &&
        compareIds.filter((id) => layers.some((l) => l.id === id)).length >=
          2 && (
          <details open>
            <summary>Train comparison</summary>
            {!compared.complete && (
              <p role="status">
                Station comparison unavailable:{' '}
                {compared.unavailableLayerIds.length} selected railway
                references could not be resolved. Known service metrics remain
                below.
              </p>
            )}
            {compared.complete && (
              <p>
                Common scheduled station IDs:{' '}
                {compared.commonStationIds.join(', ') || 'none'}. Different
                station IDs: {compared.differentStationIds.join(', ') || 'none'}
                . {compared.trackReason}
              </p>
            )}
            <ul>
              {compared.services.map((m, i) => (
                <li key={`${m.service.serviceId}:${i}`}>
                  {m.service.train.name}: {m.stopCount} stop occurrences /{' '}
                  {m.uniqueStations} unique stations; scheduled duration{' '}
                  {m.durationMinutes ?? 'unknown'}min; scheduled distance{' '}
                  {m.scheduledDistanceKm ?? 'unknown'}km; known L2 straight-line
                  sum {m.knownStraightLineKm.toFixed(3)}km
                  {m.missingCoordinates
                    ? ' (partial, missing coordinates)'
                    : ''}
                  . Extent W/S/E/N:{' '}
                  {m.extent?.bounds.map((n) => n.toFixed(4)).join(', ') ??
                    'unavailable'}
                  .
                </li>
              ))}
            </ul>
            <p>
              Combined known geographical extent W/S/E/N:{' '}
              {compared.combinedExtent?.bounds
                .map((n) => n.toFixed(4))
                .join(', ') ?? 'unavailable'}
              .
            </p>
          </details>
        )}
      {props.managementOnly && selectedStation && (
        <div
          role="region"
          aria-label="Selected railway station details"
          aria-live="polite"
        >
          <h3>
            {selectedStation.name} ({selectedStation.code})
          </h3>
          <p>
            Canonical ID: {selectedStation.id}.{' '}
            {selectedStation.id.startsWith('IR:')
              ? 'Loko scheduled'
              : 'SYNTHETIC'}{' '}
            station; coordinates{' '}
            {selectedStation.lat === null
              ? 'unavailable'
              : `${selectedStation.lat}, ${selectedStation.lon}`}
            . No live service claim.
          </p>
        </div>
      )}
      {status && <p role="status">{status}</p>}
    </section>
  );
}

function TrainDetails({
  layer,
  services,
  onChange,
  onRemove,
  onFit,
  onStation,
}: {
  layer: RailwayLayer;
  services: RailwayService[];
  onChange: (
    changes: Partial<
      Pick<
        RailwayLayer,
        'color' | 'accuracyLevel' | 'routeStyle' | 'stationStyle'
      >
    >,
  ) => void;
  onRemove: () => void;
  onFit: Props['onFit'];
  onStation: (id: string) => void;
}) {
  const metrics = trainMetrics(layer, services);
  return (
    <div aria-label="Selected train controls" className="train-inspector">
      <h3>{trainLabel(layer, services).name}</h3>
      <div className="train-style-controls">
        <label>
          Selected train color
          <input
            type="color"
            value={layer.color}
            onChange={(e) => onChange({ color: e.target.value })}
          />
        </label>
        <label>
          Selected train route accuracy
          <select
            value={layer.accuracyLevel}
            onChange={(e) =>
              onChange({ accuracyLevel: Number(e.target.value) as 1 | 2 })
            }
          >
            <option value="1">Stations only</option>
            <option value="2">Approximate connections</option>
          </select>
        </label>
      </div>
      <RouteStyleEditor
        layer={layer}
        onChange={(routeStyle) => onChange({ routeStyle })}
      />
      <StationStyleEditor
        layer={layer}
        onChange={(stationStyle) => onChange({ stationStyle })}
      />
      <div className="property-actions">
        <button
          className="secondary"
          disabled={!metrics?.extent}
          onClick={() => metrics?.extent && onFit(metrics.extent.bounds)}
        >
          Fit selected train
        </button>
        <button className="text-button" onClick={onRemove}>
          Remove selected train
        </button>
      </div>
      {!metrics ? (
        <p role="status">
          Timetable not loaded. Load this train in Trains to show its route. Its
          style is kept.
        </p>
      ) : (
        <>
          {metrics.missingCoordinates > 0 && (
            <p role="status">
              {metrics.missingCoordinates} stop occurrences lack coordinates;
              gaps are not connected.
            </p>
          )}
          <RailwaySchedule
            match={{
              service: metrics.service,
              fromSequence: layer.fromSequence,
              toSequence: layer.toSequence,
              ...(layer.journeyDate ? { journeyDate: layer.journeyDate } : {}),
            }}
            onStation={onStation}
          />
        </>
      )}
    </div>
  );
}
