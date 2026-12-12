import {isIPAddressValue} from '../../lookup.mjs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function clientAddress(request) {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const first = forwarded.split(',')[0].trim();
  if (isIPAddressValue(first)) return first;
  const real = request.headers.get('x-real-ip') || '';
  return isIPAddressValue(real.trim()) ? real.trim() : null;
}

function decode(value) {
  if (!value) return null;
  try { return decodeURIComponent(value) } catch { return value }
}

export async function GET(request) {
  const address = clientAddress(request);
  let area = [decode(request.headers.get('x-vercel-ip-city')), decode(request.headers.get('x-vercel-ip-region')), decode(request.headers.get('x-vercel-ip-country'))].filter(Boolean).join(', ') || null;
  let provider = null;
  let asn = null;
  let ip = address;
  try {
    const response = await fetch(`https://ipwho.is/${address || ''}`, { cache: 'no-store', headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4000) });
    if (response.ok) {
      const data = await response.json();
      if (data && data.success !== false && isIPAddressValue(data.ip)) {
        ip = data.ip;
        area = area || [data.region, data.country].filter(Boolean).join(', ') || null;
        provider = data.connection?.isp || data.connection?.org || null;
        asn = data.connection?.asn ? `AS${String(data.connection.asn).replace(/^AS/i, '')}` : null;
      }
    }
  } catch {}
  if (!ip) return Response.json({ error: 'no address' }, { status: 502, headers: { 'cache-control': 'no-store' } });
  return Response.json({ ip, area, provider, asn, source: 'server' }, { headers: { 'cache-control': 'no-store' } });
}
