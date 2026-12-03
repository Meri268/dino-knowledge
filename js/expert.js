/* ==========================================================
   Ask the Dino Expert (Step 7: Hugging Face feature)

   - Sends the question to a free Hugging Face Space: Google's
     Gemma 3 12B chat demo run by Hugging Face
     (huggingface-projects/gemma-3-12b-it). If that Space is busy
     or down, it tries the Llama 3.2 3B Space instead.
   - Spaces are called through their public Gradio web API, so
     no paid credits and no extra library are needed.
   - Media/dinosaurs.json is turned into a short fact sheet and
     sent as the system prompt, so the model answers with the
     museum's own facts instead of guessing.
   - Optional: a Hugging Face token in js/hf-config.local.js
     (git-ignored) gives you a bigger free daily GPU allowance on
     the Spaces. Without it the Spaces still work anonymously.
   - If every Space fails, the expert answers simple questions
     straight from the JSON, so the page never breaks.
   ========================================================== */

const SPACES = [
  {
    name: "Gemma 3 12B",
    host: "https://huggingface-projects-gemma-3-12b-it.hf.space",
    endpoint: "run",
    // inputs: message {text, files}, system prompt, max new tokens
    data: (system, text) => [{ text, files: [] }, system, 320],
  },
  {
    name: "Llama 3.2 3B",
    host: "https://huggingface-projects-llama-3-2-3b-instruct.hf.space",
    endpoint: "generate",
    // no system-prompt box: the fact sheet goes in front of the message
    data: (system, text) => [`${system}\n\nQUESTION:\n${text}`, 320, 0.4, 0.9, 50, 1.1],
  },
];
const TIMEOUT_MS = 60000; // a sleeping Space can take a while to wake up
const MAX_HISTORY = 4;    // last 2 questions + answers are remembered

const $ = (s, root = document) => root.querySelector(s);
const log = $("[data-expert-log]");
const form = $("[data-expert-form]");
const input = form.elements.q;
const sendBtn = $("[data-expert-send]");
const status = $("[data-expert-status]");

let data = null;
let systemPrompt = "";
let token = "";
let history = [];
let busy = false;

/* ---------- 1. Optional token (local file only, never on GitHub) ---------- */
async function loadConfig() {
  try {
    // "?v=" + time: always load a fresh copy, so a browser that cached
    // "file not found" (before the token was added) still finds it
    const cfg = await import(`./hf-config.local.js?v=${Date.now()}`);
    if (cfg.HF_TOKEN && !cfg.HF_TOKEN.includes("PASTE_")) token = cfg.HF_TOKEN;
  } catch {
    // No local file (e.g. on GitHub Pages): the Spaces are used anonymously
  }
}

