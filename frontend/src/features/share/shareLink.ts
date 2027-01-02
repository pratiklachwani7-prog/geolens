import type { Workspace } from '../../domain/types';
import { restoreWorkspace } from '../../domain/workspace';

/** Everything after # stays in the browser: it is never sent to a server. */
export const SHARE_PREFIX = '#share=1.';
/** Longer links are cut by some chat and mail apps, so a file is offered. */
export const MAX_LINK = 8000;
const MAX_TEXT = 1_000_000;

export class ShareTooLarge extends Error {}

/** The parts another person needs. Undo history and focus stay on this device. */
export function shareable(w: Workspace, includeCustom: boolean): Workspace {
  const places = w.places.filter((p) => includeCustom || !p.custom);
  const kept = new Set(places.map((p) => p.id));
  const { groupRecovery: undo, ...rest } = w;
  void undo;
  return {
    ...rest,
    places,
    selectedId: null,
    ...(w.groups
      ? {
          groups: w.groups.map((g) => ({
            ...g,
            ...(g.pointIds
              ? { pointIds: g.pointIds.filter((id) => kept.has(id)) }
              : {}),
          })),
        }
      : {}),
    ...(w.exploration
      ? {
          exploration: {
            ...w.exploration,
            radius: kept.has(w.exploration.radius.centerId ?? '')
              ? w.exploration.radius
              : { ...w.exploration.radius, centerId: null, visible: false },
          },
        }
      : {}),
  };
}

async function read(
  stream: ReadableStream<Uint8Array>,
  limit: number,
): Promise<Uint8Array<ArrayBuffer>> {
  const reader = stream.getReader(),
    parts: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > limit) {
      await reader.cancel();
      throw new Error('This shared map is too large to open.');
    }
    parts.push(value);
  }
  const result = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    result.set(part, at);
    at += part.length;
  }
  return result;
}

export async function createShareLink(
  name: string,
  w: Workspace,
  base: string,
): Promise<string> {
  const text = JSON.stringify({ name: name.trim().slice(0, 80), map: w });
  const packed = await read(
    new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw')),
    MAX_TEXT,
  );
  let binary = '';
  for (const byte of packed) binary += String.fromCharCode(byte);
  const link = `${base.split('#')[0]}${SHARE_PREFIX}${btoa(binary)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')}`;
  if (link.length > MAX_LINK)
    throw new ShareTooLarge('This map is too large for a link.');
  return link;
}

/** Returns null when the address is not a shared map. Throws when it is damaged. */
export async function readShareLink(
  hash: string,
): Promise<{ name: string; workspace: Workspace } | null> {
  if (!hash.startsWith('#share=')) return null;
  if (!hash.startsWith(SHARE_PREFIX))
    throw new Error('This link was made by a newer version of GeoLens.');
  const code = hash.slice(SHARE_PREFIX.length);
  if (code.length > MAX_LINK || !/^[\w-]+$/.test(code))
    throw new Error('This shared link is incomplete or damaged.');
  let value: unknown;
  try {
    const bytes = Uint8Array.from(
      atob(code.replaceAll('-', '+').replaceAll('_', '/')),
      (c) => c.charCodeAt(0),
    );
    const text = await read(
      new Blob([bytes])
        .stream()
        .pipeThrough(new DecompressionStream('deflate-raw')),
      MAX_TEXT,
    );
    value = JSON.parse(new TextDecoder().decode(text));
  } catch (error) {
    if (error instanceof Error && error.message.includes('too large'))
      throw error;
    throw new Error('This shared link is incomplete or damaged.', {
      cause: error,
    });
  }
  const { name, map } = (value ?? {}) as { name?: unknown; map?: unknown };
  const restored = restoreWorkspace(JSON.stringify(map ?? null));
  if (restored.warning)
    throw new Error('This shared link is incomplete or damaged.');
  return {
    name:
      typeof name === 'string' && name.trim()
        ? name.trim().slice(0, 80)
        : 'Shared map',
    workspace: restored.workspace,
  };
}
