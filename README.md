# CropCare Bihar

A simple crop health check for farmers in Bihar. Pick the crop, take one photo of a sick leaf, and get clear advice: how serious it is, what to do now, a cheap natural option, a medicine option with a safety tip, and a tip for next season.

Built solo for PromptWars x Quad Patna (AgriTech Bihar). Crop cycle stage: growing, pests and disease.

## Made for village farmers

- Big picture buttons for crops. No typing needed.
- Three numbered steps. Short words. Red, yellow and green signs show how serious the problem is.
- A Listen button reads the advice aloud.
- Works on basic phones. The photo is shrunk on the phone before sending.
- Weak network: if the internet drops, the photo waits on the phone and is sent later. Saved advice for common crop problems shows meanwhile.
- English and Hindi. A big language choice screen shows on the first visit, and a switch stays at the top. English is the default.
- Installable web app (PWA). Past checks stay on the phone.

## How it works

One photo goes to the server. The server makes a single Google Gemini vision call and returns structured advice. There is no agent loop and no tool use. The API key stays on the server.

## Structure

```
server/index.js    HTTP server: static files and POST /api/diagnose
server/gemini.js   The one Gemini call and its prompt
public/            Web app (index.html, css/, js/, sw.js, manifest)
public/js/api.js       Photo shrinking and the diagnose request
public/js/render.js    Result screens
public/js/storage.js   Past checks and the offline queue
public/js/i18n.js      English and Hindi text, language choice
public/js/advice.js    Offline advice for common problems (English and Hindi)
public/robots.txt, sitemap.xml   Search engine files
```

## Run

```bash
GEMINI_API_KEY=your_key npm start
# open http://localhost:3000
```

No dependencies. Needs Node 18 or newer.

## Disclaimer

This is guidance, not a guarantee. For serious cases the app tells the farmer to meet the local KVK officer.

## Live app

https://cropcare-bihar-fra.onrender.com (free host, may take about 30 seconds to wake up)

## Design

See [design.md](design.md) for the visual language and the farmer-friendly patterns.
