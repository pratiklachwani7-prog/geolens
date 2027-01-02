/** One JPEG on one page. A single picture does not justify a PDF dependency. */
export function pdfFromJpeg(
  jpeg: Uint8Array,
  width: number,
  height: number,
  title: string,
): Uint8Array<ArrayBuffer> {
  const points = 72 / 96; // The picture is laid out in CSS pixels.
  const landscape = width >= height;
  const page = landscape ? [841.89, 595.28] : [595.28, 841.89]; // A4
  const margin = 28;
  const scale = Math.min(
    (page[0] - margin * 2) / (width * points),
    (page[1] - margin * 2) / (height * points),
  );
  const w = width * points * scale,
    h = height * points * scale;
  const content = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((page[0] - w) / 2).toFixed(2)} ${((page[1] - h) / 2).toFixed(2)} cm /Map Do Q`;
  // UTF-16BE keeps names in any script correct in the document title.
  const name = [...`\uFEFF${title}`.split('')]
    .map((c) => c.charCodeAt(0).toString(16).padStart(4, '0'))
    .join('');
  const encode = (text: string) => new TextEncoder().encode(text);
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (part: Uint8Array) => {
    parts.push(part);
    length += part.length;
  };
  const object = (body: string, stream?: Uint8Array) => {
    offsets.push(length);
    push(encode(`${offsets.length} 0 obj\n${body}\n`));
    if (stream) {
      push(encode('stream\n'));
      push(stream);
      push(encode('\nendstream\n'));
    }
    push(encode('endobj\n'));
  };
  push(encode('%PDF-1.4\n%'));
  push(new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  object(
    '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /DisplayDocTitle true >> >>',
  );
  object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page[0]} ${page[1]}] /Resources << /XObject << /Map 5 0 R >> >> /Contents 4 0 R >>`,
  );
  const stream = encode(content);
  object(`<< /Length ${stream.length} >>`, stream);
  const [pixelWidth, pixelHeight] = jpegSize(jpeg);
  object(
    `<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,
    jpeg,
  );
  object(`<< /Title <${name}> /Producer (GeoLens) >>`);
  const xref = length;
  push(
    encode(
      `xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n${offsets
        .map((o) => `${String(o).padStart(10, '0')} 00000 n \n`)
        .join(
          '',
        )}trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
    ),
  );
  const result = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    result.set(part, at);
    at += part.length;
  }
  return result;
}

/** Reads the real pixel size from the picture instead of trusting the caller. */
function jpegSize(data: Uint8Array): [number, number] {
  let i = 2;
  while (i + 9 < data.length && data[i] === 0xff) {
    const marker = data[i + 1];
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      ![0xc4, 0xc8, 0xcc].includes(marker)
    )
      return [
        (data[i + 7] << 8) | data[i + 8],
        (data[i + 5] << 8) | data[i + 6],
      ];
    i += 2 + ((data[i + 2] << 8) | data[i + 3]);
  }
  throw new Error('The map picture could not be read.');
}
