import type L from 'leaflet';

/** Room above a fitted point for its pin, and for the name label over it. */
const PIN = 52,
  LABEL = 30;
/** Map edges that must stay clear, so no fitted pin lands under a control. */
export function framePadding(
  size: { x: number; y: number },
  /** How far the map buttons reach down from the top of the map. */
  controls: number,
  labels = true,
): { paddingTopLeft: [number, number]; paddingBottomRight: [number, number] } {
  const top = Math.max(0, controls) + PIN + (labels ? LABEL : 0);
  const bottom = labels ? 48 : 36; // Attribution, and the scale if there is room.
  // A short map cannot give up everything: always keep a third of it for the places.
  const shrink = Math.min(1, (size.y * (2 / 3)) / (top + bottom));
  const side = Math.min(64, size.x / 5); // Half a label, and the zoom buttons.
  return {
    paddingTopLeft: [side, Math.round(top * shrink)],
    paddingBottomRight: [side, Math.round(bottom * shrink)],
  };
}
type Frame = ReturnType<typeof framePadding>;

/**
 * Keeps label room unless that would cost a whole zoom level: close pins must
 * stay apart to be tapped, and names are also in the list.
 */
export function frameBounds(
  map: L.Map,
  bounds: L.LatLngBounds,
  maxZoom?: number,
) {
  const controls = controlDepth(map.getContainer());
  const frames = [true, false].map((labels) =>
    framePadding(map.getSize(), controls, labels),
  );
  const zoom = ({ paddingTopLeft: a, paddingBottomRight: b }: Frame) => {
    const used = map.getSize(); // Leaflet returns a copy.
    used.x = a[0] + b[0];
    used.y = a[1] + b[1];
    return Math.min(
      maxZoom ?? Infinity,
      map.getBoundsZoom(bounds, false, used),
    );
  };
  const frame = zoom(frames[1]) > zoom(frames[0]) ? frames[1] : frames[0];
  map.fitBounds(bounds, { ...frame, maxZoom, animate: false });
}
/** Measures the real buttons, because they wrap differently at each size. */
export function controlDepth(container: HTMLElement): number {
  const top = container.getBoundingClientRect().top;
  const edges = [...document.querySelectorAll('.map-toolbar summary')].map(
    (button) => button.getBoundingClientRect().bottom - top,
  );
  return Math.max(0, ...edges);
}
