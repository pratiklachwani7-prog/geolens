import type { Workspace } from '../../domain/types';
import { addGroup, groupPoints, updateGroup } from '../groups/groups';
import { isDuplicate } from '../../domain/workspace';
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
  savedGroups?: SavedGroup[];
  deletedGroup?: SavedGroup;
};
export type SavedGroup = { id: string; name: string; workspace: Workspace };
export type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'>;
const id = () => crypto.randomUUID();
function cleanName(value: string) {
  const name = value.trim();
  if (!name || name.length > 80)
    throw new Error('Workspace name must contain 1–80 characters.');
  return name;
}
function snapshot(value: Workspace, repair = false): Workspace {
  const restored = restoreWorkspace(JSON.stringify(value), { repair });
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

function parseLibrary(raw: string, repair = false): WorkspaceLibrary {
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
      workspace: snapshot(e.workspace as Workspace, repair),
      ...(e.previous !== undefined
        ? { previous: snapshot(e.previous as Workspace, repair) }
        : {}),
    };
  };
  const entries = v.entries.map(parseEntry),
    ids = new Set(entries.map((e) => e.id));
  if (ids.size !== entries.length || !ids.has(v.activeId))
    throw new Error('Invalid collection identity.');
  const parseGroup = (raw: unknown): SavedGroup => {
    if (!raw || typeof raw !== 'object')
      throw new Error('Invalid saved group.');
    const item = raw as Record<string, unknown>;
    if (typeof item.id !== 'string' || typeof item.name !== 'string')
      throw new Error('Invalid saved group.');
    const workspace = snapshot(item.workspace as Workspace, repair);
    const members = new Set(
      workspace.groups?.length === 1
        ? groupPoints(workspace, workspace.groups[0].id).map((p) => p.id)
        : [],
    );
    if (
      workspace.groups?.length !== 1 ||
      workspace.places.some((p) => !members.has(p.id))
    )
      throw new Error('Saved group must be one detached group snapshot.');
    return { id: entryId(item.id), name: cleanName(item.name), workspace };
  };
  let savedGroups: SavedGroup[] | undefined;
  if (v.savedGroups !== undefined) {
    if (!Array.isArray(v.savedGroups) || v.savedGroups.length > 2000)
      throw new Error('Saved group collection budget exceeded.');
    savedGroups = v.savedGroups.map(parseGroup);
    if (new Set(savedGroups.map((g) => g.id)).size !== savedGroups.length)
      throw new Error('Duplicate saved group IDs.');
  }
  return {
    version: 1,
    activeId: v.activeId,
    entries,
    ...(v.deleted !== undefined ? { deleted: parseEntry(v.deleted) } : {}),
    ...(savedGroups ? { savedGroups } : {}),
    ...(v.deletedGroup !== undefined
      ? { deletedGroup: parseGroup(v.deletedGroup) }
      : {}),
  };
}

