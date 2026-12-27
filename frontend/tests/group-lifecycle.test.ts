import { describe, expect, it } from 'vitest';
import type { Workspace } from '../src/domain/types';
import {
  initialWorkspace,
  restoreWorkspace,
  transition,
} from '../src/domain/workspace';
import {
  addGroup,
  addMembers,
  moveMembers,
  removeMembers,
  removeGroup,
  recoverGroup,
  updateGroup,
  memberIds,
  geographicalLayers,
  visiblePlaces,
} from '../src/features/groups/groups';
import {
  exportWorkspace,
  importWorkspace,
} from '../src/features/workspaces/interchange';

describe('owner group lifecycle invariants', () => {
  it.each(['legacy', 'ordered'] as const)(
    'preserves authoritative membership and deletion across %s snapshots and repeated cycles',
    (schema) => {
      let w = initialWorkspace();
      w.settings.theme = 'grid';
      w.settings.mode = 'markers';
      w.places = Array.from({ length: 6 }, (_, i) => ({
        id: `p${i}`,
        name: `Owner point ${i}`,
        lat: 20 + i,
        lon: 70 + i,
        kind: 'custom',
        admin: '',
        countryCode: '',
        custom: true,
        sequence: i,
        ...(i < 4 ? { groupId: i < 2 ? 'first' : 'second' } : {}),
      }));
      w.groups = [
        { id: 'first', name: 'First', color: '#2255aa', visible: true },
        { id: 'second', name: 'Second', color: '#ad394b', visible: true },
      ];
      if (schema === 'ordered') {
        w.groupSchemaVersion = 2;
        w.groups = w.groups.map((g) => ({
          ...g,
          pointIds: w.places.filter((p) => p.groupId === g.id).map((p) => p.id),
        }));
      }
      const expected = new Map<string, string[]>([
        ['first', ['p0', 'p1']],
        ['second', ['p2', 'p3']],
      ]);
      const camera = w.camera;
      function check(next: Workspace) {
        w = next;
        const active = new Set(w.groups?.map((g) => g.id));
        const places = new Set(w.places.map((p) => p.id));
        expect(active.size).toBe(w.groups?.length ?? 0);
        expect(active).toEqual(new Set(expected.keys()));
        for (const group of w.groups ?? []) {
          const members = memberIds(w, group);
          expect(members).toEqual(expected.get(group.id));
          expect(new Set(members).size).toBe(members.length);
          expect(members.every((id) => places.has(id))).toBe(true);
        }
        expect(w.places.every((p) => !p.groupId || active.has(p.groupId))).toBe(
          true,
        );
        expect(
          geographicalLayers(w)
            .filter((l) => l.id.startsWith('group:'))
            .map((l) => l.id),
        ).toEqual(
          (w.groups ?? []).filter((g) => g.visible).map((g) => `group:${g.id}`),
        );
        const restored = restoreWorkspace(JSON.stringify(w));
        expect(restored.warning).toBe('');
        const imported = importWorkspace(exportWorkspace(w));
        expect(imported.groups).toEqual(restored.workspace.groups);
        expect(imported.places).toEqual(restored.workspace.places);
        expect(w.camera).toEqual(camera);
      }
      check(w);
      expected.set('empty', []);
      check(addGroup(w, 'Empty', '#147d70', 'empty'));
      expected.set('first', ['p0', 'p1', 'p2', 'p3']);
      check(addMembers(w, 'first', ['p2', 'p3']));
      expected.set('first', ['p0', 'p2', 'p3']);
      expected.set('empty', ['p1', 'p4']);
      check(moveMembers(w, 'empty', ['p1', 'p4']));
      expected.set('empty', ['p4']);
      check(removeMembers(w, 'empty', ['p1']));
      check(
        updateGroup(w, 'first', {
          name: 'Renamed',
          color: '#7755bb',
          mode: 'hull',
        }),
      );
      check(updateGroup(w, 'first', { visible: false }));
      expect(visiblePlaces(w).map((p) => p.id)).not.toContain('p0');
      expect(visiblePlaces(w).map((p) => p.id)).toContain('p2');
      check(updateGroup(w, 'first', { visible: true }));
      const recoverable = [...expected.get('first')!];
      expected.delete('first');
      check(removeGroup(w, 'first'));
      expect(w.places).toHaveLength(6);
      for (const [id, members] of expected)
        expected.set(
          id,
          members.filter((p) => p !== 'p0'),
        );
      check(transition(w, { type: 'remove', id: 'p0' }));
      expected.set(
        'first',
        recoverable.filter((p) => p !== 'p0'),
      );
      check(recoverGroup(w));
      for (const id of ['first', 'second', 'empty']) {
        expected.delete(id);
        check(removeGroup(w, id));
      }
      expect(w.places).toHaveLength(5);
      expect(visiblePlaces(w)).toHaveLength(5);
      for (let cycle = 0; cycle < 10; cycle++) {
        const id = `fresh:${cycle}`;
        expected.set(id, []);
        check(addGroup(w, `Fresh ${cycle}`, '#2255aa', id));
        expected.set(id, ['p1', 'p2']);
        check(addMembers(w, id, ['p1', 'p2']));
        check(updateGroup(w, id, { mode: 'path', visible: cycle % 2 === 0 }));
        expected.delete(id);
        check(removeGroup(w, id));
      }
      expect(w.groups).toEqual([]);
      expect(w.places).toHaveLength(5);
      check(transition(w, { type: 'clear' }));
      expect(w.places).toEqual([]);
      expect(
        geographicalLayers(w).every((layer) => layer.points.length === 0),
      ).toBe(true);
    },
  );
});
