import { useEffect, useRef, useState, useMemo } from 'react';
import { createMarkerLayer } from './markers';
import L from 'leaflet';
import type { FeatureCollection } from 'geojson';
import type { Camera, Point, Workspace } from '../domain/types';
import { geodesicLine, longitudeFrame, wrapLongitude } from '../domain/spatial';
import { selectBoundaries } from '../domain/boundaries';
import {
  createIndianBoundaryLoader,
  selectIndianBoundaries,
} from '../features/boundaries/indianBoundaries';
import type { IndianBoundaryData } from '../features/boundaries/indianBoundaries';
import { matchIndianPlace } from '../features/boundaries/indianRegions';
import { radiusCircle } from '../features/spatial/measurements';
import { geographicalLayers, markerGroupView } from '../features/groups/groups';
import { createGroupLayers } from './groupLayers';
import { railwayMap } from '../features/railway/layers';
import type { RailwayService } from '../features/railway/railway';

export type MapRequest = {
  type: 'fit' | 'focus' | 'reset' | 'bounds' | 'layers';
  bounds?: [number, number, number, number];
  id?: string;
  token: number;
};
type Props = {
  appTheme?: 'light' | 'dark';
  workspace: Workspace;
  tileUrl: string;
  pinMode: boolean;
  request: MapRequest;
  onSelect: (id: string) => void;
  onDrop: (point: Point) => void;
  onCamera: (camera: Camera) => void;
  measuring?: boolean;
  creationToken?: number;
  measured?: Point[];
  onMeasure?: (point: Point) => void;
  railwayServices?: RailwayService[];
  railwayStatus?: string;
  selectedRailStationId?: string | null;
  onRailStationSelect?: (id: string) => void;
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
  const [indian, setIndian] = useState<IndianBoundaryData | null>(null),
    [indianError, setIndianError] = useState(false);
  const indianLoader = useRef(
    createIndianBoundaryLoader(
      fetch,
      `${import.meta.env.BASE_URL}data/india-adm1.geojson`,
    ),
  );
  const exploration = props.workspace.exploration;
  const railView = useMemo(
    () =>
      railwayMap(
        props.workspace.railwayLayers ?? [],
        props.railwayServices ?? [],
      ),
    [props.workspace.railwayLayers, props.railwayServices],
  );
  const fitData = useRef({ countries, indian, stations: railView.stations });
  useEffect(() => {
    fitData.current = { countries, indian, stations: railView.stations };
  }, [countries, indian, railView.stations]);
  const railLayers = useRef<{
    markers: ReturnType<typeof createMarkerLayer>;
    geometry: ReturnType<typeof createGroupLayers>;
  } | null>(null);
  useEffect(() => {
    if (!map.current || !ready) return;
    const geometry = createGroupLayers(map.current, 'railway-connections'),
      markers = createMarkerLayer(
        map.current,
        (id) => current.current.onRailStationSelect?.(id),
        'geolens-marker railway-marker',
      );
    railLayers.current = { geometry, markers };
    return () => {
      geometry.remove();
      markers.remove();
      railLayers.current = null;
    };
  }, [ready]);
  useEffect(() => {
    railLayers.current?.geometry.update(railView.layers);
    railLayers.current?.markers.update({
      places: railView.stations,
      selectedId: props.selectedRailStationId ?? null,
      markers: settings.markers,
      labels: settings.labels,
      color: '#147d70',
      ordered: false,
      hoverLabels: true,
      colors: railView.colors,
      identities: railView.identities,
      sharedColors: railView.sharedColors,
    });
  }, [
    ready,
    railView,
    props.selectedRailStationId,
    settings.markers,
    settings.labels,
    camera.lon,
  ]);
  const needsIndian =
    !!exploration?.boundaryIds.length ||
    places.some((p) => !!matchIndianPlace(p));
  useEffect(() => {
    if (!needsIndian) return;
    let cancelled = false;
    indianLoader
      .current()
      .then((data) => {
        if (!cancelled) setIndian(data);
      })
      .catch(() => {
        if (!cancelled) setIndianError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [needsIndian]);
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
      instance.createPane('country-context').style.zIndex = '210';
      instance.createPane('region-outlines').style.zIndex = '350';
      instance.createPane('railway-connections').style.zIndex = '450';
      L.control.zoom({ position: 'bottomright' }).addTo(instance);
      L.control
        .scale({ position: 'bottomleft', imperial: false })
        .addTo(instance);
      instance.on('click', (e: L.LeafletMouseEvent) => {
        if (current.current.measuring) {
          current.current.onMeasure?.({
            lat: e.latlng.lat,
            lon: wrapLongitude(e.latlng.lng),
          });
          return;
        }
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
      // Leaflet's internal remove listener detaches map-level view events.
      // Removing all layer listeners first leaves stale tile handlers on zoom.
      tile.remove();
      tile.off();
    };
  }, [ready, props.tileUrl, props.workspace.settings.theme, retry]);

  const geometryLayers = useRef<ReturnType<typeof createGroupLayers> | null>(
    null,
  );
  const [geometryWarnings, setGeometryWarnings] = useState<string[]>([]);
  useEffect(() => {
    if (!map.current || !ready) return;
    const layer = createGroupLayers(map.current);
    geometryLayers.current = layer;
    return () => {
      layer.remove();
      geometryLayers.current = null;
    };
  }, [ready]);
  useEffect(() => {
    const warnings =
      geometryLayers.current?.update(
        geographicalLayers(props.workspace),
        props.creationToken ?? 0,
      ) ?? [];
    setGeometryWarnings((previous) =>
      JSON.stringify(previous) === JSON.stringify(warnings)
        ? previous
        : warnings,
    );
  }, [ready, props.workspace, props.creationToken]);

  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const group = L.layerGroup().addTo(m);
    if (settings.theme === 'grid' && countries)
      L.geoJSON(countries, {
        pane: 'country-context',
        style: {
          color: props.appTheme === 'dark' ? '#486455' : '#b5c5b8',
          weight: 1,
          fillColor: props.appTheme === 'dark' ? '#243e30' : '#f3f6ee',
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
        pane: 'country-context',
        style: {
          color: '#8a6c36',
          weight: 2,
          fillColor: '#e6b96f',
          fillOpacity: 0.16,
        },
        interactive: false,
      }).addTo(group);
    }
    return () => {
      group.clearLayers();
      group.remove();
    };
  }, [
    ready,
    countries,
    places,
    settings.theme,
    settings.boundaries,
    props.appTheme,
  ]);

  const markerLayer = useRef<ReturnType<typeof createMarkerLayer> | null>(null);
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const layer = createMarkerLayer(m, (id) => current.current.onSelect(id));
    markerLayer.current = layer;
    return () => {
      layer.remove();
      markerLayer.current = null;
    };
  }, [ready]);
  useEffect(() => {
    markerLayer.current?.update({
      places,
      selectedId,
      markers: settings.markers,
      labels: settings.labels,
      color: settings.markerColor,
      ordered: settings.mode === 'path' || settings.mode === 'shape',
      ...markerGroupView(props.workspace),
    });
  }, [
    ready,
    places,
    selectedId,
    settings.markers,
    settings.labels,
    settings.markerColor,
    settings.mode,
    props.workspace.groups,
    props.workspace,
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
    if (request.type === 'bounds' && request.bounds) {
      const [w, s, e, n] = request.bounds;
      m.fitBounds(
        [
          [s, w],
          [n, e],
        ],
        { padding: [40, 50], animate: false },
      );
      return;
    }
    if (request.type === 'layers') {
      const { countries, indian, stations } = fitData.current,
        { settings, exploration } = current.current.workspace;
      const points: Point[] = [...places, ...stations];
      const collect = (raw: unknown) => {
        if (!Array.isArray(raw)) return;
        if (typeof raw[0] === 'number' && typeof raw[1] === 'number') {
          points.push({ lon: raw[0], lat: raw[1] });
          return;
        }
        raw.forEach(collect);
      };
      if (settings.boundaries && countries)
        selectBoundaries(countries, places).features.forEach((f) => {
          if (f.geometry && 'coordinates' in f.geometry)
            collect(f.geometry.coordinates);
        });
      if (indian && (exploration?.boundaryStyle.visible ?? true))
        selectIndianBoundaries(
          indian,
          exploration?.boundaryIds ?? [],
          settings.boundaries ? places : [],
        ).features.forEach((f) => {
          if (f.geometry && 'coordinates' in f.geometry)
            collect(f.geometry.coordinates);
        });
      if (points.length) {
        const { unwrap } = longitudeFrame(points);
        m.fitBounds(L.latLngBounds(points.map((p) => [p.lat, unwrap(p.lon)])), {
          padding: [45, 70],
          maxZoom: 12,
          animate: false,
        });
      }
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
    ? selectBoundaries(
        countries,
        administrative.filter((p) => !matchIndianPlace(p)),
      ).missing
    : [];
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const group = L.layerGroup().addTo(m);
    if (indian && (exploration?.boundaryStyle.visible ?? true)) {
      const selected = selectIndianBoundaries(
        indian,
        exploration?.boundaryIds ?? [],
        settings.boundaries ? places : [],
      );
      L.geoJSON(
        {
          type: 'FeatureCollection',
          features: selected.features,
        } as FeatureCollection,
        {
          pane: 'region-outlines',
          style: {
            color: exploration?.boundaryStyle.outlineColor ?? '#2b3a9e',
            fillColor: exploration?.boundaryStyle.fillColor ?? '#4f63d8',
            fillOpacity: exploration?.boundaryStyle.opacity ?? 0.18,
            weight: exploration?.boundaryStyle.weight ?? 2,
          },
          interactive: false,
        },
      ).addTo(group);
    }
    const radius = exploration?.radius,
      center = places.find((p) => p.id === radius?.centerId);
    if (radius?.visible && center) {
      const polygon = radiusCircle(center, radius.km);
      const frame = longitudeFrame(polygon);
      L.polygon(
        polygon.map((p) => [p.lat, frame.unwrap(p.lon)]),
        {
          color: radius.color,
          weight: 2,
          fillOpacity:
            radius.km > 10000 || Math.abs(center.lat) + radius.km / 111 > 85
              ? 0
              : 0.12,
          interactive: false,
        },
      ).addTo(group);
      const label = document.createElement('span');
      label.textContent = `${radius.km} km radius`;
      L.tooltip({ permanent: true, direction: 'center' })
        .setLatLng([center.lat, center.lon])
        .setContent(label)
        .addTo(group);
    }
    const points = props.measured ?? [];
    points.forEach((p, i) => {
      L.circleMarker([p.lat, p.lon], {
        radius: 5,
        color: '#141b4d',
        fillColor: '#f2745f',
        fillOpacity: 1,
        weight: 2,
        interactive: false,
      }).addTo(group);
      if (i > 0)
        L.polyline(geodesicLine(points[i - 1], p), {
          color: '#2b3a9e',
          weight: 3,
          dashArray: '6 6',
          interactive: false,
        }).addTo(group);
    });
    return () => {
      group.clearLayers();
      group.remove();
    };
  }, [ready, indian, exploration, places, settings.boundaries, props.measured]);
  return (
    <>
      <div
        ref={container}
        className={`map-canvas ${props.pinMode ? 'pin-mode' : ''}`}
        role="region"
        aria-label="Interactive geographical map"
        tabIndex={0}
      />
      {!!props.workspace.railwayLayers?.length && (
        <div className="railway-map-notice" role="note">
          {props.workspace.railwayLayers.some(
            (l) => l.providerId === 'geolens-synthetic',
          )
            ? 'Includes saved SYNTHETIC railway demonstration layers.'
            : 'Loko scheduled railway layers.'}{' '}
          L1stations / L2straight connections, never actual tracks.{' '}
          {railView.missing > 0
            ? `${railView.missing}stop occurrences lack coordinates; gaps are not connected. `
            : ''}
          {railView.unavailable.length > 0
            ? `${railView.unavailable.length}layer references are unavailable or awaiting their exact catalog version. `
            : ''}
          {props.railwayStatus}
        </div>
      )}
      {geometryWarnings.length > 0 && (
        <div className={'boundary-notice'} role={'status'}>
          {geometryWarnings.join(' ')}
        </div>
      )}
      {failure && (
        <div className="map-notice error" role="alert">
          {failure}
        </div>
      )}
      {indianError && (
        <div className="boundary-notice" role="status">
          Indian region outlines could not load. Places and other layers remain
          available.
        </div>
      )}
      {settings.labels && places.length > 200 && (
        <div className="label-density" role="status">
          Labels are sampled for this dense map. Select a pin to see its name.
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
