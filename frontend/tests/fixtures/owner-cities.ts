/** Owner scenario with illustrative city centers in the Photon wire contract.
 * These are deterministic local responses, never a captured live enquiry. */
export const ownerCities = [
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lon: 72.5714 },
  { name: 'Vadodara', state: 'Gujarat', lat: 22.3072, lon: 73.1812 },
  { name: 'Dahod', state: 'Gujarat', lat: 22.83, lon: 74.25 },
  { name: 'Surat', state: 'Gujarat', lat: 21.1702, lon: 72.8311 },
  { name: 'Ajmer', state: 'Rajasthan', lat: 26.45, lon: 74.64 },
  { name: 'Beawar', state: 'Rajasthan', lat: 26.1, lon: 74.32 },
  { name: 'Jodhpur', state: 'Rajasthan', lat: 26.23, lon: 73.02 },
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.91, lon: 75.79 },
];
export function ownerPhoton(query: string) {
  const index = ownerCities.findIndex(
    (c) => c.name.toLowerCase() === query.toLowerCase(),
  );
  const city = ownerCities[index];
  return {
    type: 'FeatureCollection',
    features: city
      ? [
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [city.lon, city.lat] },
            properties: {
              osm_type: 'N',
              osm_id: 90000 + index,
              osm_key: 'place',
              osm_value: 'city',
              name: city.name,
              state: city.state,
              country: 'India',
              countrycode: 'IN',
            },
          },
        ]
      : [],
  };
}
