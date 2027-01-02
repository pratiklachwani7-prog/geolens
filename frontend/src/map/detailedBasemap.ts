import { setWorkerCount, setWorkerUrl } from 'maplibre-gl';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import type L from 'leaflet';

setWorkerCount(1);
setWorkerUrl(workerUrl);
const attribution =
  '<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>';
type Theme = 'light' | 'dark';
/** The colorful styles are published in one version only. */
export type DetailStyle = 'detail' | 'liberty' | 'bright';
const styleUrl = (theme: Theme, style: DetailStyle) =>
  `https://tiles.openfreemap.org/styles/${style !== 'detail' ? style : theme === 'dark' ? 'dark' : 'positron'}`;

/** Optional base renderer only: Leaflet owns every feature, camera and gesture.
 * Never prefetch or add provider responses to the service-worker shell cache. */
export function createDetailedBasemap(
  map: L.Map,
  theme: Theme,
  onReady: (theme: Theme) => void,
  onFailure: (theme: Theme) => void,
  style: DetailStyle = 'detail',
) {
  const layer = maplibreGL(
    Object.assign(
      { padding: 0, updateInterval: 32 },
      {
        style: styleUrl(theme, style),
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
  let removed = false,
    activeTheme = theme,
    settled = false;
  let timer: number;
  const failed = () => {
    clearTimeout(timer);
    if (!removed) onFailure(activeTheme);
  };
  const deadline = () => {
    clearTimeout(timer);
    timer = window.setTimeout(failed, 12000);
  };
  deadline();
  layer.addTo(map);
  map.attributionControl.addAttribution(attribution);
  const gl = layer.getMaplibreMap();
  const loaded = () => {
    if (!removed && !settled && gl.isStyleLoaded()) {
      settled = true;
      clearTimeout(timer);
      onReady(activeTheme);
    }
  };
  gl.on('load', loaded);
  gl.on('idle', loaded);
  gl.on('error', failed);
  return {
    setTheme(next: Theme) {
      if (removed || next === activeTheme) return;
      activeTheme = next;
      if (style !== 'detail') {
        if (settled) onReady(next);
        return;
      }
      settled = false;
      deadline();
      try {
        gl.setStyle(styleUrl(next, style), { diff: true });
      } catch {
        failed();
      }
    },
    /** WebGL clears its picture after drawing, so copy it during a frame. */
    frame() {
      return new Promise<HTMLCanvasElement>((resolve, reject) => {
        const timeout = window.setTimeout(
          () => reject(new Error('The detailed map did not respond.')),
          5000,
        );
        gl.once('render', () => {
          clearTimeout(timeout);
          const source = gl.getCanvas(),
            copy = document.createElement('canvas');
          copy.width = source.width;
          copy.height = source.height;
          copy.getContext('2d')!.drawImage(source, 0, 0);
          resolve(copy);
        });
        gl.triggerRepaint();
      });
    },
    remove() {
      if (removed) return;
      removed = true;
      clearTimeout(timer);
      gl.off('load', loaded);
      gl.off('idle', loaded);
      gl.off('error', failed);
      map.attributionControl.removeAttribution(attribution);
      layer.remove();
    },
  };
}
