export const LURE_LINK = 'secure-account-check.example/verify';
function clean(value) { return typeof value === 'string' && value.trim() ? value.trim().slice(0, 80) : null; }
export function providerName(raw) {
  const value = clean(raw);
  if (!value) return null;
  return value.replace(/^AS\d+\s+/i, '').trim() || null;
}
export function languageName(tag, display) {
  const code = clean(tag);
  if (!code) return null;
  try { return display(code.split('-')[0]) || null; } catch { return null; }
}
export function lure({provider, area} = {}) {
  const sender = providerName(provider);
  const place = clean(area);
  const opener = sender ? `${sender}: ` : 'Account notice: ';
  const where = place ? `We saw a sign-in attempt from ${place}. ` : 'We saw a sign-in attempt we could not verify. ';
  return {
    personal: Boolean(sender && place),
    text: `${opener}your payment could not be verified. ${where}Confirm your details within 24 hours to avoid disconnection: ${LURE_LINK}`
  };
}
export function hostOf(shown) { return new URL(`https://${shown}`).hostname; }
export function registrable(host) { return host.split('.').slice(-2).join('.'); }
export function lookalikes() {
  const rows = [
    {id: 'digit', shown: 'goog1e.com'},
    {id: 'script', shown: 'g\u043e\u043egle.com'},
    {id: 'subdomain', shown: 'google.com.account-check.example'}
  ];
  return rows.map(r => { const host = hostOf(r.shown); return {...r, host, owner: registrable(host)}; });
}
