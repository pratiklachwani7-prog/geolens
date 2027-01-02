import { newId } from '../../domain/webCrypto';
import type {
  Place,
  Workspace,
  WorkspaceGroup,
  Mode,
} from '../../domain/types';
import { DATA_COLORS } from '../../domain/workspace';

export const GROUP_COLORS = DATA_COLORS;
export type GroupStyle = Partial<
  Pick<
    WorkspaceGroup,
    | 'name'
    | 'color'
    | 'visible'
    | 'mode'
    | 'lineStyle'
    | 'lineWidth'
    | 'fillOpacity'
  >
>;
export function memberIds(
  w: Pick<Workspace, 'places'>,
  g: WorkspaceGroup,
): string[] {
  return (
    g.pointIds ?? w.places.filter((p) => p.groupId === g.id).map((p) => p.id)
  );
}
export function groupPoints(
  w: Pick<Workspace, 'places' | 'groups'>,
  id: string,
): Place[] {
  const g = w.groups?.find((g) => g.id === id);
  if (!g) return [];
  const places = new Map(w.places.map((p) => [p.id, p]));
  return memberIds(w, g).flatMap((id) =>
    places.has(id) ? [places.get(id)!] : [],
  );
}
function canonical(w: Workspace): Workspace {
  return {
    ...w,
    groupSchemaVersion: 2,
    groups: (w.groups ?? []).map((g) => ({ ...g, pointIds: memberIds(w, g) })),
  };
}

