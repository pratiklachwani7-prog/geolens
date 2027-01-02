import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { lokoProvider } from './lokoProvider';
import type { StationOption } from './lokoProvider';
import { rankStations } from './stationResolution';

export function StationAutocomplete({
  label,
  value,
  selected,
  active,
  onChange,
  onSelect,
}: {
  label: string;
  value: string;
  selected: boolean;
  active: boolean;
  onChange: (value: string) => void;
  onSelect: (station: StationOption) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false),
    [cursor, setCursor] = useState(-1);
  const list = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const option = list.current?.children[cursor] as HTMLElement | undefined;
    if (active && open && option)
      option.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [cursor, active, open]);
  const [result, setResult] = useState<{
    query: string;
    items: StationOption[];
    status: string;
  }>({ query: '', items: [], status: '' });
  useEffect(() => {
    if (!active || !open || selected || value.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setResult({ query: value, items: [], status: 'Finding stations…' });
      void lokoProvider
        .searchStations(value, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted)
            setResult({
              query: value,
              items: rankStations(value, items),
              status: items.length
                ? ''
                : 'No station suggestions. You can enter a place and use Find trains.',
            });
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted)
            setResult({
              query: value,
              items: [],
              status:
                error instanceof Error
                  ? error.message
                  : 'Station suggestions unavailable.',
            });
        });
    }, 550);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [active, open, selected, value]);
  const items =
    active && open && !selected && result.query === value ? result.items : [];
  function choose(station: StationOption) {
    setOpen(false);
    setCursor(-1);
    onSelect(station);
  }
  return (
    <div className="station-autocomplete">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        autoComplete="off"
        maxLength={80}
        value={value}
        aria-autocomplete="list"
        aria-expanded={items.length > 0}
        aria-controls={`${id}-options`}
        aria-activedescendant={
          items[cursor] ? `${id}-option-${cursor}` : undefined
        }
        placeholder="City, station or code"
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setCursor(-1);
          setOpen(true);
          onChange(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.preventDefault();
            setOpen(false);
            return;
          }
          if (!items.length) return;
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setCursor((old) =>
              e.key === 'ArrowDown'
                ? (old + 1) % items.length
                : old <= 0
                  ? items.length - 1
                  : old - 1,
            );
          } else if (e.key === 'Enter' && items[cursor]) {
            e.preventDefault();
            choose(items[cursor]);
          }
        }}
      />
      <ul
        ref={list}
        id={`${id}-options`}
        role="listbox"
        aria-label={`${label} station suggestions`}
        hidden={!items.length}
      >
        {items.map((station, index) => (
          <li
            key={station.code}
            id={`${id}-option-${index}`}
            role="option"
            aria-selected={cursor === index}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => choose(station)}
            onPointerMove={() => setCursor(index)}
          >
            <strong>{station.name}</strong> <span>{station.code}</span>
          </li>
        ))}
      </ul>
      {active &&
        open &&
        !selected &&
        result.query === value &&
        result.status && (
          <p className="hint" role="status">
            {result.status}
          </p>
        )}
    </div>
  );
}
