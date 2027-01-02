import { describe, expect, it } from 'vitest';
import saved from './fixtures/saved-maps.json';
import type { Workspace } from '../src/domain/types';
import { restoreWorkspace } from '../src/domain/workspace';
import {
  createShareLink,
  MAX_LINK,
  readShareLink,
  shareable,
  ShareTooLarge,
} from '../src/features/share/shareLink';
import {
  fileName,
  legendItems,
  scaleBar,
} from '../src/features/export/composeMap';
import { pdfFromJpeg } from '../src/features/export/pdf';

const map = saved.main as unknown as Workspace;
const BASE = 'https://example.test/GeoLens/#map';
const hash = (link: string) => link.slice(link.indexOf('#'));

describe('shared links', () => {
  it('carries places, groups and styles, but not undo history or focus', async () => {
    const link = await createShareLink('Gujarat', shareable(map, true), BASE);
    expect(link.startsWith('https://example.test/GeoLens/#share=1.')).toBe(
      true,
    );
    const opened = await readShareLink(hash(link));
    expect(opened!.name).toBe('Gujarat');
    expect(opened!.workspace.places).toEqual(map.places);
    expect(opened!.workspace.groups).toEqual(map.groups);
    expect(opened!.workspace.groupRecovery).toBeUndefined();
    expect(opened!.workspace.selectedId).toBeNull();
  });

  it('leaves out own pins, their memberships and a circle around them', async () => {
    const own = structuredClone(map);
    own.places[0] = { ...own.places[0], custom: true, name: 'My location' };
    own.exploration = {
      boundaryIds: [],
      boundaryStyle: {
        fillColor: '#4f63d8',
        outlineColor: '#2b3a9e',
        opacity: 0.2,
        weight: 2,
      },
      radius: {
        centerId: own.places[0].id,
        km: 5,
        visible: true,
        color: '#4f63d8',
      },
    };
    const result = shareable(own, false);
    expect(JSON.stringify(result)).not.toContain(own.places[0].id);
    expect(JSON.stringify(result)).not.toContain('My location');
    expect(result.exploration!.radius.visible).toBe(false);
    expect(restoreWorkspace(JSON.stringify(result)).warning).toBe('');
  });

  it('asks for a file when the map is too large for a link', async () => {
    const big = structuredClone(map);
    big.places = Array.from({ length: 900 }, (_, i) => ({
      ...map.places[0],
      id: crypto.randomUUID(),
      name: crypto.randomUUID(),
      lat: (i % 80) + Math.random(),
      groupId: undefined,
    }));
    big.groups = [];
    await expect(createShareLink('Big', big, BASE)).rejects.toBeInstanceOf(
      ShareTooLarge,
    );
  });

  it('ignores ordinary addresses and refuses damaged, newer or oversized ones', async () => {
    expect(await readShareLink('#map')).toBeNull();
    const link = hash(await createShareLink('Map', map, BASE));
    for (const bad of [
      link.slice(0, -20),
      '#share=1.',
      '#share=1.<script>',
      `#share=1.${'A'.repeat(MAX_LINK + 1)}`,
    ])
      await expect(readShareLink(bad)).rejects.toThrow(/damaged/);
    await expect(readShareLink('#share=2.abc')).rejects.toThrow(/newer/);
  });

  it('stops unpacking a small link that expands without limit', async () => {
    const packed = new Uint8Array(
      await new Response(
        new Blob([new Uint8Array(3_000_000)])
          .stream()
          .pipeThrough(new CompressionStream('deflate-raw')),
      ).arrayBuffer(),
    );
    const code = btoa(String.fromCharCode(...packed))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '');
    expect(code.length).toBeLessThan(MAX_LINK);
    await expect(readShareLink(`#share=1.${code}`)).rejects.toThrow(
      /too large/,
    );
  });
});

describe('exported picture', () => {
  it('lists only visible groups that have places', () => {
    const w = structuredClone(map);
    w.groups![1].visible = false;
    w.groups!.push({
      ...w.groups![0],
      id: 'empty',
      name: 'Empty',
      pointIds: [],
    });
    expect(legendItems(w, [])).toEqual([
      { label: 'West', color: '#2b3a9e', line: true },
    ]);
  });

  it('uses round scale lengths that fit', () => {
    expect(scaleBar(100, 130)).toEqual({ pixels: 100, label: '10 km' });
    expect(scaleBar(3.9, 130)).toMatchObject({ label: '500 m' });
    for (const resolution of [0.3, 12, 777, 19000])
      expect(scaleBar(resolution, 130).pixels).toBeLessThanOrEqual(130);
  });

  it('makes safe file names', () => {
    expect(fileName('../Trip: "west"?', 'png')).toBe('Trip-west.png');
    expect(fileName('गुजरात यात्रा', 'pdf')).toBe('गुजरात-यात्रा.pdf');
    expect(fileName('  ', 'png')).toBe('geolens-map.png');
  });

  it('writes a PDF whose index points at every object', () => {
    // Smallest header that states a size: 40 wide, 20 high.
    const jpeg = new Uint8Array([
      0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, 0, 20, 0, 40, 1, 1, 0x11, 0, 0xff, 0xd9,
    ]);
    const text = Buffer.from(pdfFromJpeg(jpeg, 20, 10, 'Map')).toString(
      'latin1',
    );
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('/Width 40 /Height 20');
    const start = Number(/startxref\n(\d+)/.exec(text)![1]);
    expect(text.slice(start, start + 4)).toBe('xref');
    const offsets = [...text.slice(start).matchAll(/^(\d{10}) 00000 n/gm)];
    expect(offsets).toHaveLength(6);
    offsets.forEach(([, at], i) =>
      expect(text.slice(Number(at)).startsWith(`${i + 1} 0 obj`)).toBe(true),
    );
  });
});
