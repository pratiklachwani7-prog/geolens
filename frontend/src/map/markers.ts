import L from 'leaflet';
import type { Place } from '../domain/types';
import { longitudeFrame } from '../domain/spatial';

type Entry = {
  marker: L.Marker;
  dot: HTMLDivElement;
  counter: HTMLSpanElement;
  label: HTMLSpanElement | null;
  name: string;
  index: number;
  selected: boolean;
  color: string;
};
type View = {
  hoverLabels?: boolean;
  identities?: Map<string, string>;
  sharedColors?: Map<string, string[]>;
  ordered?: boolean;
  colors?: Map<string, string>;
  places: Place[];
  selectedId: string | null;
  markers: boolean;
  labels: boolean;
  color: string;
};

/** Keep stable Leaflet/DOM identity; updates never replace a focused marker. */
export function createMarkerLayer(
  map: L.Map,
  onSelect: (id: string) => void,
  className = 'geolens-marker',
) {
  const group = L.layerGroup().addTo(map),
    entries = new Map<string, Entry>();
  return {
    update({
      places,
      selectedId,
      markers,
      labels,
      color,
      ordered = true,
      colors,
      identities,
      sharedColors,
      hoverLabels = false,
    }: View) {
      const ids = new Set(markers ? places.map((p) => p.id) : []);
      for (const [id, entry] of entries)
        if (!ids.has(id)) {
          entry.marker.remove();
          entries.delete(id);
        }
      if (!markers) return;
      const frame = longitudeFrame(places),
        xs = places.map((p) => frame.unwrap(p.lon));
      const middle = places.length
        ? (Math.min(...xs) + Math.max(...xs)) / 2
        : 0;
      const offset = 360 * Math.round((map.getCenter().lng - middle) / 360);
      const labelStep =
        places.length > 200 ? Math.ceil(places.length / 100) : 1;
      places.forEach((p, i) => {
        const displayName = identities?.get(p.id) ?? p.name;
        const labelName = p.style?.label?.trim() || p.name;
        const position: L.LatLngTuple = [p.lat, frame.unwrap(p.lon) + offset];
        let entry = entries.get(p.id);
        if (!entry) {
          const dot = document.createElement('div');
          dot.className = 'marker-number';
          const counter = document.createElement('span');
          counter.className = 'marker-index';
          dot.append(counter);
          const icon = L.divIcon({
            html: dot,
            className,
            iconSize: [52, 56],
            iconAnchor: [26, 52],
          });
          const marker = L.marker(position, {
            icon,
            keyboard: true,
            title: p.name,
          })
            .on('click', () => onSelect(p.id))
            .on('keydown', (event: L.LeafletKeyboardEvent) => {
              if (
                event.originalEvent.key === 'Enter' ||
                event.originalEvent.key === ' '
              ) {
                L.DomEvent.stop(event.originalEvent);
                onSelect(p.id);
              }
            })
            .addTo(group);
          entry = {
            marker,
            dot,
            counter,
            label: null,
            name: '',
            index: -1,
            selected: false,
            color: '',
          };
          entries.set(p.id, entry);
        }
        const c = entry.marker.getLatLng();
        if (c.lat !== position[0] || c.lng !== position[1])
          entry.marker.setLatLng(position);
        if (entry.index !== i || entry.name !== displayName) {
          entry.counter.textContent = String(i + 1);
          const element = entry.marker.getElement();
          element?.setAttribute('aria-label', `${i + 1}. ${displayName}`);
          element?.setAttribute('title', `${i + 1}. ${displayName}`);
          entry.index = i;
        }
        entry.dot.dataset.ordered = String(ordered);
        entry.dot.dataset.shape = p.style?.shape ?? 'auto';
        const size = p.style?.size ?? 30;
        entry.dot.style.width = `${size}px`;
        entry.dot.style.height = `${size}px`;
        entry.dot.style.marginLeft = `${-size / 2}px`;
        entry.dot.dataset.kind = p.custom
          ? 'custom'
          : (sharedColors?.get(p.id)?.length ?? 0) > 0
            ? 'group'
            : 'place';
        const placeColor = colors?.get(p.id) ?? color;
        const membershipColors = sharedColors?.get(p.id) ?? [];
        entry.dot.dataset.colors = membershipColors.join(',');
        entry.dot.style.background =
          membershipColors.length > 1
            ? `conic-gradient(${membershipColors.map((c, i) => `${c} ${(i * 100) / membershipColors.length}% ${((i + 1) * 100) / membershipColors.length}%`).join(',')})`
            : '';
        if (entry.color !== placeColor) {
          entry.dot.style.setProperty('--pin-color', placeColor);
          entry.color = placeColor;
        }
        const selected = selectedId === p.id;
        if (entry.selected !== selected) {
          entry.dot.classList.toggle('selected', selected);
          entry.marker.setZIndexOffset(selected ? 1000 : 0);
          entry.selected = selected;
        }
        if (
          labels &&
          p.style?.labels !== false &&
          (labelStep === 1 || i % labelStep === 0 || selected)
        ) {
          if (!entry.label) {
            entry.label = document.createElement('span');
            entry.marker.bindTooltip(entry.label, {
              permanent: !hoverLabels,
              direction: 'top',
              offset: [0, -35],
              className: hoverLabels
                ? 'place-label railway-label'
                : 'place-label',
            });
          }
          entry.label.textContent = hoverLabels ? displayName : labelName;
          if (hoverLabels) {
            if (selected) entry.marker.openTooltip();
            else entry.marker.closeTooltip();
          }
        } else if (entry.label) {
          entry.marker.unbindTooltip();
          entry.label = null;
        }
        entry.name = displayName;
      });
    },
    remove() {
      group.clearLayers();
      group.remove();
      entries.clear();
    },
  };
}
