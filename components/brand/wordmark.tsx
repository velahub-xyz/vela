// The Vela logo: the two-tone V mark (as in app/icon.svg), then thin-line VELA with a dot in place of the A's crossbar.
// Drawn letter by letter, so it does not follow BRAND.name: redraw it if the name changes.
export function Wordmark({className, title = 'Vela'}: {className?: string; title?: string}) {
  return (
    <svg className={className} viewBox="0 0 234 54" fill="none" role="img" aria-label={title}>
      <g transform="translate(-18.5 -23)">
        <path d="M18.5 23H38.5L59.5 60L50.5 77Z" fill="currentColor" />
        <path d="M56.5 23H81.5L65.5 51L63.5 34Z" fill="#a9abb4" />
      </g>
      <g transform="translate(86 5)" stroke="currentColor" strokeWidth="2.2">
        <path d="M4 6 18 38 32 6" />
        <path d="M68 6H48V38H68M48 22H64" />
        <path d="M84 6V38H104" />
        <path d="M120 38 134 6 148 38" />
        <circle cx="134" cy="27" r="3.2" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}
