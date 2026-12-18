// The Vela wordmark: thin-line VELA, the A's crossbar replaced by a star, and a small sparkle after it.
// Drawn letter by letter, so it does not follow BRAND.name: redraw it if the name changes.
export function Wordmark({className, title = 'Vela'}: {className?: string; title?: string}) {
  return (
    <svg className={className} viewBox="0 0 170 44" fill="none" stroke="currentColor" strokeWidth="2.2" role="img" aria-label={title}>
      <path d="M4 6 18 38 32 6" />
      <path d="M68 6H48V38H68M48 22H64" />
      <path d="M84 6V38H104" />
      <path d="M120 38 134 6 148 38" />
      <circle cx="134" cy="27" r="3.2" fill="currentColor" stroke="none" />
      <path d="M160 4 161.5 8 165.5 9.5 161.5 11 160 15 158.5 11 154.5 9.5 158.5 8Z" fill="#d3d5db" stroke="none" />
    </svg>
  );
}
