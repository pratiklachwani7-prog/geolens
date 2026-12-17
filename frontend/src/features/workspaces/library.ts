import type { Workspace } from '../../domain/types';
import {
  initialWorkspace,
  restoreWorkspace,
  STORAGE_KEY,
} from '../../domain/workspace';

export const LIBRARY_KEY = 'geolens.library.v1';
export const V1_BACKUP_KEY = 'geolens.workspace.v1.backup';
export type StoredWorkspace = {
  id: string;
  name: string;
  workspace: Workspace;
  previous?: Workspace;
  updatedAt: number;
};
export type WorkspaceLibrary = {
  version: 1;
  activeId: string;
  entries: StoredWorkspace[];
  deleted?: StoredWorkspace;
};
export type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'>;
const id = () => crypto.randomUUID();
function cleanName(value: string) {
  const name = value.trim();
  if (!name || name.length > 80)
    throw new Error('Workspace name must contain 1–80 characters.');
  return name;
}
function snapshot(value: Workspace): Workspace {
  const restored = restoreWorkspace(JSON.stringify(value));
  if (restored.warning)
    throw new Error('Workspace is invalid and was not saved.');
  return restored.workspace;
}
function entryId(value: string) {
  if (!value || value.length > 200)
    throw new Error('Invalid workspace identifier.');
  return value;
}
function active(library: WorkspaceLibrary) {
  const result = library.entries.find((e) => e.id === library.activeId);
  if (!result) throw new Error('Active workspace is missing.');
  return result;
}
function update(
  library: WorkspaceLibrary,
  entry: StoredWorkspace,
): WorkspaceLibrary {
  return {
    ...library,
    entries: library.entries.map((e) => (e.id === entry.id ? entry : e)),
  };
}

export function createLibrary(
  workspace: Workspace,
  identifier: string = id(),
): WorkspaceLibrary {
  return {
    version: 1,
    activeId: entryId(identifier),
    entries: [
      {
        id: identifier,
        name: 'My workspace',
        workspace: snapshot(workspace),
        updatedAt: Date.now(),
      },
    ],
  };
}
export function saveActive(
  library: WorkspaceLibrary,
  workspace: Workspace,
): WorkspaceLibrary {
  const old = active(library);
  return update(library, {
    ...old,
    workspace: snapshot(workspace),
    previous: old.workspace,
    updatedAt: Date.now(),
  });
}
export function createEntry(
  library: WorkspaceLibrary,
  current: Workspace,
  name: string,
  identifier: string = id(),
): WorkspaceLibrary {
  if (library.entries.length >= 100)
    throw new Error(
      'The local collection supports up to 100 workspaces. Export or remove an entry first.',
    );
  if (library.entries.some((e) => e.id === identifier))
    throw new Error('Workspace identifier already exists.');
  const saved = saveActive(library, current),
    entry = {
      id: entryId(identifier),
      name: cleanName(name),
      workspace: initialWorkspace(),
      updatedAt: Date.now(),
    };
  return { ...saved, activeId: entry.id, entries: [...saved.entries, entry] };
}
export function openEntry(
  library: WorkspaceLibrary,
  current: Workspace,
  identifier: string,
): WorkspaceLibrary {
  if (!library.entries.some((e) => e.id === identifier))
    throw new Error('Workspace no longer exists.');
  return { ...saveActive(library, current), activeId: identifier };
}
export function renameEntry(
  library: WorkspaceLibrary,
  identifier: string,
  name: string,
): WorkspaceLibrary {
  const entry = library.entries.find((e) => e.id === identifier);
  if (!entry) throw new Error('Workspace no longer exists.');
  return update(library, {
    ...entry,
    name: cleanName(name),
    updatedAt: Date.now(),
  });
}
export function duplicateEntry(
  library: WorkspaceLibrary,
  current: Workspace,
  identifier: string = id(),
): WorkspaceLibrary {
  const source = active(library),
    next = createEntry(
      library,
      current,
      `${source.name.slice(0, 70)} copy`,
      identifier,
    );
  return update(next, { ...active(next), workspace: snapshot(current) });
}
export function deleteEntry(
  library: WorkspaceLibrary,
  identifier: string,
): WorkspaceLibrary {
  const entry = library.entries.find((e) => e.id === identifier);
  if (!entry) throw new Error('Workspace no longer exists.');
  const entries = library.entries.filter((e) => e.id !== identifier);
  if (!entries.length) {
    const fresh = createLibrary(initialWorkspace());
    return { ...fresh, deleted: entry };
  }
  return {
    ...library,
    entries,
    deleted: entry,
    activeId:
      library.activeId === identifier ? entries[0].id : library.activeId,
  };
}
export function recoverDeleted(library: WorkspaceLibrary): WorkspaceLibrary {
  if (!library.deleted) return library;
  if (
    library.entries.length >= 100 ||
    library.entries.some((e) => e.id === library.deleted?.id)
  )
    throw new Error(
      'Deleted workspace cannot be restored into this collection.',
    );
  const { deleted, ...rest } = library;
  return {
    ...rest,
    entries: [...library.entries, deleted],
    activeId: deleted.id,
  };
}
export function restorePrevious(
  library: WorkspaceLibrary,
  current?: Workspace,
): WorkspaceLibrary {
  const old = active(library);
  if (!old.previous)
    throw new Error('No previous saved revision is available.');
  return update(library, {
    ...old,
    workspace: old.previous,
    previous: current ? snapshot(current) : old.workspace,
    updatedAt: Date.now(),
  });
}