/* ---------- 2. Turn dinosaurs.json into a fact sheet ---------- */
function buildContext(json) {
  const dinos = json.dinosaurs.map((d) =>
    `- ${d.name}${d.nickname ? ` (${d.nickname})` : ""}: means "${d.meaning}". ${d.period}, ${d.lived}. ` +
    `Diet: ${d.diet}. Group: ${d.group}. Length ${d.length_m} m, height ${d.height_m} m, weight ${d.weight}. ` +
    `Found in ${d.location}. ${d.discovered}. ${d.description} Fun fact: ${d.funFact}`
  ).join("\n");
  const notDinos = json.notDinosaurs.map((n) => `- ${n.name}: ${n.type}, ${n.lived}. ${n.description}`).join("\n");
  const periods = json.periods.map((p) => `- ${p.name} (${p.range}): ${p.summary}`).join("\n");
  const topics = json.topics.map((t) => `- ${t.title} ${t.text}`).join("\n");
  const glossary = json.glossary.map((g) => `- ${g.term}: ${g.definition}`).join("\n");
  const facts = json.funFacts.map((f) => `- ${f}`).join("\n");

  return `You are the "Dino Expert", a friendly guide in an online dinosaur museum for students and families.

RULES
- If the question is about something in the MUSEUM FACTS below, answer from those facts and use their exact numbers, so you match the museum's cards.
- If the museum facts don't cover it (another dinosaur, fossils, how scientists work, evolution, prehistoric animals, etc.), you may answer from well-established scientific knowledge. Start that kind of answer with "That's not in our museum yet, but…" so visitors know it comes from outside the encyclopedia.
- Be honest about uncertainty: say "scientists think" or "probably" when something is debated, give sizes and dates as estimates, and never make up names, numbers or discoveries. If you don't know, say so.
- Pterosaurs (like Pteranodon) and marine reptiles (like Mosasaurus) are NOT dinosaurs. Say so if asked.
- Keep answers short: 2 to 4 sentences, simple words, a friendly tone. Plain text only, no markdown, no lists unless asked.
- Only talk about dinosaurs, prehistoric life, fossils and this museum. Politely steer other topics back to dinosaurs.
- ${json.site?.note || ""}

MUSEUM FACTS
Dinosaurs in the museum:
${dinos}

Not dinosaurs:
${notDinos}

Time periods:
${periods}

Big ideas:
${topics}

Glossary:
${glossary}

Fun facts:
${facts}`;
}

/* ---------- 3. Chat UI ---------- */
function addMessage(role, text, { source, error } = {}) {
  const li = document.createElement("li");
  li.className = `msg msg--${role}${error ? " msg--error" : ""}`;
  const p = document.createElement("p");
  p.textContent = text; // never parsed as HTML
  li.append(p);
  if (source) {
    const s = document.createElement("small");
    s.className = "msg__source";
    s.textContent = source;
    li.append(s);
  }
  log.append(li);
  log.scrollTop = log.scrollHeight;
  return li;
}

function setBusy(on) {
  busy = on;
  sendBtn.disabled = on;
  sendBtn.textContent = on ? "Thinking…" : "Ask";
}

async function ask(question) {
  question = question.trim().slice(0, 300);
  if (!question || busy || !data) return;
  addMessage("user", question);
  input.value = "";
  setBusy(true);
  const typing = addMessage("bot", "The expert is thinking");
  typing.classList.add("msg--typing");

  let answer = "";
  let source = "";
  let error = false;

  try {
    const { text, space } = await askSpaces(question);
    answer = text;
    source = `AI answer · ${space} on a Hugging Face Space`;
  } catch (err) {
    console.warn("Dino Expert: Spaces unavailable:", err.message);
    answer = `${friendlyApiError(err)} Here's what the encyclopedia says:\n\n${localAnswer(question)}`;
    source = "Offline answer from the encyclopedia";
    error = true;
  }

  typing.remove();
  addMessage("bot", answer, { source, error });
  setBusy(false);
  input.focus();
}

/* ---------- 4. Hugging Face Space call (Gradio web API) ---------- */
async function askSpaces(question) {
  // Spaces don't keep a chat history over the API, so the last
  // couple of turns are written into the message itself.
  const earlier = history.length
    ? "Earlier in this chat:\n" + history.map((h) => `${h.role === "user" ? "Visitor" : "Dino Expert"}: ${h.content}`).join("\n") + "\n\nNew question: "
    : "";
  const text = earlier + question;

  let lastErr;
  for (const space of SPACES) {
    try {
      const answer = await callSpace(space, text);
      history.push({ role: "user", content: question }, { role: "assistant", content: answer });
      history = history.slice(-MAX_HISTORY);
      return { text: answer, space: space.name };
    } catch (err) {
      console.warn(`Dino Expert: ${space.name} failed:`, err.message);
      lastErr = err;
    }
  }
  throw lastErr;
}

