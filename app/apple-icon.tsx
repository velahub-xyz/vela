import {ImageResponse} from 'next/og';

// Home-screen icon (iPhone / iPad): the V and its star from app/icon.svg, on a full square (iOS rounds the corners)
export const size = {width: 180, height: 180};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1f1d1f'}}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path d="M17 15 32 50 47 15" fill="none" stroke="#eeeff2" strokeWidth="4.5" />
          <path d="M50 7 52 12.5 57.5 14.5 52 16.5 50 22 48 16.5 42.5 14.5 48 12.5Z" fill="#d3d5db" />
        </svg>
      </div>
    ),
    {...size},
  );
}
