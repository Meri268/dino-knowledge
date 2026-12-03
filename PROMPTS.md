# Step-by-step prompts for Claude Code

Paste one prompt at a time. After each step, check the site in your browser, then commit:
`git add . && git commit -m "Step X: ..."`
Copy every prompt you use and a short note on what it did into README.md. Your assignment requires this.

---

**Step 1: Setup + Git**
> Read CLAUDE.md and assignment-requirements.pdf. Set up the project structure (index.html, main.html, contact.html, css/, js/, assets/), a .gitignore that blocks .env and any secret files, and a starter README.md. Run git init. Don't build the pages yet. Show me the plan first.

**Step 2: Design system**
> Using the frontend/UI-UX skills, propose a visual direction for the site: colour palette, fonts, buttons, cards and nav. Show me 2 options before building. Then create css/style.css with CSS variables, and a shared header/footer used on all 3 pages.

**Step 3: Main page with dinosaur content**
> Build main.html from Media/dinosaurs.json: a hero section, a card grid of all dinosaurs (image, name, meaning, period, diet), filters by period and diet, a search box, and a detail modal with every field plus the fun fact. Add a timeline of the periods, the topics sections, a rotating fun-facts banner, the glossary, and the "not dinosaurs" section. Show imageCredit under each image.

**Step 4: Contact page**
> Build contact.html with a contact form (name, email, message) that has validation and a success message, plus an About-the-project section.

**Step 5: Firebase login**
> Add Firebase Authentication (email/password sign up + login) to index.html, using js/firebase-config.js. After login, go to main.html. Protect main.html and contact.html so logged-out users are sent back to login. Add a Log out button. Tell me exactly what I need to set up in the Firebase console.

**Step 6: Firestore users**
> On every login, save or update users/{uid} in Firestore with uid, email, createdAt and lastLogin. Don't store passwords. Give me the Firestore security rules to paste in the console.

**Step 7: Hugging Face feature**
> Add an "Ask the Dino Expert" chatbot on main.html using a Hugging Face model, with dinosaurs.json used as context so the answers stay accurate. Keep my HF token out of GitHub. Explain how I add the token safely.

**Step 8: Logo**
> I put my AI-generated logo in assets/logo.png. Add it to the header, the login page, and as the favicon.

**Step 9: Polish + check**
> Review all 3 pages for responsiveness, accessibility and bugs. Fix any issues and list what you changed.

**Step 10: README + GitHub**
> Finish README.md with everything the assignment requires (see the PDF). Use the prompts and notes I give you. Then help me create a public GitHub repo and push. Double-check that no keys or tokens are committed.

**Optional:** Ollama offline chatbot / n8n automation that emails me when someone submits the contact form.
