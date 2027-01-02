import L from 'leaflet';
import { wrapText } from './composeMap';

/** Draws what the live map currently shows. Nothing is read from saved data, so
 * a hidden or deleted layer cannot appear in an exported picture. */
export type MapCapture = {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  attribution: string;
  metresPerPixel: number;
};
export class BasemapCaptureError extends Error {}

type Box = { x: number; y: number; w: number; h: number };
const shown = (b: Box, width: number, height: number) =>
  b.w > 0 &&
  b.h > 0 &&
  b.x < width &&
  b.y < height &&
  b.x + b.w > 0 &&
  b.y + b.h > 0;

async function drawTiles(
  ctx: CanvasRenderingContext2D,
  root: HTMLElement,
  box: (element: Element) => Box,
  width: number,
  height: number,
) {
  const tiles = [
    ...root.querySelectorAll<HTMLImageElement>('.leaflet-tile-pane img'),
  ].filter((tile) => shown(box(tile), width, height));
  if (tiles.some((tile) => !tile.classList.contains('leaflet-tile-loaded')))
    throw new BasemapCaptureError('Some map tiles have not loaded.');
  await Promise.all(
    tiles.map(
      (tile) =>
        new Promise<void>((resolve, reject) => {
          // The displayed tile may not be readable; ask for it with permission.
          const image = new Image();
          image.crossOrigin = 'anonymous';
          image.onload = () => {
            const b = box(tile);
            ctx.drawImage(image, b.x, b.y, b.w, b.h);
            resolve();
          };
          image.onerror = () =>
            reject(
              new BasemapCaptureError(
                'The map provider did not allow its tiles to be exported.',
              ),
            );
          image.src = tile.src;
        }),
    ),
  );
}

/** Every vector layer, lowest pane first, through Leaflet's public projection. */
function drawVectors(ctx: CanvasRenderingContext2D, map: L.Map) {
  const layers: { layer: L.Path; order: number }[] = [];
  map.eachLayer((layer) => {
    if (!(layer instanceof L.Path)) return;
    const pane = map.getPane(layer.options.pane ?? 'overlayPane');
    layers.push({
      layer,
      order: Number(pane ? getComputedStyle(pane).zIndex : 400) || 400,
    });
  });
  layers.sort((a, b) => a.order - b.order);
  for (const { layer } of layers) {
    const o = layer.options;
    ctx.beginPath();
    if (layer instanceof L.CircleMarker) {
      const c = map.latLngToContainerPoint(layer.getLatLng());
      ctx.arc(c.x, c.y, layer.getRadius(), 0, Math.PI * 2);
    } else if (layer instanceof L.Polyline) {
      const closed = layer instanceof L.Polygon;
      const trace = (points: unknown[]) => {
        if (!points.length) return;
        if (Array.isArray(points[0])) {
          points.forEach((inner) => trace(inner as unknown[]));
          return;
        }
        (points as L.LatLng[]).forEach((point, i) => {
          const c = map.latLngToContainerPoint(point);
          if (i) ctx.lineTo(c.x, c.y);
          else ctx.moveTo(c.x, c.y);
        });
        if (closed) ctx.closePath();
      };
      trace(layer.getLatLngs() as unknown[]);
    } else continue;
    const fill =
      o.fill ?? !(layer instanceof L.Polyline && !(layer instanceof L.Polygon));
    if (fill) {
      ctx.globalAlpha = o.fillOpacity ?? 0.2;
      ctx.fillStyle = o.fillColor ?? o.color ?? '#3388ff';
      ctx.fill('evenodd');
    }
    if (o.stroke !== false && (o.weight ?? 3) > 0) {
      ctx.globalAlpha = o.opacity ?? 1;
      ctx.strokeStyle = o.color ?? '#3388ff';
      ctx.lineWidth = o.weight ?? 3;
      ctx.lineCap = ctx.lineJoin = 'round';
      const dash = Array.isArray(o.dashArray)
        ? o.dashArray.map(Number)
        : (o.dashArray ?? '')
            .split(/[\s,]+/)
            .filter(Boolean)
            .map(Number);
      ctx.setLineDash(dash);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
  }
}

function fillFor(
  ctx: CanvasRenderingContext2D,
  symbol: HTMLElement,
  x: number,
  y: number,
) {
  const colors = (symbol.dataset.colors ?? '').split(',').filter(Boolean);
  if (colors.length < 2) return getComputedStyle(symbol).backgroundColor;
  const gradient = ctx.createConicGradient(-Math.PI / 2, x, y);
  colors.forEach((color, i) => {
    gradient.addColorStop(i / colors.length, color);
    gradient.addColorStop((i + 1) / colors.length, color);
  });
  return gradient;
}

function drawMarkers(
  ctx: CanvasRenderingContext2D,
  root: HTMLElement,
  box: (element: Element) => Box,
  width: number,
  height: number,
) {
  const markers = [
    ...root.querySelectorAll<HTMLElement>('.leaflet-marker-pane > *'),
  ]
    .filter((m) => getComputedStyle(m).display !== 'none')
    .sort(
      (a, b) =>
        Number(getComputedStyle(a).zIndex) - Number(getComputedStyle(b).zIndex),
    );
  for (const marker of markers) {
    const symbol = marker.querySelector<HTMLElement>(
      '.marker-number, .railway-symbol',
    );
    if (!symbol) continue;
    const bounds = box(symbol);
    if (!shown(bounds, width, height)) continue;
    const style = getComputedStyle(symbol);
    // Rotation keeps the centre, so it is safe to read from the rotated box.
    const x = bounds.x + bounds.w / 2,
      y = bounds.y + bounds.h / 2,
      size = symbol.offsetWidth,
      edge = parseFloat(style.borderTopWidth) || 0;
    const matrix = new DOMMatrix(
      style.transform === 'none' ? '' : style.transform,
    );
    const radius = (value: string) =>
      value.endsWith('%')
        ? (parseFloat(value) / 100) * size
        : parseFloat(value) || 0;
    const corners = [
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
    ].map(radius);
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(matrix.a, matrix.b, matrix.c, matrix.d, 0, 0);
    ctx.beginPath();
    ctx.roundRect(-size / 2, -size / 2, size, size, corners);
    ctx.fillStyle = style.borderTopColor;
    ctx.fill();
    ctx.beginPath();
    const inner = size - edge * 2;
    ctx.roundRect(
      -inner / 2,
      -inner / 2,
      inner,
      inner,
      corners.map((c) => Math.max(0, c - edge)),
    );
    ctx.fillStyle = fillFor(ctx, symbol, 0, 0);
    ctx.fill();
    ctx.restore();
    const text = symbol.textContent?.trim();
    if (text && style.color !== 'rgba(0, 0, 0, 0)') {
      ctx.fillStyle = style.color;
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y + 0.5);
    }
  }
}

