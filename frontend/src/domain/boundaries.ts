import type { FeatureCollection, Feature } from 'geojson';

export function selectBoundaries(
  data: FeatureCollection,
  places: { kind: string; countryCode: string; name: string }[],
): { features: Feature[]; missing: string[] } {
  const features: Feature[] = [],
    missing: string[] = [];
  for (const p of places) {
    if (!['country', 'state', 'administrative'].includes(p.kind)) continue;
    const feature =
      p.kind === 'country'
        ? data.features.find((f) => f.properties?.code === p.countryCode)
        : undefined;
    if (feature) {
      if (!features.includes(feature)) features.push(feature);
    } else missing.push(p.name);
  }
  return { features, missing };
}
