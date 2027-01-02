import type { Workspace } from '../../domain/types';
import { trainLabel } from '../railway/layers';
import type { RailwayService } from '../railway/railway';
import type { MapCapture } from './captureMap';

export function wrapText(
  ctx: Pick<CanvasRenderingContext2D, 'measureText'>,
  text: string,
  width: number,
): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export type LegendItem = { label: string; color: string; line: boolean };

/** Only what is drawn: visible groups with places, and trains with a loaded route. */
export function legendItems(
  w: Workspace,
  services: RailwayService[],
): LegendItem[] {
  const trains = (w.railwayLayers ?? []).filter(
    (layer) =>
      layer.visible &&
      services.some(
        (s) =>
          s.serviceId === layer.serviceId &&
          s.provenance.datasetVersion === layer.catalogVersion,
      ),
  );
  return [
    ...(w.groups ?? [])
      .filter(
        (g) =>
          g.visible &&
          (g.pointIds?.length || w.places.some((p) => p.groupId === g.id)),
      )
      .map((g) => ({
        label: g.name,
        color: g.color,
        line: (g.mode ?? w.settings.mode) !== 'markers',
      })),
    ...trains.map((layer) => {
      const { name, number } = trainLabel(layer, services);
      return {
        label: name.includes(number) ? name : `${number} ${name}`,
        color: layer.color,
        line: true,
      };
    }),
  ];
}

/** A round length that fits in `room` pixels. */
export function scaleBar(metresPerPixel: number, room: number) {
  const most = metresPerPixel * room;
  const power = 10 ** Math.floor(Math.log10(most));
  const metres = power * (most >= power * 5 ? 5 : most >= power * 2 ? 2 : 1);
  return {
    pixels: metres / metresPerPixel,
    label: metres >= 1000 ? `${metres / 1000} km` : `${metres} m`,
  };
}

const INK = '#172c3b',
  SOFT = '#4c5f6b',
  FONT = 'Figtree, system-ui, sans-serif',
  PAD = 20;

export function composeMap(
  capture: MapCapture,
  {
    title,
    legend,
    date,
  }: { title: string; legend: LegendItem[]; date: string },
): { canvas: HTMLCanvasElement; width: number; height: number } {
  const ratio = capture.canvas.width / capture.width;
  const width = Math.max(capture.width, 320),
    inner = width - PAD * 2;
  const measure = document.createElement('canvas').getContext('2d')!;
  measure.font = `650 20px ${FONT}`;
  const heading = title.trim() ? wrapText(measure, title.trim(), inner) : [];
  measure.font = `13px ${FONT}`;
  const columns = Math.max(1, Math.floor(inner / 220)),
    column = inner / columns;
  const items = legend.map((item) => ({
    ...item,
    lines: wrapText(measure, item.label, column - 36),
  }));
  const rows: (typeof items)[] = [];
  for (let i = 0; i < items.length; i += columns)
    rows.push(items.slice(i, i + columns));
  const rowHeight = (row: typeof items) =>
    Math.max(...row.map((item) => item.lines.length)) * 17 + 5;
  measure.font = `11px ${FONT}`;
  const notes = [
    ...wrapText(
      measure,
      'Lines show approximate geography, not roads or railway tracks. Outlines are generalized, not legal boundaries.',
      inner,
    ),
    ...wrapText(measure, `Map data: ${capture.attribution}`, inner),
    `Made with GeoLens · ${date}`,
  ];
  const top = heading.length ? heading.length * 26 + 22 : 0;
  const below =
    PAD +
    30 +
    rows.reduce((sum, row) => sum + rowHeight(row), 0) +
    (rows.length ? 8 : 0) +
    notes.length * 15 +
    PAD -
    6;
  const height = top + capture.height + below;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not create the picture.');
  ctx.scale(ratio, ratio);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK;
  ctx.font = `650 20px ${FONT}`;
  heading.forEach((line, i) => ctx.fillText(line, PAD, 32 + i * 26, inner));
  ctx.drawImage(
    capture.canvas,
    (width - capture.width) / 2,
    top,
    capture.width,
    capture.height,
  );
  let y = top + capture.height + PAD;
  const bar = scaleBar(capture.metresPerPixel, 130);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(PAD, y + 8);
  ctx.lineTo(PAD + bar.pixels, y + 8);
  ctx.lineTo(PAD + bar.pixels, y);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `13px ${FONT}`;
  ctx.fillText(`${bar.label} at map centre`, PAD + bar.pixels + 10, y + 9);
  ctx.textAlign = 'right';
  ctx.fillText('N ↑', width - PAD, y + 9);
  ctx.textAlign = 'left';
  y += 30;
  for (const row of rows) {
    row.forEach((item, i) => {
      const x = PAD + i * column;
      ctx.fillStyle = ctx.strokeStyle = item.color;
      if (item.line) {
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, y + 7);
        ctx.lineTo(x + 20, y + 7);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x + 10, y + 7, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = INK;
      item.lines.forEach((line, n) =>
        ctx.fillText(line, x + 28, y + 12 + n * 17, column - 36),
      );
    });
    y += rowHeight(row);
  }
  if (rows.length) y += 8;
  ctx.fillStyle = SOFT;
  ctx.font = `11px ${FONT}`;
  notes.forEach((line, i) => ctx.fillText(line, PAD, y + 8 + i * 15));
  return { canvas, width, height };
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error('This browser could not create the picture.')),
      type,
      quality,
    ),
  );

export async function exportFile(
  picture: { canvas: HTMLCanvasElement; width: number; height: number },
  format: 'png' | 'pdf',
  title: string,
): Promise<Blob> {
  if (format === 'png') return toBlob(picture.canvas, 'image/png');
  const jpeg = await toBlob(picture.canvas, 'image/jpeg', 0.92);
  const { pdfFromJpeg } = await import('./pdf');
  return new Blob(
    [
      pdfFromJpeg(
        new Uint8Array(await jpeg.arrayBuffer()),
        picture.width,
        picture.height,
        title.trim() || 'GeoLens map',
      ),
    ],
    { type: 'application/pdf' },
  );
}

export function fileName(title: string, extension: string) {
  const name = title
    .trim()
    .replace(/[\\/:*?"<>|\p{Cc}]+/gu, ' ')
    .replace(/\s+/g, '-')
    .slice(0, 60)
    .replace(/^[-.]+|[-.]+$/g, '');
  return `${name || 'geolens-map'}.${extension}`;
}
