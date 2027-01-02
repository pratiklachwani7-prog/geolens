import { useRef } from 'react';

type Scene = {
  land: string;
  water: string;
  park: string;
  building: string;
  minor: string;
  major: string;
  casing: string;
};
/** Colours come from each style's published definition (read 2027-01-02) and
 * openstreetmap-carto (CC0). The scene is invented, so no provider picture is
 * copied or requested. */
const muted = {
  light: {
    land: '#f2f3f0',
    water: '#c2c8ca',
    park: '#e6e9e5',
    building: '#eaeae5',
    minor: '#e0e0e0',
    major: '#ffffff',
    casing: '#d5d5d5',
  },
  dark: {
    land: '#0c0c0c',
    water: '#1b1b1d',
    park: '#202020',
    building: '#0a0a0a',
    minor: '#181818',
    major: '#121212',
    casing: '#3c3c3c',
  },
};
const scenes: Record<string, Scene> = {
  street: {
    land: '#f2efe9',
    water: '#aad3df',
    park: '#c8facc',
    building: '#d9d0c9',
    minor: '#ffffff',
    major: '#e892a2',
    casing: '#dc2a67',
  },
  liberty: {
    land: '#f8f4f0',
    water: '#9ebdff',
    park: '#d8e8c8',
    building: '#dfdbd3',
    minor: '#ffffff',
    major: '#ffcc88',
    casing: '#e9ac77',
  },
  bright: {
    land: '#f8f4f0',
    water: '#aecfe2',
    park: '#d8e8c8',
    building: '#f2eae2',
    minor: '#ffffff',
    major: '#ffcc88',
    casing: '#e9ac77',
  },
};
const styles = [
  { id: 'atlas', name: 'Atlas', note: 'Works offline' },
  { id: 'street', name: 'Streets', note: 'OpenStreetMap' },
  { id: 'detail', name: 'Muted', note: 'OpenFreeMap' },
  { id: 'liberty', name: 'Detailed', note: 'OpenFreeMap' },
  { id: 'bright', name: 'Bright', note: 'OpenFreeMap' },
] as const;
export type BasemapId = (typeof styles)[number]['id'];

function Preview({ id, dark }: { id: BasemapId; dark: boolean }) {
  if (id === 'atlas')
    return (
      <svg viewBox="0 0 120 64" aria-hidden="true" focusable="false">
        <rect width="120" height="64" fill="var(--canvas)" />
        <path
          d="M8 10 46 4l22 12 30-4 18 14-10 16-22 2-10 16-14-12-20-4-18-14-16-4Z"
          fill={dark ? '#23333e' : '#f4f3ed'}
          stroke={dark ? '#526673' : '#bacbd3'}
        />
        <path
          d="m46 4 4 20-10 14M68 16l2 22 14 6"
          fill="none"
          stroke={dark ? '#526673' : '#bacbd3'}
        />
      </svg>
    );
  const scene = id === 'detail' ? muted[dark ? 'dark' : 'light'] : scenes[id]!;
  return (
    <svg viewBox="0 0 120 64" aria-hidden="true" focusable="false">
      <rect width="120" height="64" fill={scene.land} />
      <path d="M0 44c26-8 34 6 56 8s28 4 34 12H0Z" fill={scene.water} />
      <path d="M78 6h34v22H84Z" fill={scene.park} />
      <path
        d="M12 8h12v9H12Zm16 0h10v9H28Zm-16 14h9v8h-9Zm48-14h10v12H60Zm0 18h10v8H60Z"
        fill={scene.building}
      />
      <path
        d="M0 19h120M44 0v48M74 0v58"
        fill="none"
        stroke={scene.minor}
        strokeWidth="2"
      />
      <path
        d="M0 38C34 30 70 42 120 34"
        fill="none"
        stroke={scene.casing}
        strokeWidth="6"
      />
      <path
        d="M0 38C34 30 70 42 120 34"
        fill="none"
        stroke={scene.major}
        strokeWidth="4"
      />
    </svg>
  );
}

export function BasemapPicker({
  value,
  dark,
  onChoose,
}: {
  value: BasemapId;
  dark: boolean;
  onChoose: (value: BasemapId) => void;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const current = styles.find((style) => style.id === value)!;
  return (
    <details ref={menu} className="map-menu basemap-control">
      <summary data-basemap={value}>
        <span className="basemap-prefix">Map style: </span>
        {current.name}
      </summary>
      <div role="group" aria-label="Map style">
        <div className="basemap-grid">
          {styles.map((style) => (
            <button
              key={style.id}
              type="button"
              className="basemap-option"
              aria-pressed={style.id === value}
              onClick={() => {
                onChoose(style.id);
                menu.current?.removeAttribute('open');
                menu.current?.querySelector('summary')?.focus();
              }}
            >
              <Preview id={style.id} dark={dark} />
              <strong>{style.name}</strong>
              <small>{style.note}</small>
            </button>
          ))}
        </div>
        <p className="help">
          Previews show each style's colors, not a real place. Styles other than
          Atlas load map tiles from the named service.
        </p>
      </div>
    </details>
  );
}
