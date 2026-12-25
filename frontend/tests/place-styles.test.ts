import { test, expect } from 'vitest';
import {
  initialWorkspace,
  transition,
  restoreWorkspace,
} from '../src/domain/workspace';
import {
  exportWorkspace,
  importWorkspace,
  mergeLocations,
} from '../src/features/workspaces/interchange';
import { markerGroupView, updateGroup } from '../src/features/groups/groups';

test('new places receive stable independent colors while group colors and legacy appearance remain intact', () => {
  let w = initialWorkspace();
  w.groups = [
    {
      id: 'existing',
      name: 'Existing group',
      color: '#2b3a9e',
      visible: true,
      pointIds: [],
    },
  ];
  for (const [sequence, name] of ['Ahmedabad', 'Jaipur'].entries()) {
    w = transition(w, {
      type: 'add',
      place: {
        id: name,
        name,
        sequence,
        lat: 23 + sequence,
        lon: 72,
        custom: false,
        countryCode: 'IN',
        kind: 'city',
        admin: '',
      },
    });
  }
  expect(w.places[0]).toMatchObject({ style: { color: expect.any(String) } });
  const saved = JSON.parse(exportWorkspace(w)).workspace;
  expect(saved.places[0].style.color).not.toBe('#2b3a9e');
  expect(saved.places[1].style.color).not.toBe(saved.places[0].style.color);
  expect(importWorkspace(exportWorkspace(w))).toEqual(w);
  const legacy = {
    ...initialWorkspace(),
    places: [{ ...w.places[0], style: undefined }],
  };
  const restored = restoreWorkspace(JSON.stringify(legacy));
  expect(restored.warning).toBe('');
  expect(restored.workspace.places[0]).not.toHaveProperty('style');
});

test('group display colors override individual colors without erasing them, and imported places stay unfocused with allocated colors', () => {
  const place = {
    id: 'a',
    name: 'Ahmedabad',
    sequence: 0,
    lat: 23,
    lon: 72,
    custom: false,
    countryCode: 'IN',
    kind: 'city',
    admin: '',
    style: { color: '#ad394b' },
  };
  let w = transition(initialWorkspace(), { type: 'add', place });
  w.groups = [
    {
      id: 'g',
      name: 'Group',
      color: '#2677a6',
      visible: true,
      pointIds: ['a'],
    },
  ];
  expect(markerGroupView(w).colors.get('a')).toBe('#2677a6');
  w = updateGroup(w, 'g', { visible: false });
  expect(markerGroupView(w).colors.get('a')).toBe('#ad394b');
  const merged = mergeLocations(initialWorkspace(), [
    { ...place, style: undefined },
  ]).workspace;
  expect(merged.selectedId).toBeNull();
  expect(merged.places[0]).toMatchObject({
    style: { color: expect.any(String) },
  });
});

test('place style edits are validated and round-trip without changing identity, coordinates or memberships', () => {
  const place = {
    id: 'a',
    name: 'Ahmedabad',
    sequence: 0,
    lat: 23,
    lon: 72,
    custom: false,
    countryCode: 'IN',
    kind: 'city',
    admin: '',
  };
  const w = transition(initialWorkspace(), { type: 'add', place });
  const styled = transition(w, {
    type: 'place-style',
    id: 'a',
    style: {
      color: '#ad394b',
      shape: 'diamond',
      size: 40,
      labels: true,
      label: '<img onerror=alert(1)>',
    },
  });
  expect(styled.places[0]).toMatchObject({
    ...place,
    style: {
      color: '#ad394b',
      shape: 'diamond',
      size: 40,
      labels: true,
      label: '<img onerror=alert(1)>',
    },
  });
  expect(importWorkspace(exportWorkspace(styled))).toEqual(styled);
  for (const style of [
    { color: 'url(evil)' },
    { color: '#ad394b', size: 1000 },
    { color: '#ad394b', shape: 'script' },
    { color: '#ad394b', label: 'x'.repeat(81) },
  ]) {
    expect(
      restoreWorkspace(JSON.stringify({ ...w, places: [{ ...place, style }] }))
        .warning,
    ).not.toBe('');
  }
});
