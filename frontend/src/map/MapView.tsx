import { useEffect, useRef, useState, useMemo } from 'react';
import { controlDepth, framePadding } from './framing';
import { createMarkerLayer } from './markers';
import { createRailwayMarkers } from './railwayMarkers';
import L from 'leaflet';
import type { FeatureCollection } from 'geojson';
import type { Camera, Point, Workspace } from '../domain/types';
import type { MapCapture } from '../features/export/captureMap';
import type { DetailStyle } from './detailedBasemap';
import { initialWorkspace } from '../domain/workspace';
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
import { addTrainLayer, railwayMap } from '../features/railway/layers';
import type { RailwayMatch } from '../features/railway/provider';
import type { RailwayService } from '../features/railway/railway';

export type MapRequest = {
  type: 'fit' | 'focus' | 'reset' | 'bounds' | 'layers';
  bounds?: [number, number, number, number];
  id?: string;
  token: number;
};
type Props = {
  appTheme?: 'light' | 'dark';
  detailedBasemap?: DetailStyle | null;
  /** Receives a function that draws what is visible now. */
  onCapture?: (capture: (() => Promise<MapCapture>) | null) => void;
  workspace: Workspace;
  tileUrl: string;
  pinMode: boolean;
  request: MapRequest;
  onSelect: (id: string) => void;
  onClearFocus?: () => void;
  onDrop: (point: Point) => void;
  onCamera: (camera: Camera) => void;
  measuring?: boolean;
  creationToken?: number;
  measured?: Point[];
  onMeasure?: (point: Point) => void;
  railwayServices?: RailwayService[];
  railwayPreview?: RailwayMatch | null;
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
    [tileNoticeHidden, hideTileNotice] = useState(false),
    [failure, setFailure] = useState('');
  const showsLoko =
    props.railwayPreview?.service.provenance.sourceId === 'loko' ||
    props.workspace.railwayLayers?.some(
      (l) => l.visible && l.providerId === 'loko',
    );
  useEffect(() => {
    if (!ready) return;
    const attribution = map.current?.attributionControl;
    const credit =
      'Country outlines: <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">Natural Earth</a> · generalized, not legal boundaries';
    attribution?.addAttribution(credit);
    return () => {
      attribution?.removeAttribution(credit);
    };
  }, [ready]);
  useEffect(() => {
    if (!ready || !showsLoko) return;
    const attribution = map.current?.attributionControl;
    const credit =
      '<a class="loko-credit" href="https://loko.devh.in" target="_blank" rel="noreferrer">Train data by Loko</a>';
    attribution?.addAttribution(credit);
    return () => {
      attribution?.removeAttribution(credit);
    };
  }, [ready, showsLoko]);
  const [detailState, setDetailState] = useState<{
    theme: string;
    status: 'loading' | 'ready' | 'error';
  } | null>(null);
  const detailStatus =
    props.detailedBasemap &&
    detailState &&
    (detailState.status === 'error' ||
      detailState.theme === (props.appTheme ?? 'light'))
      ? detailState.status
      : 'loading';
  const detailLayer = useRef<{
    remove: () => void;
    setTheme: (theme: 'light' | 'dark') => void;
    frame: () => Promise<HTMLCanvasElement>;
  } | null>(null);
  useEffect(() => {
    const instance = map.current;
    const style = props.detailedBasemap;
    if (!ready || !instance || !style) return;
    let cancelled = false,
      failed = false,
      layer: NonNullable<typeof detailLayer.current> | undefined;
    const fail = (theme = current.current.appTheme ?? 'light') => {
      if (!cancelled && !failed) {
        failed = true;
        layer?.remove();
        if (detailLayer.current === layer) detailLayer.current = null;
        setDetailState({ theme, status: 'error' });
      }
    };
    void import('./detailedBasemap')
      .then(({ createDetailedBasemap }) => {
        if (cancelled) return;
        const theme = current.current.appTheme ?? 'light';
        setDetailState({ theme, status: 'loading' });
        layer = createDetailedBasemap(
          instance,
          theme,
          (theme) => {
            if (!cancelled && !failed)
              setDetailState({ theme, status: 'ready' });
          },
          fail,
          style,
        );
        detailLayer.current = layer;
        if (failed) layer.remove();
      })
      .catch((error: unknown) => {
        console.warn(
          'Detailed basemap initialization failed:',
          error instanceof Error ? error.message : 'unknown error',
        );
        fail();
      });
    return () => {
      cancelled = true;
      layer?.remove();
      if (detailLayer.current === layer) detailLayer.current = null;
    };
  }, [ready, props.detailedBasemap]);
  useEffect(() => {
    detailLayer.current?.setTheme(props.appTheme ?? 'light');
  }, [props.appTheme]);
  const onCapture = props.onCapture;
  useEffect(() => {
    if (!ready || !onCapture) return;
    onCapture(async () => {
      const { captureMap, BasemapCaptureError } =
        await import('../features/export/captureMap');
      const instance = map.current;
      if (!instance) throw new Error('The map is not available.');
      if (current.current.detailedBasemap && detailStatus === 'loading')
        throw new BasemapCaptureError('The detailed map is still loading.');
      const detail = detailStatus === 'ready' ? detailLayer.current : null;
      return captureMap(instance, detail ? () => detail.frame() : undefined);
    });
    return () => onCapture(null);
  }, [ready, onCapture, detailStatus]);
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
  const railView = useMemo(() => {
    const layers = props.workspace.railwayLayers ?? [];
    const match = props.railwayPreview;
    let preview = layers;
    if (
      match &&
      !layers.some(
        (l) =>
          l.serviceId === match.service.serviceId &&
          l.catalogVersion === match.service.provenance.datasetVersion &&
          l.fromSequence === match.fromSequence &&
          l.toSequence === match.toSequence &&
          l.journeyDate === match.journeyDate,
      )
    ) {
      preview = [
        ...layers,
        {
          ...addTrainLayer(initialWorkspace(), match, 'preview')
            .railwayLayers![0],
          color: '#7861b8',
        },
      ];
    }
    return railwayMap(preview, props.railwayServices ?? []);
  }, [
    props.workspace.railwayLayers,
    props.railwayServices,
    props.railwayPreview,
  ]);
  const fitData = useRef({ countries, indian, stations: railView.stations });
  useEffect(() => {
    fitData.current = { countries, indian, stations: railView.stations };
  }, [countries, indian, railView.stations]);
  const railLayers = useRef<{
    markers: ReturnType<typeof createRailwayMarkers>;
    geometry: ReturnType<typeof createGroupLayers>;
  } | null>(null);
  useEffect(() => {
    if (!map.current || !ready) return;
    const geometry = createGroupLayers(map.current, 'railway-connections'),
      markers = createRailwayMarkers(map.current, (id) =>
        current.current.onRailStationSelect?.(id),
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
      markers: settings.railwayStations ?? settings.markers,
      labels: settings.labels,
      sourceIds: railView.sourceIds,
      destinationIds: railView.destinationIds,
      previewIds: railView.previewIds,
      colors: railView.colors,
      identities: railView.identities,
      sharedColors: railView.sharedColors,
      stationStyles: railView.stationStyles,
    });
  }, [
    ready,
    railView,
    props.selectedRailStationId,
    settings.markers,
    settings.railwayStations,
    settings.labels,
    camera.lon,
  ]);
  const needsIndian =
    settings.theme === 'grid' ||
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
        // Leaflet owns wheel/pinch/keyboard handling. Accumulate small deltas
        // before snapping; the default whole-step ceil amplifies trackpads.
        wheelPxPerZoomLevel: 180,
        wheelDebounceTime: 120,
        zoomSnap: 0.25,
        zoomDelta: 1,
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
        if (current.current.pinMode) {
          current.current.onDrop({
            lat: e.latlng.lat,
            lon: wrapLongitude(e.latlng.lng),
          });
          return;
        }
        current.current.onClearFocus?.();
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
        instance?.invalidateSize({
          animate: false,
          pan: true,
          debounceMoveend: true,
        }),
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
    if (
      !m ||
      !ready ||
      props.workspace.settings.theme === 'grid' ||
      props.detailedBasemap
    )
      return;
    const tile = L.tileLayer(props.tileUrl, {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      updateWhenIdle: true,
      keepBuffer: 1,
    });
    let errored = false;
    // Safari's engine sends no error event when a tile request is cancelled, as a
    // content blocker does. Such a tile is complete but has no picture.
    let stalled: ReturnType<typeof setInterval> | undefined;
    tile.on('loading', () => {
      errored = false;
      setTileState('loading');
      clearInterval(stalled);
      stalled = setInterval(() => {
        const images = tile.getContainer()?.querySelectorAll('img') ?? [];
        if ([...images].some((i) => i.complete && i.naturalWidth === 0)) {
          errored = true;
          setTileState('error');
          clearInterval(stalled);
        }
      }, 2000);
    });
    tile.on('tileerror', () => {
      errored = true;
      setTileState('error');
    });
    tile.on('load', () => {
      clearInterval(stalled);
      setTileState(errored ? 'error' : 'ready');
      // Working tiles end the episode, so a later failure is reported again.
      if (!errored) hideTileNotice(false);
    });
    tile.addTo(m);
    return () => {
      clearInterval(stalled);
      // Leaflet's internal remove listener detaches map-level view events.
      // Removing all layer listeners first leaves stale tile handlers on zoom.
      tile.remove();
      tile.off();
    };
  }, [
    ready,
    props.tileUrl,
    props.workspace.settings.theme,
    props.detailedBasemap,
    retry,
  ]);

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
    if (
      settings.theme === 'grid' &&
      countries &&
      !(props.detailedBasemap && detailStatus === 'ready')
    )
      L.geoJSON(countries, {
        pane: 'country-context',
        style: {
          color: props.appTheme === 'dark' ? '#526673' : '#bacbd3',
          weight: camera.zoom < 5 ? 1.2 : 0.8,
          fillColor: props.appTheme === 'dark' ? '#23333e' : '#f4f3ed',
          fillOpacity: 1,
        },
        interactive: false,
      }).addTo(group);
    if (
      settings.theme === 'grid' &&
      indian &&
      camera.zoom >= 4 &&
      !(props.detailedBasemap && detailStatus === 'ready')
    ) {
      L.geoJSON(indian, {
        pane: 'country-context',
        interactive: false,
        style: {
          color: props.appTheme === 'dark' ? '#627a88' : '#c6d2d8',
          weight: camera.zoom >= 7 ? 1 : 0.6,
          opacity: camera.zoom >= 6 ? 0.8 : 0.45,
          fill: false,
          dashArray: '3 4',
        },
      }).addTo(group);
    }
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
    props.detailedBasemap,
    detailStatus,
    indian,
    camera.zoom,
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
        {
          ...framePadding(m.getSize(), controlDepth(m.getContainer())),
          animate: false,
        },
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
          ...framePadding(m.getSize(), controlDepth(m.getContainer())),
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
        ...framePadding(m.getSize(), controlDepth(m.getContainer())),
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
      <div className="map-notices">
        {props.detailedBasemap && (
          <span
            className={detailStatus === 'error' ? 'basemap-status' : 'sr-only'}
            role="status"
          >
            {detailStatus === 'ready'
              ? 'Detailed map ready'
              : detailStatus === 'error'
                ? 'Detailed map unavailable. Using local Atlas.'
                : 'Loading detailed map; local Atlas remains available.'}
          </span>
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
            Indian region outlines could not load. Places and other layers
            remain available.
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
          tileState === 'error' &&
          !tileNoticeHidden && (
            <div className="map-notice error" role="alert">
              Some map tiles could not load.{' '}
              <button onClick={() => setRetry((n) => n + 1)}>
                Retry tiles
              </button>
              <button
                aria-label="Hide tile notice"
                onClick={() => hideTileNotice(true)}
              >
                Hide
              </button>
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
      </div>
    </>
  );
}