const colorValid = (color: string) => /^#[0-9a-f]{6}$/i.test(color);
export function addGroup(
  workspace: Workspace,
  name: string,
  color: string,
  identifier: string = newId(),
): Workspace {
  if (
    !name.trim() ||
    name.trim().length > 80 ||
    !colorValid(color) ||
    !identifier ||
    identifier.length > 200
  )
    throw new Error('Use a group name of 1–80 characters and a valid color.');
  const groups = workspace.groups ?? [];
  if (groups.length >= 2000 || groups.some((g) => g.id === identifier))
    throw new Error(
      'Group identifier already exists or collection limit reached.',
    );
  return {
    ...workspace,
    groupSchemaVersion: 2,
    groups: [
      ...groups,
      {
        id: identifier,
        name: name.trim(),
        color,
        visible: true,
        pointIds: [],
        mode: 'markers',
        lineStyle: 'solid',
        lineWidth: 3,
        fillOpacity: 0.18,
      },
    ],
  };
}
export function updateGroup(
  workspace: Workspace,
  identifier: string,
  changes: GroupStyle,
): Workspace {
  if (
    changes.name !== undefined &&
    (!changes.name.trim() || changes.name.trim().length > 80)
  )
    throw new Error('Use a group name of 1–80 characters.');
  if (changes.color !== undefined && !colorValid(changes.color))
    throw new Error('Invalid group color.');
  if (
    changes.mode !== undefined &&
    !['markers', 'path', 'shape', 'all', 'hull'].includes(changes.mode)
  )
    throw new Error('Invalid group mode.');
  if (
    changes.lineStyle !== undefined &&
    !['solid', 'dashed'].includes(changes.lineStyle)
  )
    throw new Error('Invalid line style.');
  if (
    changes.lineWidth !== undefined &&
    (!Number.isFinite(changes.lineWidth) ||
      changes.lineWidth < 1 ||
      changes.lineWidth > 8)
  )
    throw new Error('Line width must be 1–8.');
  if (
    changes.fillOpacity !== undefined &&
    (!Number.isFinite(changes.fillOpacity) ||
      changes.fillOpacity < 0 ||
      changes.fillOpacity > 1)
  )
    throw new Error('Opacity must be 0–1.');
  return {
    ...workspace,
    groups: (workspace.groups ?? []).map((g) =>
      g.id === identifier
        ? {
            ...g,
            ...changes,
            ...(changes.name !== undefined
              ? { name: changes.name.trim() }
              : {}),
          }
        : g,
    ),
  };
}
export function assignGroup(
  workspace: Workspace,
  placeId: string,
  groupId: string | null,
): Workspace {
  if (
    !workspace.places.some((p) => p.id === placeId) ||
    (groupId !== null &&
      !(workspace.groups ?? []).some((g) => g.id === groupId))
  )
    throw new Error('Selected group does not exist.');
  const next = canonical(workspace);
  return {
    ...next,
    groups: next.groups?.map((g) => ({
      ...g,
      pointIds: [
        ...g.pointIds!.filter((id) => id !== placeId),
        ...(g.id === groupId ? [placeId] : []),
      ],
    })),
    places: next.places.map((p) => {
      if (p.id !== placeId) return p;
      const { groupId: previous, ...ungrouped } = p;
      void previous;
      return groupId === null ? ungrouped : { ...ungrouped, groupId };
    }),
  };
}
export function removeGroup(
  workspace: Workspace,
  identifier: string,
): Workspace {
  const old = workspace.groups?.find((g) => g.id === identifier);
  if (!old) return workspace;
  const hasUngrouped = (w: Workspace) => {
    const members = new Set(w.groups?.flatMap((g) => memberIds(w, g)));
    return w.places.some((p) => !members.has(p.id));
  };
  const next: Workspace = {
    ...workspace,
    groupRecovery: { ...old, pointIds: memberIds(workspace, old) },
    groups: (workspace.groups ?? []).filter((g) => g.id !== identifier),
    places: workspace.places.map((p) => {
      if (p.groupId !== identifier) return p;
      const { groupId, ...rest } = p;
      void groupId;
      return rest;
    }),
  };
  // Freed places would be joined again by the map-wide mode, so the deleted
  // group would seem to remain. If nothing else used that mode, turn it off and
  // keep the look of groups that inherit it.
  const mode = workspace.settings.mode;
  if (mode === 'markers' || hasUngrouped(workspace) || !hasUngrouped(next))
    return next;
  return {
    ...next,
    settings: { ...next.settings, mode: 'markers' },
    groupRecovery: { ...next.groupRecovery!, mode: old.mode ?? mode },
    groups: next.groups!.map((g) => ({ ...g, mode: g.mode ?? mode })),
  };
}
export function recoverGroup(w: Workspace): Workspace {
  const g = w.groupRecovery;
  if (!g) throw new Error('No removed group is available.');
  if (w.groups?.some((item) => item.id === g.id))
    throw new Error('Recovery identifier already exists.');
  const valid = new Set(w.places.map((p) => p.id)),
    { groupRecovery: ignored, ...rest } = w;
  void ignored;
  return {
    ...rest,
    groups: [
      ...(w.groups ?? []),
      { ...g, pointIds: (g.pointIds ?? []).filter((id) => valid.has(id)) },
    ],
  };
}
export function visiblePlaces(
  workspace: Pick<Workspace, 'places' | 'groups'>,
): Place[] {
  const membership = new Set<string>(),
    shown = new Set<string>();
  for (const g of workspace.groups ?? [])
    for (const id of memberIds(workspace, g)) {
      membership.add(id);
      if (g.visible) shown.add(id);
    }
  return workspace.places.filter(
    (p) => !membership.has(p.id) || shown.has(p.id),
  );
}
export function groupColor(workspace: Workspace, place: Place): string {
  return (
    workspace.groups?.find(
      (g) => g.visible && memberIds(workspace, g).includes(place.id),
    )?.color ?? workspace.settings.markerColor
  );
}

