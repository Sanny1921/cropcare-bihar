# CropCare Bihar - Design

## Who it is for

A farmer in Bihar with a low-cost Android phone, a patchy network, sun glare, dirty hands and limited reading comfort in English. One thumb, one task: "What is wrong with my crop and what do I do?"

## What we studied

- Plantix (plant diagnosis app used by smallholders): one big camera action, diagnosis shown as a photo card, short treatment blocks, crop picker as images. We keep: camera first, photo beside the result, treatment split into clear blocks.
- Kisan Suvidha and other government farmer apps: icon grids with a label under each icon, because many users recognise pictures faster than words. We keep: big icon tiles with one-word labels. We drop: dense menus and long lists.
- Material Design and Apple HIG touch guidance: touch targets of at least 48 px, one primary action per screen, strong contrast.
- Research on readability of farmer apps (ICAR Indian Journal of Agricultural Sciences, 2022): short words, short sentences and visuals help low-literacy users.

## Visual language

Warm, earthy and calm. Green for growth and "go". Sun yellow for the main call to action. Cream background instead of cold white, like paper in sunlight. Rounded shapes, soft shadows, flat illustrations. No photos of stock models, no emojis. Icons are simple outline SVGs, drawn thick.

## Colour

| Role | Value |
| --- | --- |
| Leaf green (brand, header) | #14532d |
| Fresh green (success, selected) | #16a34a |
| Sun yellow (primary action) | #f5b301 on dark text #2b2100 |
| Cream (page) | #fbf7ee |
| Card | #ffffff |
| Text | #1f2a1f |
| Muted text | #566456 |
| Healthy | #16a34a |
| Small problem | #eab308 |
| Be careful | #f97316 |
| Big problem | #dc2626 |

Severity is never colour only. Each level also has a word and an icon.

## Type

System font stack only (no web fonts, saves data). Base 18 px, line height 1.45. Page title 28 px bold. Card titles 20 px bold. Body never below 16 px. Sentences of 10 words or fewer.

## Spacing and shape

8 px grid. Page padding 16 px. Card radius 20 px. Tiles radius 18 px. Gaps 12 px. Every tap target is at least 56 px high.

## Components

- Hero: green header with a flat field illustration and one line: "Check your crop with one photo".
- Crop tiles: 3 by 2 grid, round pastel icon plate, bold one-word label. Selected tile gets a green border and a check badge.
- Photo box: large dashed camera area. After the photo, it shows the photo with a "Change photo" label.
- Primary button: full width, sun yellow, 60 px high, icon plus label. Disabled state is grey with a hint under it.
- Result banner: big round icon, one word (Healthy, Small problem, Be careful, Big problem), colour from the severity scale.
- Diagnosis card: photo thumbnail left, problem name right, one short sentence.
- Step cards: big number badge, one short action each, 3 at most.
- Advice cards: Cheap and natural (leaf, green), Medicine, be safe (drop, blue), Next season (shield, purple). Icon plate on the left, text on the right.
- Expert alert: orange card with a person icon: "Show this to your KVK officer".
- Listen button: reads the advice aloud for users who prefer to hear it.

## Farmer-friendly patterns

- Picture first, text second. No typing anywhere.
- One screen, three steps, top to bottom.
- Plain words. No chemical jargon in headings.
- Works offline: saved advice appears when the network is gone, and the photo is sent when it returns.
- Low data: page is under 100 KB, photo is shrunk on the phone.
- Safety is always stated next to any chemical.
