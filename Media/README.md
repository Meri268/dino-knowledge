# Media — Dino Knowledge content pack

Content for the dinosaur website. Everything Claude Code needs to build the pages is in this folder.

## What's here

| File | What it is |
|---|---|
| `dinosaurs.json` | All site content: 18 dinosaurs, 2 "not a dinosaur" reptiles, the 3 time periods, 6 info topics, fun facts, a glossary, and sources |
| `download_images.py` | Run once on your Mac to download one free image per dinosaur and topic into `images/` |
| `images/` | Gets filled by the script (`tyrannosaurus.jpg`, `triceratops.jpg`, …) |
| `image-credits.json` / `CREDITS.md` | Made by the script: the author and license for every image |

## Step 1 — Download the images

Open Terminal and run:

```bash
cd ~/Desktop/"Website Project"/Media
python3 download_images.py
```

It takes about 30 seconds. It also updates each `image` path in `dinosaurs.json` and adds an `imageCredit` line for each image.
If macOS asks you to install developer tools for `python3`, click **Install** and then run the command again.

## Step 2 — Hand it to Claude Code

Example prompt for building the main page:

> Read `Media/dinosaurs.json`. On the main project page, build a responsive card grid of all `dinosaurs` (image, name, meaning, period, diet, length).
> Clicking a card opens a detail view with every field and the `funFact`. Add filter buttons for period (Triassic / Jurassic / Cretaceous) and diet.
> Add sections for `topics`, a timeline from `periods`, a rotating `funFacts` banner, and the `glossary`.
> Show each image's `imageCredit` in small text under it, and link to `CREDITS.md` in the footer.

## Data shape (one dinosaur)

```json
{
  "id": "triceratops", "name": "Triceratops", "pronunciation": "try-SERR-a-tops",
  "meaning": "Three-horned face", "period": "Late Cretaceous", "lived": "68 – 66 mya",
  "diet": "Herbivore", "group": "Ceratopsian", "length_m": 9, "height_m": 3,
  "weight": "About 6–12 tonnes", "location": "Western North America",
  "discovered": "Named in 1889 by Othniel Charles Marsh",
  "description": "…", "funFact": "…",
  "wikipedia": "https://en.wikipedia.org/wiki/Triceratops",
  "image": "images/triceratops.jpg", "imageCredit": "Author — CC BY-SA 4.0 (Wikimedia Commons)"
}
```

## Ideas for the Hugging Face requirement

- **"Ask the Dino Expert" chatbot**: a Hugging Face text-generation model that answers questions, with `dinosaurs.json` passed in as context.
- **"Which dinosaur is this?" image classifier**: users upload a photo of a toy or skeleton, and a Hugging Face image-classification or zero-shot (CLIP) model guesses the dinosaur from the 18 names.
- **Text-to-speech**: reads each dinosaur's description aloud, which helps kids and accessibility.

## Licensing notes

- The facts are written in plain language from general scientific knowledge. Length, weight, and dates are estimates.
- The images are Creative Commons or public domain. You **must** show the author and license credit. The script collects these for you.
- Don't use movie images (for example, Jurassic Park). They're copyrighted.