function parseLibrary(raw: string): WorkspaceLibrary {
  if (raw.length > 8_000_000)
    throw new Error('Collection exceeds the safe storage size.');
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object')
    throw new Error('Invalid collection.');
  const v = value as Record<string, unknown>;
  if (
    v.version !== 1 ||
    !Array.isArray(v.entries) ||
    !v.entries.length ||
    v.entries.length > 100 ||
    typeof v.activeId !== 'string'
  )
    throw new Error('Unsupported collection schema.');
  const parseEntry = (item: unknown): StoredWorkspace => {
    if (!item || typeof item !== 'object')
      throw new Error('Invalid collection entry.');
    const e = item as Record<string, unknown>;
    if (
      typeof e.id !== 'string' ||
      typeof e.name !== 'string' ||
      typeof e.updatedAt !== 'number' ||
      !Number.isFinite(e.updatedAt) ||
      e.updatedAt < 0
    )
      throw new Error('Invalid collection entry.');
    return {
      id: entryId(e.id),
      name: cleanName(e.name),
      updatedAt: e.updatedAt,
      workspace: snapshot(e.workspace as Workspace),
      ...(e.previous !== undefined
        ? { previous: snapshot(e.previous as Workspace) }
        : {}),
    };
  };
  const entries = v.entries.map(parseEntry),
    ids = new Set(entries.map((e) => e.id));
  if (ids.size !== entries.length || !ids.has(v.activeId))
    throw new Error('Invalid collection identity.');
  return {
    version: 1,
    activeId: v.activeId,
    entries,
    ...(v.deleted !== undefined ? { deleted: parseEntry(v.deleted) } : {}),
  };
}
export function readLibrary(
  storage: StorageAdapter,
  current: Workspace,
): { library: WorkspaceLibrary; warning: string; needsRecovery: boolean } {
  try {
    const raw = storage.getItem(LIBRARY_KEY);
    return {
      library: raw === null ? createLibrary(current) : parseLibrary(raw),
      warning: '',
      needsRecovery: false,
    };
  } catch {
    return {
      library: createLibrary(current),
      warning:
        'Saved workspace collection is invalid or unavailable. Existing storage has not been overwritten. Export your current workspace or explicitly recover the collection.',
      needsRecovery: true,
    };
  }
}
export function persistLibrary(
  storage: StorageAdapter,
  library: WorkspaceLibrary,
): void {
  const raw = JSON.stringify(library);
  parseLibrary(raw);
  if (storage.getItem(V1_BACKUP_KEY) === null) {
    const original = storage.getItem(STORAGE_KEY);
    if (original !== null) storage.setItem(V1_BACKUP_KEY, original);
  }
  storage.setItem(LIBRARY_KEY, raw);
}
export function recoverLibrary(
  storage: StorageAdapter,
  current: Workspace,
): WorkspaceLibrary {
  const previous = storage.getItem(LIBRARY_KEY);
  if (
    previous !== null &&
    storage.getItem(`${LIBRARY_KEY}.invalid-backup`) === null
  )
    storage.setItem(`${LIBRARY_KEY}.invalid-backup`, previous);
  const library = createLibrary(current);
  persistLibrary(storage, library);
  return library;
}
