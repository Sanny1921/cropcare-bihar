# CropCare Bihar

AI crop health checkup for farmers in Bihar. Take one photo of a sick leaf, get the likely problem, how serious it is, and what to do today - in simple English, on a basic smartphone, on a patchy network.

Built for **PromptWars x Quad Patna** (AgriTech Bihar), 5 Dec 2026.

## The problem

Every season a farmer in Bihar spots something wrong with a crop and has to guess: pest, disease, or deficiency? A wrong guess costs the spray, the time, and sometimes the harvest. Expert help (KVK, agriculture officers) is far away and busy.

## What it does

Crop cycle stage: **Growing - crop health checkups, pests and disease**.

1. The farmer photographs the sick leaf or plant (camera or gallery).
2. Optionally picks the crop (paddy, wheat, maize, potato, mustard, gram...) and describes what they see.
3. The photo goes to a server-side AI plant doctor (Google Gemini vision).
4. The app shows: the likely issue and type, severity, confidence, what to do now (3 steps), a low-cost organic option, a chemical option with a safety caution, prevention tips, and a "see an expert" flag when it looks serious.
5. Past checkups are saved on the phone and readable offline.

## Built for the field, not the demo

- **Basic smartphones:** vanilla HTML/CSS/JS, no frameworks, full page under 70 KB, installable as a PWA.
- **Patchy internet:** the photo is compressed on the phone before upload; the app shell and an offline advice library (10 common Bihar crop problems) are cached by a service worker; if the network drops, the diagnosis queues on the phone and sends itself when the connection returns.
- **Simple English:** short sentences, big text, clear buttons, icons instead of jargon.

## Tech

- Frontend: static PWA (service worker, manifest, localStorage history and queue)
- Backend: zero-dependency Node.js server (`server.js`) serving the PWA and `POST /api/diagnose`
- AI: Gemini `gemini-flash-lite-latest` vision via a server-side API key (never exposed to the client)
- Hosting: free tier, key in server environment variable only

## Run locally

```bash
GEMINI_API_KEY=your_key node server.js
# open http://localhost:3000
```

## API

`POST /api/diagnose` with JSON `{ "image": "<base64 jpeg>", "crop": "Paddy (Rice)", "symptoms": "..." }` returns structured advice JSON (status, issue name/type, confidence, severity, actions, treatments, prevention, see_expert).

## Disclaimer

Advice is guidance, not a guarantee. For serious spread the app tells the farmer to also contact the local KVK or agriculture officer.
