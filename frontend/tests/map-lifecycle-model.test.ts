import { expect, test } from 'vitest';
import {
  DATA_COLORS,
  initialWorkspace,
  nextDataColor,
  restoreWorkspace,
  transition,
} from '../src/domain/workspace';
import type { Place, Workspace } from '../src/domain/types';
import {
  addGroup,
  addMembers,
  assignGroup,
  duplicateGroup,
  geographicalLayers,
  memberIds,
  moveMembers,
  recoverGroup,
  removeGroup,
  removeMembers,
  reorderMember,
  updateGroup,
  visiblePlaces,
} from '../src/features/groups/groups';
import {
  exportWorkspace,
  importWorkspace,
} from '../src/features/workspaces/interchange';
import {
  createEntry,
  createLibrary,
  openEntry,
} from '../src/features/workspaces/library';

/** Small seeded generator, so a failure can be repeated exactly. */
function generator(seed: number) {
  let state = seed;
  return (limit: number) => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % limit;
  };
}
const place = (n: number): Place => ({
  id: `p${n}`,
  name: `Place ${n}`,
  admin: 'India',
  countryCode: 'in',
  custom: false,
  kind: 'city',
  lat: 8 + (n % 25),
  lon: 70 + (n % 23) + n / 1000,
  sequence: n,
});

/** What must hold after every action, whatever happened before it. */
function check(w: Workspace, deleted: Set<string>, step: string) {
  const places = new Set(w.places.map((p) => p.id));
  const groups = new Set((w.groups ?? []).map((g) => g.id));
  const restored = restoreWorkspace(JSON.stringify(w));
  expect(restored.warning, step).toBeFalsy();
  expect(restored.workspace.places, step).toHaveLength(w.places.length);
  expect(restored.workspace.groups ?? [], step).toEqual(w.groups ?? []);
  expect(groups.size, step).toBe(w.groups?.length ?? 0);
  for (const g of w.groups ?? []) {
    const ids = memberIds(w, g);
    expect(new Set(ids).size, step).toBe(ids.length);
    expect(
      ids.every((id) => places.has(id)),
      step,
    ).toBe(true);
  }
  for (const p of w.places)
    if (p.groupId) expect(groups.has(p.groupId), step).toBe(true);
  // Nothing can be drawn for a deleted or hidden group.
  const visible = new Set(
    (w.groups ?? []).filter((g) => g.visible).map((g) => `group:${g.id}`),
  );
  for (const layer of geographicalLayers(w)) {
    expect(layer.id === '__ungrouped__' || visible.has(layer.id), step).toBe(
      true,
    );
    expect(
      layer.points.every((p) => places.has(p.id)),
      step,
    ).toBe(true);
  }
  for (const id of deleted) expect(groups.has(id), step).toBe(false);
  expect(
    visiblePlaces(w).every((p) => places.has(p.id)),
    step,
  ).toBe(true);
}

test.each(Array.from({ length: 24 }, (_, i) => i + 1))(
  'groups, places and saved maps agree after 120 mixed actions (sequence %i)',
  (seed) => {
    const pick = generator(seed);
    let w = initialWorkspace();
    let library = createLibrary(w);
    let counter = 0;
    const deleted = new Set<string>();
    let added = 0;
    for (let n = 0; n < 120; n++) {
      const ids = w.places.map((p) => p.id);
      const groups = (w.groups ?? []).map((g) => g.id);
      const id = ids[pick(Math.max(1, ids.length))];
      const group = groups[pick(Math.max(1, groups.length))];
      const some = ids.filter(() => pick(3) === 0);
      const before = w;
      const action = pick(20);
      if (action < 5)
        w = transition(w, {
          type: 'add',
          place: place(++counter),
          ...(group && pick(2) ? { groupId: group } : {}),
        });
      else if (action < 7) {
        const color = nextDataColor(w, 'group');
        const used = new Set((w.groups ?? []).map((g) => g.color));
        if (used.size < DATA_COLORS.length)
          expect(used.has(color), `sequence ${seed}`).toBe(false);
        w = addGroup(w, `Group ${n}`, color, `g${n}`);
      } else if (action === 7 && id) w = transition(w, { type: 'remove', id });
      else if (action === 8 && group) {
        w = removeGroup(w, group);
        deleted.add(group);
        expect(w.places.map((p) => p.id)).toEqual(ids);
      } else if (action === 9 && w.groupRecovery) {
        deleted.delete(w.groupRecovery.id);
        w = recoverGroup(w);
      } else if (action === 10 && id)
        w = assignGroup(w, id, pick(3) && group ? group : null);
      else if (action === 11 && group) w = addMembers(w, group, some);
      else if (action === 12 && group) w = removeMembers(w, group, some);
      else if (action === 13 && group) w = moveMembers(w, group, some);
      else if (action === 14 && group && id)
        w = reorderMember(w, group, id, pick(2) ? 1 : -1);
      else if (action === 15 && group) w = duplicateGroup(w, group, `g${n}`);
      else if (action === 16 && group)
        w = updateGroup(w, group, {
          visible: pick(2) === 0,
          mode: (['markers', 'path', 'shape', 'all', 'hull'] as const)[pick(5)],
        });
      else if (action === 17) w = importWorkspace(exportWorkspace(w));
      else if (action === 18) {
        // Open another map and come back: this one must return unchanged.
        const here = library.activeId;
        const away = createEntry(library, w, `Map ${n}`, `m${n}`);
        expect(
          away.entries.find((e) => e.id === away.activeId)?.workspace.places,
        ).toEqual([]);
        library = openEntry(away, initialWorkspace(), here);
        w = library.entries.find((e) => e.id === here)!.workspace;
        expect(w.places).toHaveLength(before.places.length);
        expect(w.groups ?? []).toEqual(before.groups ?? []);
      } else if (action === 19 && pick(4) === 0)
        w = transition(w, { type: 'clear' });
      added = Math.max(added, w.places.length);
      check(w, deleted, `sequence ${seed}, step ${n}, action ${action}`);
    }
    expect(added).toBeGreaterThan(5); // The sequence really did exercise places.
  },
);

test('a new group keeps its own colour when many places were added after the first group', () => {
  let w = transition(initialWorkspace(), { type: 'add', place: place(1) });
  w = addGroup(w, 'First', nextDataColor(w, 'group'), 'first');
  for (let n = 2; n < 9; n++)
    w = transition(w, { type: 'add', place: place(n) });
  expect(nextDataColor(w, 'group')).not.toBe(w.groups![0].color);
});
