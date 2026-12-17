import type { Place, Workspace, WorkspaceGroup } from '../../domain/types';

const colorValid = (color: string) => /^#[0-9a-f]{6}$/i.test(color);
export function addGroup(
  workspace: Workspace,
  name: string,
  color: string,
  identifier: string = crypto.randomUUID(),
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
  if (groups.length >= 200 || groups.some((g) => g.id === identifier))
    throw new Error(
      'Group identifier already exists or collection limit reached.',
    );
  return {
    ...workspace,
    groups: [
      ...groups,
      { id: identifier, name: name.trim(), color, visible: true },
    ],
  };
}
export function updateGroup(
  workspace: Workspace,
  identifier: string,
  changes: Partial<Pick<WorkspaceGroup, 'name' | 'color' | 'visible'>>,
): Workspace {
  if (
    changes.name !== undefined &&
    (!changes.name.trim() || changes.name.trim().length > 80)
  )
    throw new Error('Use a group name of 1–80 characters.');
  if (changes.color !== undefined && !colorValid(changes.color))
    throw new Error('Invalid group color.');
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
    groupId !== null &&
    !(workspace.groups ?? []).some((g) => g.id === groupId)
  )
    throw new Error('Selected group does not exist.');
  return {
    ...workspace,
    places: workspace.places.map((p) => {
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
  return {
    ...workspace,
    groups: (workspace.groups ?? []).filter((g) => g.id !== identifier),
    places: workspace.places.map((p) => {
      if (p.groupId !== identifier) return p;
      const { groupId, ...rest } = p;
      void groupId;
      return rest;
    }),
  };
}
export function visiblePlaces(workspace: Workspace): Place[] {
  const hidden = new Set(
    (workspace.groups ?? []).filter((g) => !g.visible).map((g) => g.id),
  );
  return workspace.places.filter((p) => !p.groupId || !hidden.has(p.groupId));
}
export function groupColor(workspace: Workspace, place: Place): string {
  return (
    workspace.groups?.find((g) => g.id === place.groupId)?.color ??
    workspace.settings.markerColor
  );
}
