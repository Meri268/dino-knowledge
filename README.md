# Dino Knowledge 🦕

**AI Web Project · DGMD 2400 · Langara College**
**Student:** Phuong Phan

🌐 **Live site:** https://education-dinosaur.web.app
💻 **Code:** https://github.com/Meri268/dino-knowledge

A storybook-style dinosaur museum on the web. Visitors scroll through an animated story of the age of dinosaurs, create a free account, then explore an encyclopedia of 18 dinosaurs and ask an AI "Dino Expert" questions.

![Dino Knowledge logo](assets/logo.png)

---

## The idea and the problem it solves

Dinosaur facts online are scattered across long encyclopedia articles that are hard for kids and families to read, and many "fun fact" sites get the numbers wrong. **Dino Knowledge** puts the important facts in one friendly, colourful place:

- **Who lived when:** a timeline of the Triassic, Jurassic and Cretaceous periods.
- **What they were like:** cards with each dinosaur's name meaning, diet, size, location and a fun fact, with search and filters.
- **Questions in plain words:** an AI "Dino Expert" that answers questions using only the museum's own fact sheet, so its numbers match the cards.
- **Real sources:** every photo shows its author and licence, and each dinosaur links to Wikipedia.

## Pages

| Page | File | What it does |
|---|---|---|
| Login / landing | `index.html` | Animated scroll story (curtains open → the Earth → the asteroid → a 3D gallery of floating dinosaur cards), then the **Log in / Sign up** card (Firebase Authentication). |
| Main project page | `main.html` | The **Dino Encyclopedia** (logged-in users only): dinosaur cards with search and filters, detail pop-ups, **Ask the Dino Expert** chatbot, timeline, big ideas, "not dinosaurs", glossary and a rotating fun-fact banner. |
| Contact / single page | `contact.html` | Contact form with validation and a success message, plus an "About the project" section (logged-in users only). |
| Image credits | `credits.html` | Author and licence for every photo, plus the logo credit (public). |

## Tools used

