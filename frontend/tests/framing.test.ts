import { expect, test } from 'vitest';
import { framePadding } from '../src/map/framing';

test('fitted pins stay below the map buttons and keep room on a short map', () => {
  const phone = framePadding({ x: 390, y: 350 }, 56);
  expect(phone.paddingTopLeft[1]).toBe(138);
  expect(phone.paddingBottomRight[1]).toBe(48);
  for (const y of [120, 200, 350, 900]) {
    const { paddingTopLeft, paddingBottomRight } = framePadding(
      { x: 320, y },
      56,
    );
    expect(
      y - paddingTopLeft[1] - paddingBottomRight[1],
    ).toBeGreaterThanOrEqual(Math.floor(y / 3) - 1);
    expect(320 - 2 * paddingTopLeft[0]).toBeGreaterThan(150);
  }
});

test('label room is given up only when asked, and the pin always fits', () => {
  const size = { x: 390, y: 350 };
  const roomy = framePadding(size, 56).paddingTopLeft[1],
    tight = framePadding(size, 56, false).paddingTopLeft[1];
  expect(roomy - tight).toBe(30);
  expect(tight).toBeGreaterThanOrEqual(56 + 52);
});
