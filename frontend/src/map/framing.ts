/** Room for a pin (52px) and its label above a fitted point. */
const PIN = 82;
/** Map edges that must stay clear, so no fitted pin lands under a control. */
export function framePadding(
  size: { x: number; y: number },
  /** How far the map buttons reach down from the top of the map. */
  controls: number,
): { paddingTopLeft: [number, number]; paddingBottomRight: [number, number] } {
  const top = Math.max(0, controls) + PIN;
  const bottom = 48; // Scale and attribution.
  // A short map cannot give up everything: always keep a third of it for the places.
  const shrink = Math.min(1, (size.y * (2 / 3)) / (top + bottom));
  const side = Math.min(64, size.x / 5); // Half a label, and the zoom buttons.
  return {
    paddingTopLeft: [side, Math.round(top * shrink)],
    paddingBottomRight: [side, Math.round(bottom * shrink)],
  };
}
/** Measures the real buttons, because they wrap differently at each size. */
export function controlDepth(container: HTMLElement): number {
  const top = container.getBoundingClientRect().top;
  const edges = [...document.querySelectorAll('.map-toolbar summary')].map(
    (button) => button.getBoundingClientRect().bottom - top,
  );
  return Math.max(0, ...edges);
}