function drawLabels(
  ctx: CanvasRenderingContext2D,
  root: HTMLElement,
  box: (element: Element) => Box,
  width: number,
  height: number,
) {
  for (const label of root.querySelectorAll<HTMLElement>(
    '.leaflet-tooltip-pane > .leaflet-tooltip',
  )) {
    const b = box(label);
    const text = label.textContent?.trim();
    if (!text || !shown(b, width, height)) continue;
    const style = getComputedStyle(label);
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, parseFloat(style.borderTopLeftRadius));
    ctx.fillStyle = style.backgroundColor;
    ctx.fill();
    ctx.strokeStyle = style.borderTopColor;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = style.color;
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = wrapText(ctx, text, b.w - 8);
    const step = b.h / lines.length;
    lines.forEach((line, i) =>
      ctx.fillText(line, b.x + b.w / 2, b.y + step * (i + 0.5) + 0.5),
    );
  }
}

export async function captureMap(
  map: L.Map,
  detailedFrame?: () => Promise<HTMLCanvasElement>,
  scale = 2,
): Promise<MapCapture> {
  const root = map.getContainer(),
    { x: width, y: height } = map.getSize();
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx || !width || !height)
    throw new Error('The map is not visible, so it cannot be exported.');
  await document.fonts.ready;
  ctx.scale(scale, scale);
  ctx.fillStyle = getComputedStyle(root).backgroundColor;
  ctx.fillRect(0, 0, width, height);
  const origin = root.getBoundingClientRect();
  const box = (element: Element): Box => {
    const r = element.getBoundingClientRect();
    return {
      x: r.left - origin.left - root.clientLeft,
      y: r.top - origin.top - root.clientTop,
      w: r.width,
      h: r.height,
    };
  };
  await drawTiles(ctx, root, box, width, height);
  if (detailedFrame) ctx.drawImage(await detailedFrame(), 0, 0, width, height);
  drawVectors(ctx, map);
  drawMarkers(ctx, root, box, width, height);
  drawLabels(ctx, root, box, width, height);
  const middle = height / 2;
  return {
    canvas,
    width,
    height,
    attribution: (
      root.querySelector('.leaflet-control-attribution')?.textContent ?? ''
    )
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^Leaflet \| /, ''),
    metresPerPixel:
      map.distance(
        map.containerPointToLatLng([width / 2 - 50, middle]),
        map.containerPointToLatLng([width / 2 + 50, middle]),
      ) / 100,
  };
}