| Tool | Used for |
|---|---|
| HTML, CSS, JavaScript (no framework) | The whole website |
| [Claude Code](https://claude.com/claude-code) (AI coding assistant) | Building the project step by step from my prompts (see below) |
| Firebase Authentication | Email + password sign up, log in, log out, password reset |
| Firebase Firestore | Saving a `users/{uid}` record on every login |
| Hugging Face Spaces (free) | The "Ask the Dino Expert" chatbot: Gemma 3 12B Space, with the Llama 3.2 3B Space as backup |
| Higgsfield (Nano Banana 2 model, free plan) | Generating the AI logo |
| GSAP 3 + ScrollTrigger | Scroll animations on the landing page |
| Google Fonts | Bagel Fat One, Gochi Hand, Nunito |
| Wikimedia Commons / Wikipedia | Dinosaur photos (with credits) and facts |
| Python `http.server` | Running the site locally |
| Pillow (Python) | Cutting the logo into a round badge and favicon sizes |
| axe-core | Accessibility testing in Step 9 |
| Git + GitHub | Version control and hosting the code |
| Firebase Hosting | Publishing the live website at education-dinosaur.web.app |

## Hugging Face feature: "Ask the Dino Expert"

**What:** a chatbot on `main.html` where visitors type a dinosaur question (or tap an example question) and get a short, friendly answer.

**Which Spaces:** two free Hugging Face Spaces run by Hugging Face, called through their public Gradio web API (`/gradio_api/call/...`):
- **[huggingface-projects/gemma-3-12b-it](https://huggingface.co/spaces/huggingface-projects/gemma-3-12b-it):** Google's Gemma 3 12B. It has a system-prompt input, which carries the museum fact sheet.
- **[huggingface-projects/llama-3.2-3B-Instruct](https://huggingface.co/spaces/huggingface-projects/llama-3.2-3B-Instruct):** Meta's Llama 3.2 3B, used automatically if the Gemma Space is busy or down.

**Why:** the encyclopedia cards only answer the questions we planned for. The chatbot lets visitors ask their own questions ("Which dinosaur was the longest?", "Is Pteranodon a dinosaur?") in plain words. To keep the answers accurate, `js/expert.js` turns `Media/dinosaurs.json` into a fact sheet and sends it as the system prompt. For anything in the museum, the model must use those facts and their exact numbers, so it matches the cards. For questions outside the encyclopedia (other dinosaurs, fossils, how scientists work), it may answer from well-established science, but it has to start with "That's not in our museum yet, but…", say when scientists aren't sure, and never make up facts. Answers stay short and kid-friendly.

**If the AI isn't available:** if both Spaces are asleep, busy or out of their free daily GPU time, the expert still answers simple questions straight from the JSON (a dinosaur by name, the longest/tallest dinosaur, a period, a glossary word, or "is X a dinosaur?"). The page never breaks.

**Token (optional):** the Spaces work without any token, so the expert also works on the public site. On my own computer, a Hugging Face token in `js/hf-config.local.js` gives a bigger free daily GPU allowance. That file is listed in `.gitignore` and never uploaded; a safe template, `js/hf-config.example.js`, is committed instead.

## AI-generated logo

- **Tool:** Higgsfield, model **Nano Banana 2** (Google), free plan, 1024 × 1024.
- **Prompt:**
  > Logo badge for a children's educational dinosaur museum website. A cute, friendly round-headed green brachiosaurus wearing small round reading glasses, peeking out from behind an open storybook, inside a circular cream badge. Children's picture-book illustration style: thick dark navy hand-drawn outlines, flat bright colours with a soft crayon texture. Palette: leaf green, sunflower yellow, tomato red, mint, cobalt blue, bubblegum pink, cream. Bold, simple shapes readable at small sizes as a favicon. No text, no letters, centred on a plain white background. Playful but polished.
- **Why it fits:** a dinosaur reading a book = learning about dinosaurs. The colours and crayon style match the rest of the site.
- **After generating:** the white square background was cropped to a transparent circle (`assets/logo.png`), and smaller copies were made for the header and favicon (`assets/icons/`). The untouched original is `assets/logo-original.png`.
- **Used in:** the header of every page, on top of the login card, and as the browser-tab icon.

## AI coding prompts, step by step

I built the site in small steps instead of one big prompt. For each step: the prompt I gave the AI coding assistant, then what it created, changed or fixed.

### Landing page and design system (Steps 1–2)

> I want to build a website about Dinosaur. Use /frontend-design /ui-ux-pro-max /figma:figma-use-motion /figma:figma-design-to-code if needed. My design system idea is: fun, colourful and animated. Colour theme is like children book. You can get all colour theme based on all the illustration images folder as well as the colour font type. Get more illustrate image in the internet if needed or use Higgsfield to make the still images move.
> 1. Landing like https://portresearch.co/
> 2. Earth pops up in the centre with text fading in on both sides: "Dinosaurs first appeared early in the Triassic period (specifically between 243 and 233.23 million years ago) during the Mesozoic era"
> 3. The asteroid flashes down (in motion), then becomes a still image at 60% opacity with the text: "Then sixty-six million years ago, an asteroid more than five miles wide smashed into the Earth at 70,000 miles per hour, killing off more than three-quarters of Earth's species"
> 4. All the dinosaur images appear as floating cards, like the Framer "Scroll 3D Gallery" component.

Follow-up: *"Yes, try Higgsfield."*

**What it did:**
- Built the design system in `css/style.css`: colour variables taken from the illustrations (paper, ink, grass, cobalt, tomato, bubblegum, mint, sunflower…), the fonts, "sticker" buttons, a shared header and footer, and crayon-coloured headlines (`js/crayon.js` colours each letter).
- Built the landing page (`index.html`, `css/landing.css`, `js/landing.js`): a theatre stage whose curtains open on scroll, a name marquee, the Earth popping up with the Triassic text, the asteroid falling with a flash and staying at 60% opacity, and a 3D "tunnel" gallery of all 20 cards built from `Media/dinosaurs.json`. Clicking a card opens a detail pop-up.
- Tried Higgsfield to animate the illustrations (see Problems).

### Step 4: Contact page

> So now we need to go back to our file and look for step 4, which is in the prompt contact page, and just follow step 4.
>
> *(Step 4 prompt:)* Build contact.html with a contact form (name, email, message) that has validation and a success message, plus an About-the-project section.

**What it did:** created `contact.html`, `css/contact.css`, `css/forms.css` and `js/contact.js`:
- Live validation with friendly error messages, a 1000-character counter, a hidden spam trap, a "shake" on errors and a "Roar-some!" success card.
- An About section (what the project is, tools, sources) and a "Did you know?" fun-fact box.

### Step 5: Firebase login

> Add Firebase Authentication (email/password sign up + login) to index.html, using js/firebase-config.js. After login, go to main.html. Protect main.html and contact.html so logged-out users are sent back to login. Add a Log out button. Tell me exactly what I need to set up in the Firebase console.

**What it did:**
- Created `js/firebase-config.js` (my web config only), `js/firebase.js` (loads Firebase from Google's CDN, no npm) and `js/auth.js` (log in / sign up switch, validation, show-password button, "Forgot your password?", friendly error messages).
- Created `js/guard.js`: protected pages stay hidden until Firebase answers, and logged-out visitors are sent to the login card, then brought back to the page they wanted.
- Added Log out buttons and gave me the Firebase console checklist (enable Email/Password, check Authorized domains).

### Step 3: Main page with the dinosaur content

I noticed: *"After you log in, the whole museum education doesn't show on the screen."* (Step 3 had been skipped.)

> Build main.html from Media/dinosaurs.json: a hero section, a card grid of all dinosaurs (image, name, meaning, period, diet), filters by period and diet, a search box, and a detail modal with every field plus the fun fact. Add a timeline of the periods, the topics sections, a rotating fun-facts banner, the glossary, and the "not dinosaurs" section. Show imageCredit under each image.

**What it did:** built `main.html`, `css/main.css` and `js/main.js`, and moved the pop-up styles into a shared `css/dialog.css`. Everything is loaded from the JSON, nothing is hard-coded:
- 18 cards with search, Period/Diet filters, a results count and a "no matches" message.
- A detail pop-up with every field.
- A timeline with clickable dinosaur names.
- Big-idea topics, "Not dinosaurs!", the glossary, and a fun-fact banner with pause/next buttons.
- It also fixed the header being see-through while scrolling.

### Step 6: Firestore users

> On every login, save or update users/{uid} in Firestore with uid, email, createdAt and lastLogin. Don't store passwords. Give me the Firestore security rules to paste in the console.

**What it did:**
- Created `js/users.js`. The first login creates `users/{uid}` with `uid`, `email`, `createdAt` and `lastLogin` (server timestamps); later logins only update `lastLogin`. `js/auth.js` calls it after log in / sign up. Passwords are never stored; Firebase Authentication handles them.
- Wrote `firestore.rules`:
  - Each user can only read and write their own record.
  - Only those four fields are allowed, and timestamps must come from the server.
  - `createdAt` can never change.
  - Everything else is locked.

### Step 7: Hugging Face feature

> Add an "Ask the Dino Expert" chatbot on main.html using a Hugging Face model, with dinosaurs.json used as context so the answers stay accurate. Keep my HF token out of GitHub. Explain how I add the token safely.

Follow-up: *"How can I connect the chat with AI to answer questions outside the encyclopedia?"* The expert's instructions were changed so it can also answer general dinosaur questions, clearly marked with "That's not in our museum yet, but…", while museum questions still use the JSON facts.

Testing then showed that Inference Providers refused every answer (HTTP 402) because my free account had no credits left. Follow-up: *"Try a free HF Space."* The chat was switched to the free Gemma 3 12B Space (with Llama 3.2 3B as backup), called through the Gradio web API. The token became optional.

**What it did:** added the Ask the Dino Expert section (`js/expert.js` and chat styles in `css/main.css`), with example-question buttons, a typing indicator and answers labelled "AI answer" or "Offline answer". It also added the git-ignored `js/hf-config.local.js` plus the safe template `js/hf-config.example.js`, and explained how to create a fine-grained token. Details are in the Hugging Face section above.

### Step 8: Logo

> I put my AI-generated logo in assets/logo.png. Add it to the header, the login page, and as the favicon.

Follow-up, since I didn't have a logo yet: *"Could you help me to generate the logo which is related to the project and put it in the website?"*

**What it did:**
- Generated the logo with Higgsfield (prompt above) and cut it into a transparent round badge.
- Made favicon and home-screen icon sizes.
- Added the logo to every header, on top of the login card, and as the favicon on every page.

### Step 9: Polish and check

> Review all 3 pages for responsiveness, accessibility and bugs. Fix any issues and list what you changed.

**What it did:** ran axe accessibility scans and checked phone, tablet and desktop layouts, then fixed:
1. Crayon headlines used `aria-label` on plain spans, which isn't allowed. They now use hidden plain text for screen readers.
2. Five low-contrast texts (red numbers and stamps, the yellow "Fun fact!" label).
3. Dinosaur cards were buttons containing headings and figures, which isn't valid HTML. The name is now the button, stretched over the whole card, with a visible keyboard focus ring.
4. The same invalid-HTML problem in the landing gallery cards.
5. The contact "Did you know?" box was a nested `<aside>` landmark; new facts are now also announced to screen readers.
6. On tablets, the dinosaur stickers covered the hero text.
7. A gap between the header and the sticky section links on the encyclopedia.
8. The footer "image credits" link opened a raw `.md` file. Added a real `credits.html` page.
9. A literal `&amp;` in one photo credit.

After the fixes, all four pages pass the axe scan with 0 violations.

### Step 10: README and GitHub

> Finish README.md with everything the assignment requires (see the PDF). Use the prompts and notes I give you. Then help me create a public GitHub repo and push. Double-check that no keys or tokens are committed.

**What it did:** wrote this README, ran `git init`, scanned every file for tokens and keys before committing, and set up `.gitignore`.

## Problems and how I solved them

| Problem | Solution |
|---|---|
| The local preview server got stuck on "starting" | Ran `python3 -m http.server 5173` directly instead. |
| GSAP animations fought with the CSS `scale` on the two host dinosaurs | Put each image in a wrapper div; CSS animates the image and GSAP moves the wrapper. Used a flipped PNG instead of a negative scale. |
| The curtain valance mask didn't render | Replaced it with a scalloped edge drawn with `::after`. |
| The sun's rays spun around the wrong centre | `transform-box: fill-box` on the SVG rays. |
| Gallery cards crowded the middle of the screen | Laid them out on a golden-angle spiral, so they form a tunnel with a clear centre. |
| Long names overflowed the pop-up title, and the mobile header wrapped onto two lines | Smaller, wrapping title and `white-space: nowrap` with smaller header buttons on phones. |
| Higgsfield refused to animate the illustrations, and refused GPT Image for the logo | Both models need a paid plan. Kept CSS/GSAP animation for the illustrations and used the free Nano Banana 2 model for the logo. |
| "Confirm password" still showed in log-in mode | `.field { display: grid }` overrode the `hidden` attribute. Added a global `[hidden] { display: none !important }`. |
| The Firebase snippet I pasted had npm `import` lines and a second config, which broke the page | Kept only the exported config object; Firebase loads from Google's CDN in `js/firebase.js`. |
| After logging in, `main.html` was empty | Step 3 had been skipped; built the encyclopedia (Step 3). |
| A Hugging Face token in browser code would be public | Token kept in a git-ignored local file, and it's optional, so the public site needs no token at all. |
| Hugging Face Inference Providers returned HTTP 402 "Purchase pre-paid credits" | Switched to free Hugging Face Spaces (Gemma 3 12B, backup Llama 3.2 3B) through their Gradio web API. |
| The official Gradio JavaScript client failed to connect ("Failed to fetch") | Called the Space's plain web API with `fetch` instead (two requests: start the job, then read the result). |
| After adding the token, the chat still said "offline" | The browser had cached the earlier "file not found". The token file is now always loaded fresh (`?v=` + time). |
| The logo came on a white square background | Cropped to a transparent circle with Pillow and made favicon sizes. |
| Accessibility and layout issues found in Step 9 | See the Step 9 list above. |
| `npm install -g firebase-tools` failed with a permissions error | Ran the Firebase tools through `npx firebase-tools` instead, so no global install was needed. |
| Publishing the whole folder could have uploaded the Hugging Face token file | Listed it (and other private or course files) under `ignore` in `firebase.json`, then checked that it returns 404 on the live site. |

## Ollama

Not used. The Dino Expert already has an offline mode that answers simple questions straight from `dinosaurs.json`, so a local model wasn't needed for this project.

## n8n

Not used yet. The contact form currently shows a success message without sending an email. `js/contact.js` has a marked spot where an n8n webhook (contact form → email to me) can be connected later.

## How to run the project

1. **Download the code**
   ```bash
   git clone https://github.com/Meri268/dino-knowledge.git
   cd dino-knowledge
   ```
2. **Start a local server** (the site loads JSON with `fetch`, so opening the HTML file directly won't work):
   ```bash
   python3 -m http.server 5173
   ```
   Open **http://localhost:5173** (use `localhost`, not `127.0.0.1`, because only `localhost` is an authorized Firebase domain).
3. **Firebase** (already configured in `js/firebase-config.js` for my project). To use your own project:
   - Create a Firebase project and a Web app, and paste its config into `js/firebase-config.js`.
   - In **Authentication → Sign-in method**, enable **Email/Password**.
   - In **Firestore Database**, create a database, then paste `firestore.rules` into the **Rules** tab and click **Publish**.
4. **Dino Expert:** works with no setup, using free Hugging Face Spaces. Answers take about 5–10 seconds, or longer if a Space is waking up.
   - Optional, for a bigger free daily allowance: copy `js/hf-config.example.js` to `js/hf-config.local.js` and paste a fine-grained, read-only Hugging Face token into it. This file is git-ignored, so never rename it.
5. Click **Log in** → **Sign up**, create an account, and explore the museum.

### Publishing the live site (Firebase Hosting)

`firebase.json` publishes the project folder and leaves out private and course files (the Hugging Face token file, `.md` files, the assignment PDF, dot-files). To publish a new version:

```bash
npx firebase-tools login
```

```bash
npx firebase-tools deploy --only hosting
```

The site is then live at **https://education-dinosaur.web.app**. Firebase allows sign-in on its own `.web.app` address automatically. The Dino Expert works there without a token, because the token is optional and is never uploaded.

## Security notes

- No passwords are stored by this project. Firebase Authentication handles them.
- The Firebase web config in `js/firebase-config.js` is not a secret: it only identifies the project. The data is protected by the Firestore security rules (`firestore.rules`), by Email/Password being the only sign-in method, and by the Authorized domains list.
- Never committed: `.env` files, `js/hf-config.local.js` (Hugging Face token), service-account or admin keys, `*.pem`/`*.key` files.

## Credits

- Dinosaur photos: Wikimedia Commons. Every author and licence is listed on the site's [Image credits](credits.html) page and in `Media/CREDITS.md`.
- Facts: Wikipedia (text licensed CC BY-SA) and the sources listed in `Media/dinosaurs.json`.
- Logo: AI-generated with Higgsfield (Nano Banana 2).
