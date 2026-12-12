# How hackable are you?

A page that reads itself out loud. You click once, and it shows what a website can learn about you, one reading at a time, at a pace you control. Nothing is typed, installed or logged into.

Live old version: https://divsvash.github.io/hackable/ (this branch is the rework, not deployed yet).

## The flow

1. **One click.** "start reading me". Nothing is measured before that.
2. **One reading at a time.** Eleven readings appear as you press *next*, never on a timer you can't stop. An optional *auto* toggle advances every nine seconds for people who would rather watch. *show the rest* opens everything at once.
3. **Every reading carries "how we got this"**: the exact API behind it, in one line.
4. **No score.** No grade, no percentage, no "you are 62% hackable". The closing lines say why.
5. **Scroll is never locked.** The page does not auto-scroll, does not move under you and does not capture the wheel, the touch or the keys. The only fixed element is the small control pill at the bottom.
6. **The IP lookup is opt-in.** It runs when you tap *look it up*, and the reading says who saw your IP.
7. **The attack is optional.** "show me how you'd use this" opens the phishing draft. "what about the wifi and the cable" opens the physical layer. "what this page can't see" lists what a page cannot measure.

## The readings

All from browser APIs, computed locally:

| reading | source |
| --- | --- |
| public IP, approximate area, provider, ASN | the tap-to-run lookup below |
| browser and platform label | `navigator.userAgent` |
| time zone | `Intl.DateTimeFormat().resolvedOptions().timeZone` |
| languages | `navigator.languages` |
| screen | `screen.width`, `screen.height`, `devicePixelRatio` |
| cores, memory, touch points | `hardwareConcurrency`, `deviceMemory`, `maxTouchPoints` |
| graphics renderer | `WEBGL_debug_renderer_info` |
| canvas digest | fixed 260×70 drawing, SHA-256 of the pixels |
| audio digest | offline oscillator + compressor, SHA-256 of the samples |
| local network candidates | `RTCPeerConnection` with no STUN or TURN |
| connection class and protocol | Network Information API, `location.protocol` |

Unavailable readings say *unavailable* or *not reported*. They never become a verdict.

## The IP lookup, and why it is a chain

The old build asked ipapi.co straight from the browser. On a rate-limited or blocked third-party call that fails for everyone, and it failed for the person reviewing it: three rows of "unavailable" in a row.

Now the tap tries, in order:

1. **This site's own server**, `GET /api/whoami` (`app/api/whoami/route.js`). It reads the address from `x-forwarded-for`, the coarse area from Vercel's geo headers when present, and fills in the provider with one server-side call to ipwho.is. Nothing in the visitor's browser is blocked, because the browser only talks to its own origin.
2. `ipwho.is` (CORS-enabled, no key).
3. `ipinfo.io`.
4. `ipapi.co`.
5. `ipify` (address only).

Each attempt has a 3.5 second ceiling. The first valid answer wins, and the reading names the source. If every attempt fails, the page says one honest line: the lookup didn't answer, a blocker or a rate limit drops calls made from a page like this one, and that is not the same as hidden.

## Hosting

Two shapes, one codebase.

- **With a server (divs.space / Vercel):** `npm run build && npm start`. `/api/whoami` exists, so the IP lookup never depends on a third-party call from the browser. Set `NEXT_PUBLIC_BASE_PATH=/hackable` if it is served under a rewrite at that path.
- **Static (GitHub Pages):** `npm run build:static` parks `app/api/` for the build, exports `out/`, then restores it. The page falls back to the provider chain above. Publish `out/` to `gh-pages`; Pages does not rebuild on push.

## Privacy

Nothing is measured before the start click. The only request this page can make is the IP lookup, on a tap. Each provider in that chain sees the visitor's IP, and the page says so next to the reading. Canvas and audio samples are hashed in the tab and never sent. Habit answers stay in React state and reset on reload. The theme choice is the only thing in session storage.

## Run and check

```sh
npm ci
npm run dev          # or npm run build && npm start
npm test             # 50 unit tests over the measurement and reading modules
node verify-rework.mjs   # browser pass: pace, scroll, lookup, failure, phone, themes
```

`verify-rework.mjs` asserts that the page makes no request before the tap, that the document scrolls while readings are still coming, that the lookup answers through the server route, that a dead lookup produces one line, that nothing overflows at 390px, and it writes the review screenshots to `/downloads/hackable-rework/`.

## Files

- `app/page.js` — the flow: start, one reading at a time, the optional panels
- `app/readings.mjs` — turns measurements into the eleven readings, with the "how we got this" line
- `app/lookup.mjs` — the lookup chain
- `app/api/whoami/route.js` — the server-side lookup
- `app/Phishing.js`, `app/Plug.js` — the optional attack and physical layers
- `app/browser.mjs`, `device.mjs`, `fingerprint.mjs`, `connection.mjs`, `rtc.mjs` — the measurements
- `app/globals.css`, `app/layout.js` — serif, pink, the theme switch
- `scripts/build-static.mjs` — the static export for Pages
