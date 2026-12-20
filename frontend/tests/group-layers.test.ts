import { describe, expect, it } from 'vitest';
import { initialWorkspace, restoreWorkspace } from '../src/domain/workspace';
import * as groups from '../src/features/groups/groups';

describe('independent group workspace contract', () => {
  it('keeps legacy single membership readable and explicitly migrates on additive assignment', () => {
    const w = initialWorkspace();
    w.settings.mode = 'path';
    w.places = [
      {
        id: 'a',
        name: 'A',
        lat: 0,
        lon: 0,
        kind: 'custom',
        admin: '',
        countryCode: '',
        custom: true,
        sequence: 0,
        groupId: 'legacy',
      },
    ];
    w.groups = [
      { id: 'legacy', name: 'Legacy', color: '#1144cc', visible: true },
    ];
    const old = restoreWorkspace(JSON.stringify(w));
    expect(old.warning).toBe('');
    expect(groups.geographicalLayers(old.workspace)[1]).toMatchObject({
      mode: 'path',
      color: '#1144cc',
    });
    const next = groups.addMembers(
      groups.addGroup(old.workspace, 'Second', '#ee6655', 'second'),
      'second',
      ['a'],
    );
    expect(groups.groupPoints(next, 'legacy')).toHaveLength(1);
    expect(groups.groupPoints(next, 'second')).toHaveLength(1);
    expect(next.places).toHaveLength(1);
  });
  it.each([
    { pointIds: ['unknown'] },
    { pointIds: ['a', 'a'] },
    { mode: 'roads' },
    { color: 'url(evil)' },
    { lineWidth: 9 },
    { fillOpacity: -1 },
    { lineStyle: 'eval' },
  ])('rejects malformed imported group extension %j', (changes) => {
    const w = initialWorkspace();
    w.places = [
      {
        id: 'a',
        name: 'A',
        lat: 0,
        lon: 0,
        kind: 'custom',
        admin: '',
        countryCode: '',
        custom: true,
        sequence: 0,
      },
    ];
    const group = {
      id: 'g',
      name: 'G',
      color: '#1144cc',
      visible: true,
      pointIds: ['a'],
      ...changes,
    };
    expect(
      restoreWorkspace(JSON.stringify({ ...w, groups: [group] })).warning,
    ).not.toBe('');
  });
  it('recovers a deleted group after reload and prunes references when a place is removed', async () => {
    const { transition } = await import('../src/domain/workspace');
    const w = initialWorkspace();
    w.places = [
      {
        id: 'a',
        name: 'A',
        lat: 0,
        lon: 0,
        kind: 'custom',
        admin: '',
        countryCode: '',
        custom: true,
        sequence: 0,
      },
    ];
    let next = groups.removeGroup(
      groups.addMembers(groups.addGroup(w, 'G', '#1144cc', 'g'), 'g', ['a']),
      'g',
    );
    next = restoreWorkspace(JSON.stringify(next)).workspace;
    expect(groups.groupPoints(groups.recoverGroup(next), 'g')).toHaveLength(1);
    next = transition(next, { type: 'remove', id: 'a' });
    expect(restoreWorkspace(JSON.stringify(next)).warning).toBe('');
    expect(groups.groupPoints(groups.recoverGroup(next), 'g')).toHaveLength(0);
  });
  it('restores shared ordered membership and independent styles without cloning places', () => {
    const w = initialWorkspace();
    w.places = ['a', 'b', 'c'].map((id, i) => ({
      id,
      name: id,
      lat: i,
      lon: i,
      kind: 'custom',
      admin: '',
      countryCode: '',
      custom: true,
      sequence: i,
    }));
    Object.assign(w, {
      groupSchemaVersion: 2,
      groups: [
        {
          id: 'blue',
          name: 'Blue',
          color: '#1144cc',
          visible: true,
          pointIds: ['b', 'a'],
          mode: 'path',
          lineStyle: 'dashed',
          lineWidth: 3,
          fillOpacity: 0.2,
        },
        {
          id: 'coral',
          name: 'Coral',
          color: '#ee6655',
          visible: true,
          pointIds: ['a', 'c'],
          mode: 'shape',
        },
      ],
    });
    const result = restoreWorkspace(JSON.stringify(w));
    expect(result.warning).toBe('');
    expect(result.workspace.groups?.[0]).toMatchObject({
      pointIds: ['b', 'a'],
      mode: 'path',
      lineStyle: 'dashed',
      lineWidth: 3,
      fillOpacity: 0.2,
    });
    expect(result.workspace.groups?.[1]).toMatchObject({
      pointIds: ['a', 'c'],
      mode: 'shape',
    });
    expect(result.workspace.places).toHaveLength(3);
  });
  it('adds shared members, moves without cloning, keeps independent order and deletion keeps places', () => {
    let w = initialWorkspace();
    w.places = ['a', 'b', 'c'].map((id, i) => ({
      id,
      name: id,
      lat: i,
      lon: i,
      kind: 'custom',
      admin: '',
      countryCode: '',
      custom: true,
      sequence: i,
    }));
    w = groups.addGroup(w, 'A', '#1144cc', 'A');
    w = groups.addGroup(w, 'B', '#ee6655', 'B');
    w = groups.addMembers(w, 'A', ['b', 'a']);
    w = groups.addMembers(w, 'B', ['a', 'c']);
    expect(groups.groupPoints(w, 'A').map((p) => p.id)).toEqual(['b', 'a']);
    expect(groups.groupPoints(w, 'B').map((p) => p.id)).toEqual(['a', 'c']);
    w = groups.reorderMember(w, 'A', 'a', -1);
    expect(groups.groupPoints(w, 'A').map((p) => p.id)).toEqual(['a', 'b']);
    expect(groups.groupPoints(w, 'B').map((p) => p.id)).toEqual(['a', 'c']);
    w = groups.updateGroup(w, 'A', { visible: false, mode: 'shape' });
    expect(groups.visiblePlaces(w).map((p) => p.id)).toEqual(['a', 'c']);
    w = groups.assignGroup(w, 'a', 'A');
    expect(groups.groupPoints(w, 'B').map((p) => p.id)).toEqual(['c']);
    w = groups.duplicateGroup(w, 'B', 'copy');
    expect(groups.groupPoints(w, 'copy').map((p) => p.id)).toEqual(['c']);
    w = groups.removeGroup(w, 'A');
    expect(w.places).toHaveLength(3);
    expect(groups.visiblePlaces(w)).toHaveLength(3);
  });
  it('rejects unknown/duplicate membership and future schema, prunes removed references', async () => {
    const { transition } = await import('../src/domain/workspace');
    const w = initialWorkspace();
    w.places = [
      {
        id: 'a',
        name: 'A',
        lat: 0,
        lon: 0,
        kind: 'custom',
        admin: '',
        countryCode: '',
        custom: true,
        sequence: 0,
      },
    ];
    const grouped = groups.addMembers(
      groups.addGroup(w, 'A', '#1144cc', 'A'),
      'A',
      ['a'],
    );
    expect(() => groups.addMembers(grouped, 'A', ['missing'])).toThrow();
    expect(
      restoreWorkspace(JSON.stringify({ ...grouped, groupSchemaVersion: 99 }))
        .warning,
    ).not.toBe('');
    const removed = transition(grouped, { type: 'remove', id: 'a' });
    expect(restoreWorkspace(JSON.stringify(removed)).warning).toBe('');
    expect(groups.groupPoints(removed, 'A')).toEqual([]);
  });
});
