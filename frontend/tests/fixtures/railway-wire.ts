import type { Page, BrowserContext } from '@playwright/test';
import original from './railway-synthetic.json' with { type: 'json' };

/** Existing owned loop/null/shared fixtures in the documented Loko wire shape.
 * Unique train numbers replace the old deliberately duplicated synthetic number.
 * Never imported by production code or fetched from a public provider. */
export function railwayWires() {
  return original.map((service, index) => ({
    train_number: String(90001 + index),
    train_name: service.train.name.replace('Synthetic ', 'Contract '),
    running_days: '1010101',
    stations: service.stops.map((stop) => {
      const station = service.stations.find((s) => s.id === stop.stationId)!;
      return {
        code: station.code.replace('_', ''),
        name: station.name.replace('Synthetic ', 'Contract '),
        lat: station.lat,
        lng: station.lon,
        arr_time: stop.arrival?.time ?? '',
        dep_time: stop.departure?.time ?? '',
        day: (stop.arrival?.dayOffset ?? stop.departure?.dayOffset ?? 0) + 1,
        distance_km: stop.distanceKm,
        is_stop: true,
      };
    }),
  }));
}
export async function mockRailways(
  context: BrowserContext,
  wires = railwayWires(),
) {
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (['127.0.0.1', 'localhost'].includes(url.hostname))
      return route.continue();
    if (url.hostname !== 'lokox.devh.in') return route.abort('blockedbyclient');
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
    };
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers });
    if (url.pathname.endsWith('/search/train')) {
      const q = (url.searchParams.get('q') ?? '').toLowerCase();
      return route.fulfill({
        headers,
        json: wires
          .filter((s) =>
            /^\d+$/.test(q)
              ? s.train_number === q
              : s.train_name.toLowerCase().includes(q),
          )
          .map((s) => ({ [s.train_number]: s.train_name })),
      });
    }
    if (url.pathname.endsWith('/train/schedule'))
      return route.fulfill({
        headers,
        json: wires.find(
          (s) => s.train_number === route.request().postDataJSON().train,
        ),
      });
    if (url.pathname.endsWith('/search/station')) {
      const q = (url.searchParams.get('q') ?? '').toLowerCase();
      const stations = [
        ...new Map(
          wires
            .flatMap((s) => s.stations)
            .map((s) => [s.code, { code: s.code, name: s.name }]),
        ).values(),
      ];
      return route.fulfill({
        headers,
        json: stations.filter(
          (s) =>
            s.code.toLowerCase().includes(q) ||
            s.name.toLowerCase().includes(q),
        ),
      });
    }
    if (url.pathname.endsWith('/search/route')) {
      const query = route.request().postDataJSON();
      const found = wires.filter((s) =>
        s.stations.some(
          (a, i) =>
            a.code === query.from &&
            s.stations.slice(i + 1).some((b) => b.code === query.to),
        ),
      );
      return route.fulfill({
        headers,
        json: {
          ...query,
          count: found.length,
          trains: found.map((s) => ({
            number: s.train_number,
            name: s.train_name,
            from_stop: { stn_code: query.from },
            to_stop: { stn_code: query.to },
            runs_today: true,
          })),
        },
      });
    }
    return route.abort('blockedbyclient');
  });
}
export async function previewTrain(page: Page, number: string) {
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill(number);
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(800);
  await page
    .getByRole('button', { name: new RegExp(`^Preview journey .* ${number}$`) })
    .click();
  await page.clock.runFor(800);
}
export async function addTrain(page: Page, number: string) {
  await previewTrain(page, number);
  await page
    .getByRole('button', { name: new RegExp(`^Add journey ${number}`) })
    .click();
}
export async function newTrainSearch(page: Page) {
  await page.getByRole('button', { name: 'New search', exact: true }).click();
  await page.clock.runFor(800);
}