async function callSpace(space, text) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    // Step 1: queue the job and get an event id
    const start = await fetch(`${space.host}/gradio_api/call/${space.endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ data: space.data(systemPrompt, text) }),
      signal: controller.signal,
    });
    if (!start.ok) {
      const err = new Error(`HTTP ${start.status}`);
      err.status = start.status;
      throw err;
    }
    const { event_id } = await start.json();

    // Step 2: read the result stream until "complete" (or "error")
    const res = await fetch(`${space.host}/gradio_api/call/${space.endpoint}/${event_id}`, {
      headers: token ? { Authorization: headers.Authorization } : {},
      signal: controller.signal,
    });
    const body = await res.text();
    const events = [...body.matchAll(/event: (\w+)\ndata: (.*)/g)];
    const done = events.find((e) => e[1] === "complete");
    if (!done) {
      const err = new Error(events.find((e) => e[1] === "error")?.[2] || "No answer");
      err.status = 503;
      throw err;
    }
    const answer = String(JSON.parse(done[2])[0] || "").trim();
    if (!answer) throw new Error("Empty answer");
    return answer;
  } finally {
    clearTimeout(timer);
  }
}

function friendlyApiError(err) {
  if (err.name === "AbortError") return "The AI expert took too long to answer.";
  if (err.status === 429 || /quota/i.test(err.message)) return "The AI expert has answered lots of questions today and needs a rest. Try again later.";
  return "The AI expert can't be reached right now.";
}

/* ---------- 5. Offline answers straight from the JSON ---------- */
function localAnswer(question) {
  const q = question.toLowerCase();
  const all = [...data.dinosaurs, ...data.notDinosaurs];
  const found = all.find((d) =>
    [d.name, d.nickname, d.id].filter(Boolean).some((n) => q.includes(n.toLowerCase())) ||
    q.includes(d.name.split(" ")[0].toLowerCase()));

  if (found && data.notDinosaurs.includes(found)) {
    return `${found.name} is not a dinosaur! It was a ${found.type.toLowerCase()} that lived ${found.lived}. ${found.description}`;
  }
  if (found) {
    const d = found;
    return `${d.name} ("${d.meaning}") lived in the ${d.period}, ${d.lived}. It was a ${d.diet.toLowerCase()} about ${d.length_m} m long, found in ${d.location}. Fun fact: ${d.funFact}`;
  }

  const ranked = (key) => [...data.dinosaurs].sort((a, b) => (b[key] || 0) - (a[key] || 0))[0];
  if (/longest|biggest|largest/.test(q)) {
    const d = ranked("length_m");
    return `The longest dinosaur in the museum is ${d.name}, at about ${d.length_m} m long (${d.weight.toLowerCase()}).`;
  }
  if (/tallest|highest/.test(q)) {
    const d = ranked("height_m");
    return `The tallest dinosaur in the museum is ${d.name}, about ${d.height_m} m tall.`;
  }
  const period = data.periods.find((p) => q.includes(p.id));
  if (period) {
    const names = period.dinosaurs.map((id) => data.dinosaurs.find((d) => d.id === id)?.name).filter(Boolean);
    return `${period.name} (${period.range}): ${period.summary} In the museum: ${names.join(", ")}.`;
  }
  const term = data.glossary.find((g) => q.includes(g.term.toLowerCase()));
  if (term) return `${term.term}: ${term.definition}`;

  return "I can only answer simple questions right now. Try asking about one dinosaur by name (like \"Stegosaurus\"), the longest dinosaur, or a time period such as the Jurassic.";
}

/* ---------- 6. Start ---------- */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  ask(input.value);
});
document.querySelectorAll("[data-ask]").forEach((b) => b.addEventListener("click", () => ask(b.textContent)));

setBusy(true);
await loadConfig();
try {
  const res = await fetch("Media/dinosaurs.json");
  data = await res.json();
  systemPrompt = buildContext(data);
  setBusy(false);
} catch (err) {
  console.error("Dino Expert could not load Media/dinosaurs.json", err);
  status.textContent = "Sorry, the expert couldn't load the museum facts. Please refresh the page.";
}
