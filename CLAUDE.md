# Project brief — Dino Knowledge (AI Web Project, DGMD 2400, Langara)

Student: Phuong Phan. Full assignment: `assignment-requirements.pdf` (read it before starting).

## What we're building
An educational dinosaur website, built with plain **HTML, CSS and JavaScript** (no frameworks unless asked).

## Required pages
1. `index.html`: **Login / Sign up** page (Firebase Authentication, email and password).
2. `main.html`: **Main project page**: the dinosaur encyclopedia. Only logged-in users can see it; redirect everyone else to login.
3. `contact.html`: **Contact / single page**.

## Required features
- Firebase Authentication: users can create an account and log in.
- Firestore: on every login, save a `users/{uid}` record with `uid`, `email`, `createdAt`, `lastLogin`. Never store passwords.
- At least one Hugging Face feature with a clear purpose (planned: "Ask the Dino Expert" chatbot, or a "Which dinosaur is this?" image classifier).
- An AI-generated logo, saved in `assets/logo.png` (the student provides this).
- Optional: an Ollama offline chatbot and an n8n automation (for example, the contact form → email).
- `README.md` documenting the tools, the Hugging Face feature, the logo prompts, each AI coding prompt with what it changed, problems and fixes, and how to run the project.

## Content: all in `Media/`
- `Media/dinosaurs.json` is the single source of content:
  - `dinosaurs`: 18 entries, each with id, name, pronunciation, meaning, period, lived, diet, group, length_m, height_m, weight, location, discovered, description, funFact, wikipedia, image, imageCredit
  - `notDinosaurs`: 2 entries
  - also `periods`, `topics`, `funFacts`, `glossary`, `sources`
- `Media/images/` holds one image per entry; the `image` paths are relative to `Media/`.
- `Media/CREDITS.md` and `Media/image-credits.json` hold the image licenses. **Always show `imageCredit` under each image** and link to the credits page. Load the content with `fetch('Media/dinosaurs.json')`; don't hard-code it.

## Rules
- Keep Firebase config in `js/firebase-config.js`. Keep the Hugging Face token out of the code: put it in a `.env`/config file that is listed in `.gitignore`.
- Never commit API keys, tokens, `.env` or private keys (the repo must be public).
- Build in small steps; the student commits to Git after each step.
- Responsive (mobile first), accessible (alt text, contrast, keyboard navigation).
- Design: bold, playful-but-polished "natural history museum meets modern UI". Avoid any Jurassic Park branding.
