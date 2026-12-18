import { connection } from 'next/server';
import { BRAND } from '@/lib/brand';
import { getSettings } from '@/lib/site-settings';

// Public: the CA and X link for the navbar. X falls back to the brand's account until the admin sets one.
export async function GET() {
  await connection();
  const { ca, x } = await getSettings();
  return Response.json({ ca, x: x || BRAND.x }, { headers: { 'Cache-Control': 'public, max-age=15' } });
}
