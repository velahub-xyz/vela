import {ImageResponse} from 'next/og';

// Home-screen icon (iPhone / iPad): the two-tone V from app/icon.svg, on a full square (iOS rounds the corners)
export const size = {width: 180, height: 180};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#141315'}}>
        <svg width="180" height="180" viewBox="-8 -8 116 116">
          <g transform="translate(1.5 -4)">
            <path d="M17 27H37L58 64L49 81Z" fill="#eeeff2" />
            <path d="M55 27H80L64 55L62 38Z" fill="#a9abb4" />
          </g>
        </svg>
      </div>
    ),
    {...size},
  );
}
