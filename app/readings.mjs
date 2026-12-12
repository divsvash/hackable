const clean = (value, max = 80) => typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null;
const shortHash = hash => hash ? `${hash.slice(0, 16)}…` : null;

export function browserLabel(ua) {
  const value = typeof ua === 'string' ? ua : '';
  const safari = /Version\/([\d.]+)[^)]*Safari/.exec(value);
  if (safari) return `Safari ${safari[1]}`;
  const match = /(Firefox|Edg|OPR|Chrome)\/(\d+)/.exec(value);
  if (!match) return null;
  const name = { Edg: 'Edge', OPR: 'Opera' }[match[1]] || match[1];
  return `${name} ${match[2]}`;
}

export function machineLine(device) {
  if (!device) return null;
  const parts = [];
  if (device.logicalProcessors) parts.push(device.logicalProcessors === 1 ? '1 core' : `${device.logicalProcessors} cores`);
  if (device.memoryGiB) parts.push(`${device.memoryGiB} GiB memory`);
  if (Number.isInteger(device.touchPoints)) parts.push(device.touchPoints === 1 ? '1 touch point' : `${device.touchPoints} touch points`);
  return parts.length ? parts.join(' · ') : null;
}

export function screenLine(browser) {
  if (!browser) return null;
  const size = browser.width && browser.height ? `${browser.width} × ${browser.height} CSS px` : null;
  const ratio = browser.pixelRatio ? `${browser.pixelRatio}×` : null;
  const parts = [size, ratio].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}

export function networkLine(connection) {
  if (!connection) return null;
  const parts = [];
  if (connection.type) parts.push(connection.type.replace(/^wifi$/i, 'Wi-Fi'));
  if (connection.effectiveType) parts.push(`${connection.effectiveType} class`);
  if (connection.downlink !== null && connection.downlink !== undefined) parts.push(`~${connection.downlink} Mbps`);
  if (connection.rtt !== null && connection.rtt !== undefined) parts.push(`${connection.rtt} ms round trip`);
  if (connection.protocol) parts.push(connection.protocol.replace(':', ''));
  return parts.length ? parts.join(' · ') : null;
}

export function candidateLine(rtc) {
  if (!rtc || !rtc.candidates || !rtc.candidates.length) return null;
  const shown = rtc.candidates.slice(0, 3).map(row => `${row.address} (${row.kind === 'mdns' ? 'mDNS name' : 'local IP'})`);
  const rest = rtc.candidates.length - shown.length;
  return shown.join(' · ') + (rest > 0 ? ` · +${rest} more` : '');
}

export function ipLines(ip) {
  if (!ip || ip.status === 'idle') return { value: 'not looked up', detail: null };
  if (ip.status === 'loading') return { value: 'asking ipapi.co…', detail: null };
  if (ip.status === 'error') return { value: 'the lookup didn’t answer', detail: 'Every provider I tried failed. A blocker or a rate limit drops calls made from a page like this one. Not the same as hidden.' };
  const data = ip.data || {};
  return {
    value: data.ip || 'no address returned',
    detail: [data.area, data.provider, data.asn].filter(Boolean).join(' · ') || null,
    source: data.source || null
  };
}

export function buildReadings({ browser, device, graphics, canvas, audio, rtc, connection, ip }) {
  const ipRow = ipLines(ip);
  const rows = [
    {
      id: 'ip',
      label: 'your public IP',
      value: ipRow.value,
      detail: ipRow.detail,
      how: ipRow.source === 'this site'
        ? "Your traffic arrived here, so this site's own server read the address and the network behind it. No third party had to see you."
        : ipRow.source
        ? `One tap, and the answer came from ${ipRow.source}. It saw your IP to give it.`
        : 'One tap asks for the address your traffic arrives from, an approximate area and the network that owns it. This page tries its own server first, then ipwho.is, ipinfo.io, ipapi.co and ipify. Each one sees your IP.',
      ready: true,
      optional: true
    },
    {
      id: 'label',
      label: 'the label your browser wears',
      value: browserLabel(device?.userAgent) || 'not reported',
      detail: clean(device?.userAgent, 110) ? `${clean(device?.userAgent, 110)}${device.userAgent.length > 110 ? '…' : ''}` : null,
      how: 'navigator.userAgent. Your browser sends a version of this before you decide anything about the page.',
      ready: Boolean(device)
    },
    {
      id: 'clock',
      label: 'where your clock thinks you are',
      value: browser?.timeZone || 'not reported',
      detail: null,
      how: 'Intl.DateTimeFormat().timeZone. The zone, not the city. It is a strong hint and a weak fact.',
      ready: Boolean(browser)
    },
    {
      id: 'languages',
      label: 'the languages you’d accept',
      value: browser?.languages?.length ? browser.languages.join(' · ') : 'not reported',
      detail: null,
      how: 'navigator.languages, sent as Accept-Language on every request. Usually the order says where you learned to type.',
      ready: Boolean(browser)
    },
    {
      id: 'screen',
      label: 'your screen',
      value: screenLine(browser) || 'not reported',
      detail: null,
      how: 'screen.width, screen.height and window.devicePixelRatio. No screenshot, no window titles.',
      ready: Boolean(browser)
    },
    {
      id: 'machine',
      label: 'your machine, in round numbers',
      value: machineLine(device) || 'not reported',
      detail: device?.platform ? `platform label: ${device.platform}` : null,
      how: 'navigator.hardwareConcurrency and deviceMemory. Rounded by the browser on purpose.',
      ready: Boolean(device)
    },
    {
      id: 'graphics',
      label: 'your graphics card’s name',
      value: clean(graphics?.renderer, 44) ? `${clean(graphics?.renderer, 44)}${graphics.renderer.length > 44 ? '…' : ''}` : 'not available',
      detail: graphics?.renderer ? clean(graphics.renderer, 160) : graphics?.vendor ? clean(graphics.vendor, 60) : null,
      how: 'WebGL hands over the driver string. A label on its own, and privacy tools can mask it.',
      ready: Boolean(graphics)
    },
    {
      id: 'canvas',
      label: 'how your browser draws',
      value: shortHash(canvas?.hash) || 'unavailable here',
      detail: null,
      how: 'I draw the same 260 × 70 image on every visit and hash the pixels with SHA-256. Same drawing, same hash; a different renderer, a different one.',
      ready: Boolean(canvas)
    },
    {
      id: 'audio',
      label: 'how your browser sounds',
      value: shortHash(audio?.hash) || 'unavailable here',
      detail: null,
      how: 'A short oscillator through a compressor, rendered offline. Nothing plays. The samples get hashed the same way.',
      ready: Boolean(audio)
    },
    {
      id: 'rtc',
      label: 'what leaks out of your network stack',
      value: candidateLine(rtc) || (rtc ? `nothing visible (${rtc.status})` : 'gathering…'),
      detail: null,
      how: 'RTCPeerConnection with no STUN or TURN server. Local interface addresses, or mDNS names the browser makes up to hide them.',
      ready: Boolean(rtc)
    },
    {
      id: 'network',
      label: 'how your network describes itself',
      value: networkLine(connection) || 'not reported',
      detail: connection?.saveData ? 'data saver is on' : null,
      how: 'The Network Information API, plus the protocol this page actually loaded over. Rounded estimates, not a speed test.',
      ready: Boolean(connection)
    }
  ];
  return rows;
}
