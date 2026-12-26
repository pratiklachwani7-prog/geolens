import L from 'leaflet';
import type { GeographicalLayer } from '../features/groups/groups';
import {
  geodesicLine,
  longitudeFrame,
  visualization,
  MAX_PAIR_POINTS,
} from '../domain/spatial';

export const TOTAL_LAYER_EDGE_BUDGET = 9000;
/** Stable keyed layers: a changed color/visibility never rebuilds unrelated geometry. */
export function createGroupLayers(map: L.Map, pane = 'overlayPane') {
  let lastCreationToken = 0;
  const entries = new Map<
    string,
    {
      signature: string;
      group: L.LayerGroup;
      renderer: L.SVG | undefined;
      warning: string;
    }
  >();
  const remove = (id: string) => {
    const entry = entries.get(id);
    entry?.group.remove();
    entry?.group.clearLayers();
    entry?.renderer?.remove();
    entries.delete(id);
  };
  return {
    update(layers: GeographicalLayer[], creationToken = 0) {
      const explicitCreation = creationToken !== lastCreationToken;
      lastCreationToken = creationToken;
      const ids = new Set(layers.map((l) => l.id)),
        warnings: string[] = [];
      for (const id of entries.keys()) if (!ids.has(id)) remove(id);
      let used = 0;
      for (const layer of layers) {
        const frame = longitudeFrame(layer.points),
          middle = layer.points.length
            ? groupMiddle(layer.points.map((p) => frame.unwrap(p.lon)))
            : 0;
        const offset = 360 * Math.round((map.getCenter().lng - middle) / 360);
        const signature = JSON.stringify([
          layer.points.map((p) => [p.id, p.lat, p.lon]),
          layer.mode,
          layer.color,
          layer.width,
          layer.opacity,
          layer.fill,
          layer.dashed,
          layer.dashPattern,
          layer.lineOpacity,
          layer.casing,
          offset,
          layer.id === '__ungrouped__' ? creationToken : 0,
        ]);
        const estimate =
          layer.mode === 'all'
            ? layer.points.length > MAX_PAIR_POINTS
              ? 0
              : (layer.points.length * (layer.points.length - 1)) / 2
            : layer.mode === 'markers'
              ? 0
              : layer.points.length;
        if (used + estimate > TOTAL_LAYER_EDGE_BUDGET) {
          remove(layer.id);
          warnings.push(
            `${layer.name}: aggregate geometry budget exceeded; markers remain available.`,
          );
          continue;
        }
        used += estimate;
        const cached = entries.get(layer.id);
        if (cached?.signature === signature) {
          if (layer.id === '__ungrouped__' && !explicitCreation)
            cached.group.eachLayer((item) => {
              if (item instanceof L.Path)
                item
                  .getElement()
                  ?.classList.remove('connection-draw', 'connection-area');
            });
          if (cached.warning) warnings.push(`${layer.name}: ${cached.warning}`);
          continue;
        }
        remove(layer.id);
        const shape = visualization(layer.points, layer.mode);
        if (shape.warning) warnings.push(`${layer.name}: ${shape.warning}`);
        const group = L.layerGroup().addTo(map);
        const animate =
          layer.id === '__ungrouped__' &&
          explicitCreation &&
          layer.points.length <= 50 &&
          ['path', 'shape', 'hull'].includes(layer.mode) &&
          !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const renderer =
          layer.id !== '__ungrouped__' || animate ? L.svg({ pane }) : undefined;
        for (const [a, b] of shape.edges) {
          const points = geodesicLine(
            { ...a, lon: frame.unwrap(a.lon) + offset },
            b,
          );
          if (layer.casing)
            L.polyline(points, {
              renderer,
              color: '#ffffff',
              weight: layer.width + 4,
              opacity: layer.lineOpacity ?? 0.85,
              interactive: false,
              className: 'route-casing',
            }).addTo(group);
          L.polyline(points, {
            renderer,
            color: layer.color,
            weight:
              layer.id === '__ungrouped__' && layer.mode === 'hull'
                ? 2
                : layer.width,
            opacity: layer.lineOpacity ?? 0.85,
            dashArray: layer.dashPattern ?? (layer.dashed ? '8 6' : undefined),
            interactive: false,
            className: animate ? 'connection-draw' : '',
          }).addTo(group);
        }
        if (layer.fill && shape.canFill)
          L.polygon(
            shape.polygon.map((p) => [p.lat, frame.unwrap(p.lon) + offset]),
            {
              renderer,
              stroke: false,
              fillColor:
                layer.id === '__ungrouped__' &&
                layer.color.toLowerCase() === '#2b3a9e'
                  ? '#4f63d8'
                  : layer.color,
              fillOpacity: layer.opacity,
              interactive: false,
              className: animate ? 'connection-area' : '',
            },
          ).addTo(group);
        entries.set(layer.id, {
          signature,
          group,
          renderer,
          warning: shape.warning,
        });
      }
      return warnings;
    },
    remove() {
      for (const id of [...entries.keys()]) remove(id);
    },
  };
}
function groupMiddle(xs: number[]) {
  return (Math.min(...xs) + Math.max(...xs)) / 2;
}
