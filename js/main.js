/* ==========================================================
   Encyclopedia (main.html)
   Everything on this page is built from Media/dinosaurs.json.
   ========================================================== */
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Small helper to build elements safely (text is never parsed as HTML)
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    children.flat().forEach((c) => c != null && node.append(c));
    return node;
  }

  const periodKey = (p = "") => ["triassic", "jurassic", "cretaceous"].find((k) => p.toLowerCase().includes(k)) || "other";
  const dietKey = (d = "") => (/^herbivore/i.test(d) ? "plants" : /^(carnivore|piscivore)/i.test(d) ? "meat" : "other");
  const dietLabel = (d) => ({ plants: "🌿 Plant-eater", meat: "🍖 Meat-eater" }[dietKey(d)] || d);

  // Give the fixed top bar a solid backing once the page scrolls
  const topbar = $(".topbar");
  const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // The section links stick right under the header, whatever its height
  const setTopbarHeight = () =>
    document.documentElement.style.setProperty("--topbar-h", `${Math.round(topbar.getBoundingClientRect().height)}px`);
  new ResizeObserver(setTopbarHeight).observe(topbar, { box: "border-box" });

  let data = null;
  let byId = new Map();
  const state = { q: "", period: "all", diet: "all" };

  /* ---------------- Load ---------------- */
  fetch("Media/dinosaurs.json")
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((json) => {
      data = json;
      byId = new Map(json.dinosaurs.map((d) => [d.id, d]));
      renderSite();
      renderCards();
      renderTimeline();
      renderTopics();
      renderNotDinos();
      renderGlossary();
      startFacts();
    })
    .catch((err) => {
      console.error("Could not load Media/dinosaurs.json", err);
      $("[data-count]").textContent = "Sorry, the dinosaurs could not be loaded. Please refresh the page.";
    });

  /* ---------------- Hero + note ---------------- */
  function renderSite() {
    if (data.site?.tagline) $("[data-tagline]").textContent = data.site.tagline + ".";
    if (data.site?.note) $("[data-site-note]").textContent = data.site.note;
    $('[data-stat="dinos"]').textContent = data.dinosaurs.length;
    $('[data-stat="periods"]').textContent = data.periods.length;
  }

  /* ---------------- Cards ---------------- */
  const grid = $("[data-grid]");

  function card(d) {
    const pk = periodKey(d.period);
    // The whole card is clickable through the name button, whose ::after
    // stretches over the card (a button may not contain headings/figures).
    return el("li", {},
      el("article", { class: `dino-card dino-card--${pk}`, onclick: () => openDialog(d) },
        el("figure", {},
          el("div", { class: "dino-card__frame" },
            el("img", { class: "dino-card__img", src: `Media/${d.image}`, alt: d.name, loading: "lazy", width: 400, height: 300 })),
          el("figcaption", { class: "credit", text: `Image: ${d.imageCredit || "see credits"}` })),
        el("h3", { class: "dino-card__name" },
          el("button", { class: "dino-card__open", type: "button", "aria-haspopup": "dialog", text: d.name })),
        el("p", { class: "dino-card__meaning", text: `“${d.meaning}”` }),
        el("p", { class: "dino-card__tags" },
          el("span", { class: "tag", text: d.period }),
          el("span", { class: "tag", text: dietLabel(d.diet) }))));
  }

  function matches(d) {
    if (state.period !== "all" && periodKey(d.period) !== state.period) return false;
    if (state.diet !== "all" && dietKey(d.diet) !== state.diet) return false;
    if (!state.q) return true;
    const hay = [d.name, d.nickname, d.meaning, d.group, d.location].join(" ").toLowerCase();
    return state.q.split(/\s+/).every((w) => hay.includes(w));
  }

  function renderCards() {
    const list = data.dinosaurs.filter(matches);
    grid.replaceChildren(...list.map(card));
    const total = data.dinosaurs.length;
    $("[data-count]").textContent = list.length === total
      ? `Showing all ${total} dinosaurs`
      : `Showing ${list.length} of ${total} dinosaurs`;
    $("[data-empty]").hidden = list.length > 0;
  }

  // Search (small debounce so typing stays smooth)
  let searchTimer;
  $("[data-search]").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.q = e.target.value.trim().toLowerCase();
      if (data) renderCards();
    }, 120);
  });

  // Filter chips
  $$("[data-filter]").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip-btn");
      if (!btn) return;
      setFilter(group.dataset.filter, btn.dataset.value);
    });
  });

  function setFilter(name, value) {
    state[name] = value;
    $$(`[data-filter="${name}"] .chip-btn`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
    if (data) renderCards();
  }

  $("[data-clear]").addEventListener("click", () => {
    $("[data-search]").value = "";
    state.q = "";
    setFilter("period", "all");
    setFilter("diet", "all");
    $("[data-search]").focus();
  });

  /* ---------------- Dialog ---------------- */
  const dialog = $("[data-dialog]");

  function openDialog(d) {
    const set = (k, v) => { const node = $(`[data-d="${k}"]`, dialog); if (node) node.textContent = v || "—"; };
    const img = $('[data-d="image"]', dialog);
    img.src = `Media/${d.image}`;
    img.alt = d.name;
    set("imageCredit", `Image: ${d.imageCredit || "see credits"}`);
    set("periodGroup", [d.period, d.group].filter(Boolean).join(" · "));
    set("name", d.nickname && d.nickname !== d.name ? `${d.name} (${d.nickname})` : d.name);
    set("pronunciation", d.pronunciation);
    set("meaning", d.meaning ? `“${d.meaning}”` : "");
    set("description", d.description);
    set("funFact", d.funFact);
    set("lived", d.lived);
    set("diet", d.diet);
    set("length", d.length_m ? `${d.length_m} m` : "");
    set("height", d.height_m ? `${d.height_m} m` : "");
    set("weight", d.weight);
    set("location", d.location);
    set("discovered", d.discovered);
    const wiki = $('[data-d="wikipedia"]', dialog);
    wiki.href = d.wikipedia || "#";
    wiki.hidden = !d.wikipedia;
    dialog.showModal();
    $("[data-close]", dialog).focus();
  }

  $("[data-close]", dialog).addEventListener("click", () => dialog.close());
  // Click on the dimmed backdrop closes the dialog
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  /* ---------------- Timeline ---------------- */
  function renderTimeline() {
    const icons = { triassic: "🌋", jurassic: "🌿", cretaceous: "🌸" };
    const items = data.periods.map((p) =>
      el("li", { class: `era era--${p.id}` },
        el("span", { class: "era__dot", "aria-hidden": "true", text: icons[p.id] || "🦕" }),
        el("article", { class: "era__card" },
          el("h3", { class: "era__name", text: p.name }),
          el("p", { class: "era__range", text: p.range }),
          el("p", { class: "era__summary", text: p.summary }),
          el("p", { class: "era__who", text: "Who lived then:" }),
          el("ul", { class: "era__dinos" },
            (p.dinosaurs || []).map((id) => byId.get(id)).filter(Boolean).map((d) =>
              el("li", {}, el("button", { type: "button", text: d.nickname || d.name, onclick: () => openDialog(d) })))))));
    items.push(el("li", { class: "extinction-marker" },
      el("img", { src: "assets/illustrations/asteroid.png", alt: "" }),
      el("span", { text: "66 million years ago: the asteroid hits and the age of dinosaurs ends" })));
    $("[data-timeline]").replaceChildren(...items);
  }

  /* ---------------- Topics ---------------- */
  function renderTopics() {
    $("[data-topics]").replaceChildren(...data.topics.map((t, i) =>
      el("article", { class: "topic", id: `topic-${t.id}` },
        el("header", { class: "topic__head" },
          el("span", { class: "topic__num", "aria-hidden": "true", text: i + 1 }),
          el("h3", { text: t.title })),
        el("div", { class: "topic__body" },
          t.image ? el("figure", {},
            el("img", { src: `Media/${t.image}`, alt: t.title, loading: "lazy" }),
            el("figcaption", { class: "credit", text: `Image: ${t.imageCredit || "see credits"}` })) : null,
          el("p", { text: t.text })))));
  }

  /* ---------------- Not dinosaurs ---------------- */
  function renderNotDinos() {
    $("[data-not-dinos]").replaceChildren(...data.notDinosaurs.map((n) =>
      el("article", { class: "not-card" },
        el("span", { class: "not-card__stamp", text: "Not a dino!" }),
        el("figure", {},
          el("img", { src: `Media/${n.image}`, alt: n.name, loading: "lazy" }),
          el("figcaption", { class: "credit", text: `Image: ${n.imageCredit || "see credits"}` })),
        el("div", { class: "not-card__body" },
          el("h3", { text: n.name }),
          el("p", { class: "not-card__type", text: `${n.type} · ${n.lived}` }),
          el("p", { text: n.description }),
          n.wikipedia ? el("a", { href: n.wikipedia, target: "_blank", rel: "noopener", text: "Read more on Wikipedia →" }) : null))));
  }

  /* ---------------- Glossary ---------------- */
  function renderGlossary() {
    const sorted = [...data.glossary].sort((a, b) => a.term.localeCompare(b.term));
    $("[data-glossary]").replaceChildren(...sorted.map((g) =>
      el("div", {}, el("dt", { text: g.term }), el("dd", { text: g.definition }))));
  }

  /* ---------------- Rotating fun facts ---------------- */
  function startFacts() {
    const facts = data.funFacts || [];
    const text = $("[data-fact]");
    const pauseBtn = $("[data-fact-pause]");
    if (!facts.length) return;
    let i = 0;
    let timer = null;
    // Respect reduced motion: start paused, the user can still click through
    let paused = reduceMotion;

    function show(n) {
      i = (n + facts.length) % facts.length;
      text.textContent = facts[i];
      if (!reduceMotion) {
        text.classList.remove("is-changing");
        void text.offsetWidth; // restart the animation
        text.classList.add("is-changing");
      }
    }
    function schedule() {
      clearInterval(timer);
      if (!paused) timer = setInterval(() => show(i + 1), 6500);
    }
    function setPaused(p) {
      paused = p;
      pauseBtn.setAttribute("aria-pressed", String(p));
      pauseBtn.setAttribute("aria-label", p ? "Play fun facts" : "Pause fun facts");
      pauseBtn.textContent = p ? "▶" : "❚❚";
      schedule();
    }

    $("[data-fact-prev]").addEventListener("click", () => { show(i - 1); schedule(); });
    $("[data-fact-next]").addEventListener("click", () => { show(i + 1); schedule(); });
    pauseBtn.addEventListener("click", () => setPaused(!paused));
    // Don't change the text while someone is reading it with the mouse or keyboard
    const banner = text.closest(".facts");
    banner.addEventListener("mouseenter", () => clearInterval(timer));
    banner.addEventListener("mouseleave", schedule);
    banner.addEventListener("focusin", () => clearInterval(timer));
    banner.addEventListener("focusout", schedule);

    show(Math.floor(Math.random() * facts.length));
    setPaused(paused);
  }
})();
