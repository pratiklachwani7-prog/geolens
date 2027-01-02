import type { Workspace } from '../domain/types';
import type { RailwayService } from '../features/railway/railway';
import { trainLabel } from '../features/railway/layers';
export function MapLegend({
  workspace: w,
  services,
  onChange,
}: {
  workspace: Workspace;
  services: RailwayService[];
  onChange: (workspace: Workspace) => void;
}) {
  return (
    <details className="map-menu legend-menu">
      <summary>Map layers</summary>
      <div role="group" aria-label="Map legend">
        <label className="check">
          <input
            type="checkbox"
            checked={w.settings.markers}
            onChange={(e) =>
              onChange({
                ...w,
                settings: {
                  ...w.settings,
                  markers: e.target.checked,
                  railwayStations:
                    w.settings.railwayStations ?? w.settings.markers,
                },
              })
            }
          />
          Place markers
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={w.settings.railwayStations ?? w.settings.markers}
            onChange={(e) =>
              onChange({
                ...w,
                settings: { ...w.settings, railwayStations: e.target.checked },
              })
            }
          />
          Station markers
        </label>
        <p className="legend-symbols">
          <span>▣ From</span>
          <span>● To</span>
          <span>• Stop</span>
          <span>◎ Shared</span>
        </p>
        {!!w.groups?.length && <h3>Groups</h3>}
        {w.groups?.map((g) => (
          <label className="check legend-row" key={g.id}>
            <input
              type="checkbox"
              aria-label={`Group ${g.name}`}
              checked={g.visible}
              onChange={(e) =>
                onChange({
                  ...w,
                  groups: w.groups?.map((item) =>
                    item.id === g.id
                      ? { ...item, visible: e.target.checked }
                      : item,
                  ),
                })
              }
            />
            <span
              className="legend-swatch"
              style={{ backgroundColor: g.color }}
            />
            <span>{g.name}</span>
          </label>
        ))}
        {!!w.railwayLayers?.length && <h3>Trains</h3>}
        {w.railwayLayers?.map((layer) => {
          const service = services.find(
            (s) =>
              s.serviceId === layer.serviceId &&
              s.provenance.datasetVersion === layer.catalogVersion,
          );
          const label = trainLabel(layer, services);
          const name = service
            ? `${service.train.number} ${service.train.name}`
            : label.name.includes(label.number)
              ? label.name
              : `${label.number} ${label.name}`;
          return (
            <label className="check legend-row" key={layer.id}>
              <input
                type="checkbox"
                aria-label={`Train ${name}`}
                checked={layer.visible}
                onChange={(e) =>
                  onChange({
                    ...w,
                    railwayLayers: w.railwayLayers?.map((item) =>
                      item.id === layer.id
                        ? { ...item, visible: e.target.checked }
                        : item,
                    ),
                  })
                }
              />
              <span
                className="legend-swatch"
                style={{ backgroundColor: layer.color }}
              />
              <span>
                {name}
                {!service && <small> · Load saved timetable</small>}
              </span>
            </label>
          );
        })}
        <label className="check">
          <input
            type="checkbox"
            checked={w.settings.boundaries}
            onChange={(e) =>
              onChange({
                ...w,
                settings: { ...w.settings, boundaries: e.target.checked },
              })
            }
          />
          Place boundary highlights
        </label>
        {w.exploration && (
          <label className="check">
            <input
              type="checkbox"
              checked={w.exploration.boundaryStyle.visible !== false}
              onChange={(e) =>
                onChange({
                  ...w,
                  exploration: {
                    ...w.exploration!,
                    boundaryStyle: {
                      ...w.exploration!.boundaryStyle,
                      visible: e.target.checked,
                    },
                  },
                })
              }
            />
            Selected region outlines
          </label>
        )}
        <p className="hint">
          Connections show approximate geography, not roads or railway tracks.
          Outlines are generalized, not legal boundaries. Labels and shapes
          distinguish shared locations; colors alone are not sufficient.
        </p>
      </div>
    </details>
  );
}
