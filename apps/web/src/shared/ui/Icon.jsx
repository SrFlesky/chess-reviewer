/** Minimal inline SVG icon set (no icon font, no extra dependency). */
const PATHS = {
  first: 'M6 5h2v14H6zM20 5v14l-10-7z',
  prev: 'M15.5 5 8.5 12l7 7',
  play: 'M8 5v14l11-7z',
  pause: 'M7 5h4v14H7zM13 5h4v14h-4z',
  next: 'M8.5 5l7 7-7 7',
  last: 'M16 5h2v14h-2zM4 5v14l10-7z',
};
const STROKED = new Set(['prev', 'next']);

export function Icon({ name, size = 22 }) {
  const stroked = STROKED.has(name);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={PATHS[name]}
        fill={stroked ? 'none' : 'currentColor'}
        stroke={stroked ? 'currentColor' : 'none'}
        strokeWidth={stroked ? 3 : 0}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
