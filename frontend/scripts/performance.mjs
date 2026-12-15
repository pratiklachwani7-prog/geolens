import { performance } from 'node:perf_hooks';
import { writeFileSync } from 'node:fs';
import { cpus, totalmem, freemem, platform } from 'node:os';
import { hull, visualization, distanceKm } from '../src/domain/spatial.ts';

const points = Array.from({ length: 1000 }, (_, i) => ({
  lat: 18 + (i % 37) * 0.1,
  lon: 70 + Math.floor(i / 37) * 0.1,
}));
const measure = (operation) => {
  operation();
  const samples = [];
  for (let i = 0; i < 30; i++) {
    const start = performance.now();
    operation();
    samples.push(performance.now() - start);
  }
  samples.sort((a, b) => a - b);
  return { medianMs: samples[15], maxMs: samples.at(-1), runs: samples.length };
};
const result = {
  node: process.version,
  platform: platform(),
  cpu: cpus()[0].model,
  totalMemoryMB: Math.round(totalmem() / 1048576),
  freeMemoryMB: Math.round(freemem() / 1048576),
  points: 1000,
  hull: measure(() => hull(points)),
  path: measure(() => visualization(points, 'path')),
  allPairs50: measure(() => visualization(points.slice(0, 50), 'all')),
  guard1000: measure(() => visualization(points, 'all')),
  distance1000: measure(() => {
    for (let i = 1; i < points.length; i++)
      distanceKm(points[i - 1], points[i]);
  }),
  note: 'Algorithm timings only. Not a marker-rendering or public-service benchmark.',
};
writeFileSync(
  '../docs/evidence/algorithm-performance.json',
  JSON.stringify(result, null, 2),
);
console.log(JSON.stringify(result, null, 2));
