import { setWorkerCount, setWorkerUrl } from 'maplibre-gl';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import type L from 'leaflet';

setWorkerCount(1);
setWorkerUrl(workerUrl);
const attribution =
  '<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>';

/** Optional base renderer only: Leaflet owns every feature, camera and gesture.
 * Never prefetch or add provider responses to the service-worker shell cache. */
export function createDetailedBasemap(
  map: L.Map,
  theme: 'light' | 'dark',
  onReady: () => void,
  onFailure: () => void,
) {
  const layer = maplibreGL(
    Object.assign(
      { padding: 0, updateInterval: 32 },
      {
        style: `https://tiles.openfreemap.org/styles/${theme === 'dark' ? 'dark' : 'positron'}`,
        attributionControl: false as const,
        interactive: false,
        fadeDuration: 0,
        renderWorldCopies: true,
        cancelPendingTileRequestsWhileZooming: true,
        transformRequest: (url: string) => {
          const value = new URL(url);
          if (
            value.protocol !== 'https:' ||
            value.hostname !== 'tiles.openfreemap.org' ||
            value.username ||
            value.password
          )
            throw new Error('Unapproved basemap resource origin.');
          return { url: value.href, credentials: 'same-origin' as const };
        },
      },
    ),
  );
  let removed = false;
  const timer = window.setTimeout(() => {
    if (!removed) onFailure();
  }, 12000);
  layer.addTo(map);
  map.attributionControl.addAttribution(attribution);
  const gl = layer.getMaplibreMap();
  gl.once('load', () => {
    clearTimeout(timer);
    if (!removed) onReady();
  });
  gl.on('error', () => {
    if (!removed) {
      clearTimeout(timer);
      onFailure();
    }
  });
  return {
    remove() {
      if (removed) return;
      removed = true;
      clearTimeout(timer);
      map.attributionControl.removeAttribution(attribution);
      layer.remove();
    },
  };
}
