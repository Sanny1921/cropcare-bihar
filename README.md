# CropCare Bihar

A simple crop health check for farmers in Bihar. Pick the crop, take one photo of a sick leaf, and get clear advice: how serious it is, what to do now, a cheap natural option, a medicine option with a safety tip, and a tip for next season. Works in English and Hindi.

- Live app: https://cropcare-bihar-fra.onrender.com (free host, the first load can take about 30 seconds)
- Built solo for PromptWars x Quad Patna (AgriTech Bihar)

## Chosen vertical

Agriculture, stage of the crop cycle: **growing, crop health checks (pests and disease)**.

## The problem

During the growing season a farmer sees something wrong on a leaf and has to guess: pest, disease or missing nutrient. A wrong guess wastes money on spray, wastes time, and can cost the harvest. Expert help (KVK, agriculture officers) is far away and busy. Many farmers use low-cost phones on weak networks, and many are more comfortable with pictures and Hindi than with long English text.

## Approach and logic

1. The farmer picks a crop from big picture tiles. No typing is needed.
2. The farmer takes a photo with the camera or picks one from the gallery. The phone shrinks it (max 1024 px, JPEG) so a weak network can send it. Big camera photos decode through createImageBitmap first, then an Image element, and finally the original file bytes, so a photo that fails one path still works.
3. The server checks the request, then makes **one** call to Google Gemini (vision) with a fixed prompt. There is no agent loop and no tool use.
4. The prompt makes the model answer only with JSON and set two safety flags:
   - `is_crop_photo`: false for selfies, objects, screenshots, blurry or dark photos. The app then shows "This does not look like a crop photo".
   - `plant_part_visible`: false when only a bulb, grain or vegetable is shown with no leaf or plant. The app then asks for a close photo of a leaf.
5. The server cleans the reply (allowed values only, limited length, at most 3 steps) and sends it to the app.
6. If the photo shows a different crop than the one picked (for example wheat while Rice is selected), the app says so and the advice is for the crop in the photo. The app shows a severity banner (colour, icon and word), the problem name with the photo, 3 numbered steps, and advice cards. A Listen button reads the advice aloud in the chosen language. A KVK alert shows when the case is serious.
7. If the network is down, the photo waits on the phone and is sent when internet returns, and saved advice for common problems shows meanwhile. If the AI fails while online, the farmer only sees "Something went wrong. Please try again." with a button. No codes or technical text are ever shown.

## How it works

```
Phone (PWA)  --photo + crop + language-->  Node server  --one call-->  Gemini
   ^                                          |  validate, rate limit,
   |                                          |  clean the reply
   +----------- simple advice JSON <----------+
```

## Assumptions

- Farmers have a smartphone with a camera and a browser, often with a weak or no network.
- English is the default so every reviewer can read it. Hindi is one tap away and is remembered on the phone.
- The model gives guidance, not a lab result. The app always tells serious cases to meet the local KVK officer.
- The free Gemini quota is enough for a demo. The server limits each visitor to 20 checks per minute to protect it.
- Six choices (rice, wheat, maize, potato, mustard, other) cover the main crops for this version.
- Chemical advice names common options only with a safety tip, and always points to the KVK for exact doses.

## Security

- The API key is only in a server environment variable. It is never in the code, the repo or the browser.
- Requests are validated: JSON only, size limit (about 4 MB photo, 5 MB body), JPEG and base64 check, crop and language from fixed lists (so free text cannot reach the AI prompt).
- Per-visitor rate limit on the AI endpoint, keyed on the address the host proxy appends (a faked header cannot dodge it). Slow or stalled requests time out.
- Security headers: Content-Security-Policy (same-origin only), nosniff, frame blocking, HSTS, no-referrer, permissions policy.
- Static files are served only from the `public/` folder, with a path traversal check.
- Errors sent to the browser are generic. Details never leave the server.
- All text from the AI is escaped before it is shown.

## Accessibility

- Picture tiles with text labels, large touch targets (at least 48 px), one task per screen.
- Severity is shown with colour, icon and word together. Text contrast is at least 4.5:1.
- Labels, roles and live regions for screen readers, a skip link, visible keyboard focus, and the page language is set (English or Hindi).
- Listen button with Hindi (hi-IN) or English voice.
- Respects reduced motion. Works without installing anything.

## Efficiency

- No dependencies and no framework. The whole app is a few small files, gzip compressed.
- Photos are shrunk on the phone before upload.
- One AI call per photo, with a fallback to a second model only on error.
- Service worker keeps the app working offline and always fetches the newest version first.

## Testing

```bash
npm test
```

Uses the built-in Node test runner (no extra packages). 33 tests cover request validation, the AI reply cleaning (including the not-a-crop and no-leaf rules), the rate limiter (including spoofed headers and eviction), the Gemini call (multi-part reply, model fallback), and the HTTP server (security headers, gzip, HEAD, path traversal, bad input, AI failure, rate limit).

## Structure

```
server/index.js      HTTP server: static files, security headers, POST /api/diagnose
server/gemini.js     The one Gemini call and its prompt
server/validate.js   Request checks
server/reply.js      Cleans the AI reply
server/ratelimit.js  Per-visitor limit
public/              Web app: index.html, css/, js/, sw.js, manifest, robots.txt, sitemap.xml
public/js/app.js     Screen logic
public/js/render.js  Result screens
public/js/api.js     Photo shrinking with decode fallbacks, and the request
public/js/i18n.js    English and Hindi text, language choice
public/js/advice.js  Offline advice for common problems (English and Hindi)
public/js/storage.js Past checks and the offline queue
test/                Automated tests
design.md            Visual language and farmer-friendly patterns
```

## Run

```bash
GEMINI_API_KEY=your_key npm start
# open http://localhost:3000
```

Needs Node 18 or newer. No install step.

## Disclaimer

This is guidance, not a guarantee. For serious cases the app tells the farmer to meet the local KVK officer.

## Future work

- More crops and local pest and disease names, checked with KVK experts.
- Continuous integration to run `npm test` on every push.
- Browser-side tests for the photo shrinking and the screens.
- Confidence calibration, so low-confidence answers are measured against real field cases.