export function addMembers(
  w: Workspace,
  groupId: string,
  ids: string[],
): Workspace {
  const next = canonical(w),
    valid = new Set(w.places.map((p) => p.id));
  if (
    !next.groups?.some((g) => g.id === groupId) ||
    ids.some((id) => !valid.has(id))
  )
    throw new Error('Unknown group or location.');
  return {
    ...next,
    groups: next.groups.map((g) =>
      g.id === groupId
        ? { ...g, pointIds: [...new Set([...g.pointIds!, ...ids])] }
        : g,
    ),
  };
}
export function removeMembers(
  w: Workspace,
  groupId: string,
  ids: string[],
): Workspace {
  const next = canonical(w),
    removed = new Set(ids);
  return {
    ...next,
    groups: next.groups?.map((g) =>
      g.id === groupId
        ? { ...g, pointIds: g.pointIds!.filter((id) => !removed.has(id)) }
        : g,
    ),
    places: next.places.map((p) => {
      if (p.groupId !== groupId || !removed.has(p.id)) return p;
      const { groupId: old, ...rest } = p;
      void old;
      return rest;
    }),
  };
}
export function moveMembers(
  w: Workspace,
  groupId: string,
  ids: string[],
): Workspace {
  let next = canonical(w);
  for (const g of next.groups ?? []) next = removeMembers(next, g.id, ids);
  return addMembers(next, groupId, ids);
}
export function reorderMember(
  w: Workspace,
  groupId: string,
  id: string,
  delta: number,
): Workspace {
  const next = canonical(w),
    g = next.groups?.find((g) => g.id === groupId);
  if (!g) throw new Error('Unknown group.');
  const ids = [...g.pointIds!],
    index = ids.indexOf(id),
    target = index + delta;
  if (index < 0 || target < 0 || target >= ids.length) return w;
  [ids[index], ids[target]] = [ids[target], ids[index]];
  return {
    ...next,
    groups: next.groups!.map((item) =>
      item.id === groupId ? { ...item, pointIds: ids } : item,
    ),
  };
}
export function duplicateGroup(
  w: Workspace,
  groupId: string,
  id: string = newId(),
): Workspace {
  const g = w.groups?.find((g) => g.id === groupId);
  if (!g) throw new Error('Unknown group.');
  const next = addGroup(w, `${g.name.slice(0, 70)} copy`, g.color, id);
  return {
    ...canonical(next),
    groups: next.groups!.map((item) =>
      item.id === id
        ? {
            ...g,
            id,
            name: `${g.name.slice(0, 70)} copy`,
            pointIds: [...memberIds(w, g)],
          }
        : item,
    ),
  };
}
export type GeographicalLayer = {
  id: string;
  name: string;
  points: Place[];
  color: string;
  mode: Mode;
  width: number;
  opacity: number;
  dashed: boolean;
  dashPattern?: string;
  lineOpacity?: number;
  casing?: boolean;
  fill: boolean;
};
export function geographicalLayers(
  w: Pick<Workspace, 'places' | 'groups' | 'settings'>,
): GeographicalLayer[] {
  const index = new Map(w.places.map((p) => [p.id, p])),
    membership = new Set<string>();
  const layers: GeographicalLayer[] = [];
  for (const g of w.groups ?? []) {
    const ids = memberIds(w, g);
    ids.forEach((id) => membership.add(id));
    if (g.visible)
      layers.push({
        id: `group:${g.id}`,
        name: g.name,
        points: ids.flatMap((id) => (index.has(id) ? [index.get(id)!] : [])),
        color: g.color,
        mode: g.mode ?? w.settings.mode,
        width: g.lineWidth ?? w.settings.lineWidth,
        opacity: g.fillOpacity ?? 0.18,
        dashed: g.lineStyle === 'dashed',
        fill: w.settings.fill,
      });
  }
  layers.unshift({
    id: '__ungrouped__',
    name: 'Ungrouped',
    points: w.places.filter((p) => !membership.has(p.id)),
    color: w.settings.lineColor,
    mode: w.settings.mode,
    width: w.settings.lineWidth,
    opacity: 0.18,
    dashed: false,
    fill: w.settings.fill,
  });
  return layers;
}
export function markerGroupView(
  w: Pick<Workspace, 'places' | 'groups' | 'settings'>,
) {
  const membership = new Map<string, { names: string[]; colors: string[] }>();
  for (const g of w.groups ?? [])
    if (g.visible)
      memberIds(w, g).forEach((id, index) => {
        const entry = membership.get(id) ?? { names: [], colors: [] };
        entry.names.push(`${g.name} #${index + 1}`);
        entry.colors.push(g.color);
        membership.set(id, entry);
      });
  return {
    colors: new Map(
      w.places.map((p) => [
        p.id,
        membership.get(p.id)?.colors[0] ??
          p.style?.color ??
          w.settings.markerColor,
      ]),
    ),
    identities: new Map(
      w.places.map((p) => [
        p.id,
        membership.has(p.id)
          ? `${p.name} — ${membership.get(p.id)!.names.join('; ')}`
          : p.name,
      ]),
    ),
    sharedColors: new Map(
      [...membership].map(([id, value]) => [id, value.colors]),
    ),
  };
}
