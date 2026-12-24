import L from 'leaflet';
import type { Place } from '../domain/types';
import { longitudeFrame } from '../domain/spatial';

type View = {
  places: Place[];
  selectedId: string | null;
  markers: boolean;
  labels: boolean;
  colors: Map<string, string>;
  sharedColors: Map<string, string[]>;
  identities: Map<string, string>;
  sourceIds: Set<string>;
  destinationIds: Set<string>;
  previewIds: Set<string>;
};
type Entry = {
  marker: L.Marker;
  dot: HTMLSpanElement;
  label: HTMLSpanElement;
  permanent: boolean;
  hovered: boolean;
};
type Rect = { x: number; y: number; w: number; h: number };
const intersects = (a: Rect, b: Rect) =>
  a.x < b.x + b.w + 6 &&
  a.x + a.w + 6 > b.x &&
  a.y < b.y + b.h + 4 &&
  a.y + a.h + 4 > b.y;

/** Canonical station markers remain keyed while zoom changes visual density.
 * Ordered stop occurrences stay in the timetable, independent of this symbol layer. */
export function createRailwayMarkers(
  map: L.Map,
  onSelect: (id: string) => void,
) {
  const group = L.layerGroup().addTo(map),
    entries = new Map<string, Entry>();
  let current: View | null = null;
  function draw() {
    if (!current) return;
    const view = current,
      zoom = map.getZoom(),
      occupied: Rect[] = [],
      cells = new Set<string>();
    const wanted = new Set(view.markers ? view.places.map((p) => p.id) : []);
    for (const [id, entry] of entries)
      if (!wanted.has(id)) {
        entry.marker.remove();
        entries.delete(id);
      }
    if (!view.markers) return;
    const frame = longitudeFrame(view.places);
    const sorted = [...view.places].sort(
      (a, b) => priority(b) - priority(a) || a.id.localeCompare(b.id),
    );
    function priority(p: Place) {
      return view.selectedId === p.id
        ? 100
        : view.sourceIds.has(p.id) || view.destinationIds.has(p.id)
          ? 80
          : (view.sharedColors.get(p.id)?.length ?? 0) > 1
            ? 60
            : 20;
    }
    for (const p of sorted) {
      const selected = view.selectedId === p.id,
        source = view.sourceIds.has(p.id),
        end = view.destinationIds.has(p.id),
        terminal = source || end;
      const shared = (view.sharedColors.get(p.id)?.length ?? 0) > 1;
      const lon = frame.unwrap(p.lon),
        offset = 360 * Math.round((map.getCenter().lng - lon) / 360);
      const position: L.LatLngTuple = [p.lat, lon + offset],
        screen = map.latLngToContainerPoint(position);
      const cellSize = zoom < 7 ? 40 : zoom < 9 ? 26 : 12;
      const cell = `${Math.floor(screen.x / cellSize)}:${Math.floor(screen.y / cellSize)}`;
      const visible =
        selected || terminal || shared || (zoom >= 5 && !cells.has(cell));
      if (visible) cells.add(cell);
      let entry = entries.get(p.id);
      if (!entry) {
        const dot = document.createElement('span'),
          label = document.createElement('span');
        const marker = L.marker(position, {
          icon: L.divIcon({
            html: dot,
            className: 'railway-marker',
            iconSize: [44, 44],
            iconAnchor: [22, 22],
          }),
          keyboard: true,
          title: p.name,
        }).addTo(group);
        entry = { marker, dot, label, permanent: false, hovered: false };
        entries.set(p.id, entry);
        marker.on('click', () => onSelect(p.id));
        marker.on('keydown', (e: L.LeafletKeyboardEvent) => {
          if (e.originalEvent.key === 'Enter' || e.originalEvent.key === ' ') {
            L.DomEvent.stop(e.originalEvent);
            onSelect(p.id);
          }
        });
        const show = () => {
          const item = entries.get(p.id);
          if (item && current?.labels) {
            item.hovered = true;
            item.label.textContent = current.identities.get(p.id) ?? p.name;
            item.marker.openTooltip();
          }
        };
        const hide = () => {
          const item = entries.get(p.id);
          if (item) {
            item.hovered = false;
            item.label.textContent = p.name;
            if (!item.permanent && current?.selectedId !== p.id)
              item.marker.closeTooltip();
          }
        };
        marker.on('mouseover', show).on('mouseout', hide);
        marker.getElement()?.addEventListener('focus', show);
        marker.getElement()?.addEventListener('blur', hide);
      }
      entry.marker.setLatLng(position);
      const element = entry.marker.getElement()!;
      element.style.display = visible ? '' : 'none';
      element.tabIndex = visible ? 0 : -1;
      element.classList.toggle('railway-terminal', terminal);
      element.classList.toggle('railway-intermediate', !terminal);
      element.classList.toggle('railway-shared', shared);
      element.classList.toggle('railway-selected', selected);
      element.classList.toggle('railway-preview', view.previewIds.has(p.id));
      element.dataset.terminal =
        source && end
          ? 'both'
          : source
            ? 'source'
            : end
              ? 'destination'
              : 'none';
      element.setAttribute(
        'aria-label',
        `${terminal ? (source ? 'Source' : 'Destination') : shared ? 'Shared station' : 'Station'}: ${view.identities.get(p.id) ?? p.name}`,
      );
      element.title = view.identities.get(p.id) ?? p.name;
      entry.dot.className = `railway-symbol ${terminal ? 'terminal-symbol' : 'intermediate-symbol'}`;
      entry.dot.style.setProperty(
        '--station-color',
        view.colors.get(p.id) ?? '#3379a7',
      );
      entry.dot.textContent = terminal
        ? source && end
          ? '↔'
          : source
            ? '▣'
            : '●'
        : '';
      entry.marker.setZIndexOffset(priority(p) * 10);
      if (!view.labels || !visible) {
        entry.marker.unbindTooltip();
        continue;
      }
      const size = map.getSize(),
        width = Math.min(220, Math.max(50, p.name.length * 7 + 16));
      const box: Rect = {
        x: screen.x - width / 2,
        y: screen.y - (terminal ? 44 : 32),
        w: width,
        h: 25,
      };
      const permanent =
        selected ||
        ((terminal || (zoom >= 9 && shared)) &&
          box.x >= 0 &&
          box.x + width <= size.x &&
          box.y >= 0 &&
          !occupied.some((r) => intersects(box, r)));
      if (permanent) occupied.push(box);
      if (!entry.marker.getTooltip() || entry.permanent !== permanent) {
        entry.marker.unbindTooltip();
        entry.marker.bindTooltip(entry.label, {
          permanent,
          direction: 'top',
          offset: [0, terminal ? -14 : -6],
          className: 'railway-label',
        });
      }
      entry.permanent = permanent;
      entry.label.textContent =
        entry.hovered || selected
          ? (view.identities.get(p.id) ?? p.name)
          : p.name;
      if (permanent || entry.hovered) entry.marker.openTooltip();
      else entry.marker.closeTooltip();
    }
  }
  map.on('zoomend moveend', draw);
  return {
    update(view: View) {
      current = view;
      draw();
    },
    remove() {
      map.off('zoomend moveend', draw);
      group.clearLayers();
      group.remove();
      entries.clear();
      current = null;
    },
  };
}