export function saveGroup(
  library: WorkspaceLibrary,
  w: Workspace,
  groupId: string,
  identifier: string = id(),
): WorkspaceLibrary {
  const g = w.groups?.find((g) => g.id === groupId);
  if (!g) throw new Error('Select a group to save.');
  if (library.savedGroups?.some((g) => g.id === identifier))
    throw new Error('Saved group identifier already exists.');
  const places = groupPoints(w, groupId).map((p) => {
    const { groupId: legacy, ...rest } = p;
    void legacy;
    return rest;
  });
  const groupWorkspace = snapshot({
    ...initialWorkspace(),
    groupSchemaVersion: 2,
    places,
    groups: [{ ...g, pointIds: places.map((p) => p.id) }],
  });
  return {
    ...library,
    savedGroups: [
      ...(library.savedGroups ?? []),
      { id: entryId(identifier), name: g.name, workspace: groupWorkspace },
    ],
  };
}
export function addSavedGroup(
  w: Workspace,
  saved: SavedGroup,
  identifier: string = id(),
): Workspace {
  const source = snapshot(saved.workspace),
    g = source.groups?.[0];
  if (!g || source.groups?.length !== 1)
    throw new Error('Invalid saved group.');
  const points = [...w.places],
    ids: string[] = [];
  let sequence = points.reduce((n, p) => Math.max(n, p.sequence + 1), 0);
  for (const p of groupPoints(source, g.id)) {
    const existing = points.find((other) =>
      isDuplicate([{ ...other, id: 'coordinate-old' }], {
        ...p,
        id: 'coordinate-new',
      }),
    );
    if (existing) {
      ids.push(existing.id);
      continue;
    }
    const point = {
      ...p,
      id: points.some((other) => other.id === p.id) ? id() : p.id,
      sequence: sequence++,
    };
    points.push(point);
    ids.push(point.id);
  }
  const next = addGroup(
    { ...w, places: points },
    saved.name,
    g.color,
    identifier,
  );
  return {
    ...next,
    groups: next.groups!.map((item) =>
      item.id === identifier
        ? { ...g, id: identifier, name: saved.name, pointIds: ids }
        : item,
    ),
  };
}
export function renameSavedGroup(
  library: WorkspaceLibrary,
  identifier: string,
  name: string,
  color?: string,
): WorkspaceLibrary {
  const cleaned = cleanName(name);
  return {
    ...library,
    savedGroups: library.savedGroups?.map((saved) =>
      saved.id === identifier
        ? {
            ...saved,
            name: cleaned,
            workspace: updateGroup(
              saved.workspace,
              saved.workspace.groups![0].id,
              { name: cleaned, ...(color ? { color } : {}) },
            ),
          }
        : saved,
    ),
  };
}
export function duplicateSavedGroup(
  library: WorkspaceLibrary,
  identifier: string,
  nextId: string = id(),
): WorkspaceLibrary {
  const source = library.savedGroups?.find((g) => g.id === identifier);
  if (!source || library.savedGroups?.some((g) => g.id === nextId))
    throw new Error('Invalid saved group duplication.');
  return {
    ...library,
    savedGroups: [
      ...(library.savedGroups ?? []),
      {
        ...source,
        id: entryId(nextId),
        name: `${source.name.slice(0, 70)} copy`,
        workspace: snapshot(source.workspace),
      },
    ],
  };
}
export function deleteSavedGroup(
  library: WorkspaceLibrary,
  identifier: string,
): WorkspaceLibrary {
  const saved = library.savedGroups?.find((g) => g.id === identifier);
  if (!saved) throw new Error('Saved group no longer exists.');
  return {
    ...library,
    savedGroups: library.savedGroups?.filter((g) => g.id !== identifier),
    deletedGroup: saved,
  };
}
export function recoverSavedGroup(library: WorkspaceLibrary): WorkspaceLibrary {
  if (
    !library.deletedGroup ||
    library.savedGroups?.some((g) => g.id === library.deletedGroup!.id)
  )
    throw new Error('Saved group cannot be recovered.');
  const { deletedGroup, ...rest } = library;
  return {
    ...rest,
    savedGroups: [...(library.savedGroups ?? []), deletedGroup],
  };
}
export function exportCollection(library: WorkspaceLibrary): string {
  return JSON.stringify(
    {
      format: 'geolens-collection',
      version: 1,
      library: parseLibrary(JSON.stringify(library)),
    },
    null,
    2,
  );
}
export function importCollection(raw: string): WorkspaceLibrary {
  if (raw.length > 2_000_000)
    throw new Error('Collection file exceeds2MBimport budget.');
  const value = JSON.parse(raw);
  if (!value || value.format !== 'geolens-collection' || value.version !== 1)
    throw new Error('Unsupported collection file.');
  return parseLibrary(JSON.stringify(value.library));
}
export function readLibrary(
  storage: StorageAdapter,
  current: Workspace,
): { library: WorkspaceLibrary; warning: string; needsRecovery: boolean } {
  try {
    const raw = storage.getItem(LIBRARY_KEY);
    return {
      library: raw === null ? createLibrary(current) : parseLibrary(raw, true),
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
