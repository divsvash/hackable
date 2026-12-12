export const LOOKUP_URL = 'https://ipapi.co/json/';

export function isIPAddressValue(value) {
  if (typeof value !== 'string' || value.length > 64) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(value)) return value.split('.').every(n => /^(0|[1-9]\d{0,2})$/.test(n) && Number(n) <= 255);
  if (!value.includes(':') || !/^[0-9a-f:]+$/i.test(value)) return false;
  try { return new URL(`https://[${value}]/`).hostname.startsWith('['); } catch { return false; }
}

function field(value) { return typeof value === 'string' && value.trim() ? value.trim().slice(0, 160) : null; }
function join(values) { const parts = values.map(field).filter(Boolean); return parts.length ? parts.join(', ') : null; }

export function parseLookup(data) {
  if (!data || data.error || !isIPAddressValue(data.ip)) throw new Error('Invalid IP response');
  return { ip: data.ip, area: join([data.region, data.country_name]), provider: field(data.org), asn: field(data.asn) };
}

export function parseIpwho(data) {
  if (!data || data.success === false || !isIPAddressValue(data.ip)) throw new Error('Invalid IP response');
  const connection = data.connection || {};
  const asn = connection.asn ? `AS${String(connection.asn).replace(/^AS/i, '')}` : null;
  return { ip: data.ip, area: join([data.region, data.country]), provider: field(connection.isp) || field(connection.org), asn };
}

export function parseIpinfo(data) {
  if (!data || !isIPAddressValue(data.ip)) throw new Error('Invalid IP response');
  const org = field(data.org);
  const asn = org && /^AS\d+/.test(org) ? org.split(/\s+/)[0] : null;
  return { ip: data.ip, area: join([data.region, data.country]), provider: org ? org.replace(/^AS\d+\s+/, '') || null : null, asn };
}

export function parseIpify(data) {
  if (!data || !isIPAddressValue(data.ip)) throw new Error('Invalid IP response');
  return { ip: data.ip, area: null, provider: null, asn: null };
}

export const CHAIN = [
  { id: 'ipwho.is', url: 'https://ipwho.is/', parse: parseIpwho },
  { id: 'ipinfo.io', url: 'https://ipinfo.io/json', parse: parseIpinfo },
  { id: 'ipapi.co', url: LOOKUP_URL, parse: parseLookup },
  { id: 'ipify', url: 'https://api.ipify.org?format=json', parse: parseIpify }
];

export const SERVER_PATH = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/api/whoami`;

const requestOptions = { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', headers: { Accept: 'application/json' } };

async function attempt(url, parse, fetcher, signal, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const relay = () => controller.abort();
  signal?.addEventListener('abort', relay, { once: true });
  try {
    const response = await fetcher(url, { ...requestOptions, signal: controller.signal });
    if (!response.ok) throw new Error('Lookup unavailable');
    return parse(await response.json());
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', relay);
  }
}

export async function lookupAddress({ signal, fetcher = fetch, timeoutMs = 3500, server = SERVER_PATH } = {}) {
  const attempts = [];
  if (server) attempts.push({ id: 'this site', url: server, parse: data => {
    if (!data || !isIPAddressValue(data.ip)) throw new Error('Invalid IP response');
    return { ip: data.ip, area: field(data.area), provider: field(data.provider), asn: field(data.asn) };
  } });
  attempts.push(...CHAIN);
  const failures = [];
  for (const provider of attempts) {
    if (signal?.aborted) throw new Error('Cancelled');
    try {
      const result = await attempt(provider.url, provider.parse, fetcher, signal, timeoutMs);
      return { ...result, source: provider.id };
    } catch {
      failures.push(provider.id);
    }
  }
  throw Object.assign(new Error('Every lookup failed'), { failures });
}
