import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import type { FeatureCollection } from 'geojson';
import type { Camera, Point, Workspace } from '../domain/types';
import {
  geodesicLine,
  longitudeFrame,
  visualization,
  wrapLongitude,
} from '../domain/spatial';
import { selectBoundaries } from '../domain/boundaries';
import 'leaflet/dist/leaflet.css';

export type MapRequest = {
  type: 'fit' | 'focus' | 'reset';
  id?: string;
  token: number;
};
type Props = {
  workspace: Workspace;
  tileUrl: string;
  pinMode: boolean;
  request: MapRequest;
  onSelect: (id: string) => void;
  onDrop: (point: Point) => void;
  onCamera: (camera: Camera) => void;
};

export function MapView(props: Props) {
  const { places, selectedId, settings, camera } = props.workspace;
  const container = useRef<HTMLDivElement>(null),
    map = useRef<L.Map | null>(null),
    current = useRef(props);
  const [ready, setReady] = useState(false),
    [tileState, setTileState] = useState('loading'),
    [failure, setFailure] = useState('');
  const [countries, setCountries] = useState<FeatureCollection | null>(null),
    [boundaryError, setBoundaryError] = useState(false),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    current.current = props;
  }, [props]);

  useEffect(() => {
    let instance: L.Map | null = null;
    try {
      const camera = current.current.workspace.camera;
      instance = L.map(container.current!, {
        center: [Math.max(-85, Math.min(85, camera.lat)), camera.lon],
        zoom: camera.zoom,
        minZoom: 2,
        maxZoom: 19,
        zoomControl: false,
        preferCanvas: true,
        zoomAnimation: false,
        fadeAnimation: false,
      });
      map.current = instance;
      L.control.zoom({ position: 'bottomright' }).addTo(instance);
      L.control
        .scale({ position: 'bottomleft', imperial: false })
        .addTo(instance);
      instance.on('click', (e: L.LeafletMouseEvent) => {
        if (current.current.pinMode)
          current.current.onDrop({
            lat: e.latlng.lat,
            lon: wrapLongitude(e.latlng.lng),
          });
      });
      instance.on('moveend', () => {
        if (!instance) return;
        const c = instance.getCenter();
        current.current.onCamera({
          lat: Math.max(-90, Math.min(90, c.lat)),
          lon: wrapLongitude(c.lng),
          zoom: instance.getZoom(),
        });
      });
      const observer = new ResizeObserver(() =>
        instance?.invalidateSize({ pan: false }),
      );
      observer.observe(container.current!);
      const frame = requestAnimationFrame(() => setReady(true));
      return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        instance?.remove();
        map.current = null;
      };
    } catch {
      queueMicrotask(() =>
        setFailure(
          'The interactive map could not initialize. Reload the page; your location list is still available.',
        ),
      );
      instance?.remove();
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}data/countries.geojson`, {
      signal: controller.signal,
    })
      .then((r) => {
        if (!r.ok) throw new Error('Boundary fetch');
        return r.json();
      })
      .then((data: FeatureCollection) => {
        if (data.type !== 'FeatureCollection' || !Array.isArray(data.features))
          throw new Error('Boundary format');
        setCountries(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setBoundaryError(true);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m || !ready || props.workspace.settings.theme === 'grid') return;
    const tile = L.tileLayer(props.tileUrl, {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      updateWhenIdle: true,
      keepBuffer: 1,
    });
    let errored = false;
    tile.on('loading', () => {
      errored = false;
      setTileState('loading');
    });
    tile.on('tileerror', () => {
      errored = true;
      setTileState('error');
    });
    tile.on('load', () => setTileState(errored ? 'error' : 'ready'));
    tile.addTo(m);
    return () => {
      tile.off();
      tile.remove();
    };
  }, [ready, props.tileUrl, props.workspace.settings.theme, retry]);

  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const { places, settings } = props.workspace;
    const group = L.layerGroup().addTo(m);
    const frame = longitudeFrame(places);
    const middle = places.length
      ? (Math.min(...places.map((p) => frame.unwrap(p.lon))) +
          Math.max(...places.map((p) => frame.unwrap(p.lon)))) /
        2
      : 0;
    const offset = 360 * Math.round((m.getCenter().lng - middle) / 360);
    const position = (p: Point): L.LatLngTuple => [
      p.lat,
      frame.unwrap(p.lon) + offset,
    ];
    if (settings.theme === 'grid' && countries)
      L.geoJSON(countries, {
        style: {
          color: '#b7c9ab',
          weight: 1,
          fillColor: '#edf2e2',
          fillOpacity: 0.8,
        },
        interactive: false,
      }).addTo(group);
    if (settings.boundaries && countries) {
      const selected = selectBoundaries(countries, places);
      const collection: FeatureCollection = {
        type: 'FeatureCollection',
        features: selected.features,
      };
      L.geoJSON(collection, {
        style: {
          color: '#8a6c36',
          weight: 2,
          fillColor: '#e6b96f',
          fillOpacity: 0.16,
        },
        interactive: false,
      }).addTo(group);
    }
    const shape = visualization(places, settings.mode);
    for (const [a, b] of shape.edges) {
      const points = geodesicLine({ ...a, lon: position(a)[1] }, b);
      L.polyline(points, {
        color: settings.lineColor,
        weight: settings.lineWidth,
        opacity: 0.85,
        interactive: false,
      }).addTo(group);
    }
    if (settings.fill && shape.canFill) {
      // Outline is sampled geodesically; fill remains a visual planar approximation.
      L.polygon(shape.polygon.map(position), {
        stroke: false,
        fillColor: settings.lineColor,
        fillOpacity: 0.12,
        interactive: false,
      }).addTo(group);
    }
    return () => {
      group.clearLayers();
      group.remove();
    };
  }, [ready, props.workspace, countries]);

  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const group = L.layerGroup().addTo(m);
    const frame = longitudeFrame(places);
    const middle = places.length
      ? (Math.min(...places.map((p) => frame.unwrap(p.lon))) +
          Math.max(...places.map((p) => frame.unwrap(p.lon)))) /
        2
      : 0;
    const offset = 360 * Math.round((m.getCenter().lng - middle) / 360);
    const position = (p: Point): L.LatLngTuple => [
      p.lat,
      frame.unwrap(p.lon) + offset,
    ];
    if (settings.markers)
      places.forEach((p, i) => {
        const element = document.createElement('div');
        element.className = `marker-number ${selectedId === p.id ? 'selected' : ''}`;
        element.style.backgroundColor = settings.markerColor;
        element.textContent = String(i + 1);
        const icon = L.divIcon({
          html: element,
          className: 'geolens-marker',
          iconSize: [32, 38],
          iconAnchor: [16, 36],
        });
        const marker = L.marker(position(p), {
          icon,
          title: `${i + 1}. ${p.name}`,
          alt: `Select ${p.name}`,
          keyboard: true,
          zIndexOffset: selectedId === p.id ? 1000 : 0,
        })
          .on('click', () => current.current.onSelect(p.id))
          .addTo(group);
        marker.getElement()?.setAttribute('aria-label', `${i + 1}. ${p.name}`);
        if (settings.labels) {
          const label = document.createElement('span');
          label.textContent = p.name;
          marker.bindTooltip(label, {
            permanent: true,
            direction: 'top',
            offset: [0, -35],
            className: 'place-label',
          });
        }
      });
    return () => {
      group.clearLayers();
      group.remove();
    };
  }, [
    ready,
    places,
    selectedId,
    settings.markers,
    settings.labels,
    settings.markerColor,
    camera.lon,
  ]);

  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const {
      request,
      workspace: { places },
    } = current.current;
    if (request.token === 0) return; // Restored camera is authoritative until a user asks to move it.
    if (request.type === 'reset') {
      m.setView([22.5, 79], 5, { animate: false });
      return;
    }
    if (request.type === 'focus') {
      const p = places.find((p) => p.id === request.id);
      if (p)
        m.setView([p.lat, p.lon], Math.max(10, m.getZoom()), {
          animate: false,
        });
      return;
    }
    if (places.length === 1) {
      m.setView([places[0].lat, places[0].lon], 10, { animate: false });
      return;
    }
    if (places.length > 1) {
      const { unwrap } = longitudeFrame(places);
      m.fitBounds(L.latLngBounds(places.map((p) => [p.lat, unwrap(p.lon)])), {
        paddingTopLeft: [45, 70],
        paddingBottomRight: [45, 135],
        maxZoom: 12,
        animate: false,
      });
    }
  }, [ready, props.request]);

  const administrative = props.workspace.places.filter((p) =>
    ['country', 'state', 'administrative'].includes(p.kind),
  );
  const missing = countries
    ? selectBoundaries(countries, administrative).missing
    : [];
  return (
    <>
      <div
        ref={container}
        className={`map-canvas ${props.pinMode ? 'pin-mode' : ''}`}
        role="region"
        aria-label="Interactive geographical map"
        tabIndex={0}
      />
      {failure && (
        <div className="map-notice error" role="alert">
          {failure}
        </div>
      )}
      {!failure &&
        props.workspace.settings.theme === 'standard' &&
        tileState === 'loading' && (
          <div className="map-loading" role="status">
            Loading map tiles…
          </div>
        )}
      {!failure &&
        props.workspace.settings.theme === 'standard' &&
        tileState === 'error' && (
          <div className="map-notice error" role="alert">
            Some map tiles could not load. Points remain available.{' '}
            <button onClick={() => setRetry((n) => n + 1)}>Retry tiles</button>
          </div>
        )}
      {props.workspace.settings.boundaries &&
        (boundaryError || missing.length > 0) && (
          <div className="boundary-notice">
            {boundaryError
              ? 'Country boundaries unavailable. Markers remain available.'
              : `No bundled boundary: ${missing.join(', ')}. Showing markers.`}
          </div>
        )}
      <div className="data-credit">
        Country outlines:{' '}
        <a
          href="https://www.naturalearthdata.com/about/terms-of-use/"
          target="_blank"
          rel="noreferrer"
        >
          Natural Earth
        </a>{' '}
        · generalized, not legal boundaries
      </div>
    </>
  );
}
