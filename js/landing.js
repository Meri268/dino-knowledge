/* ==========================================================
   Dino Knowledge — landing scroll story
   Uses GSAP + ScrollTrigger (loaded from cdnjs in index.html).
   Content for the gallery comes from Media/dinosaurs.json.
   ========================================================== */

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const motion = !reduceMotion && hasGSAP;
  if (!motion) document.documentElement.classList.add("no-motion");

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Crayon headlines are split by js/crayon.js (loaded before this file)

  /* ---------- Spiky storybook sun ---------- */
  const rays = $(".sun-rays");
  if (rays) {
    const pts = [];
    const n = 22;
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? 72 : 104 - (i % 4 === 0 ? 0 : 10);
      const a = (Math.PI * i) / n;
      pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
    }
    rays.setAttribute("points", pts.join(" "));
  }

  /* ---------- Stars + embers ---------- */
  const stars = $(".stars");
  for (let i = 0; i < 70; i++) {
    const s = document.createElement("i");
    if (i % 9 === 0) s.className = "big";
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.animationDelay = `${(Math.random() * -3).toFixed(2)}s`;
    stars.appendChild(s);
  }
  const embers = $(".embers");
  for (let i = 0; i < 26; i++) {
    const e = document.createElement("i");
    e.style.left = `${Math.random() * 100}%`;
    e.style.animationDuration = `${(5 + Math.random() * 6).toFixed(1)}s`;
    e.style.animationDelay = `${(Math.random() * -10).toFixed(1)}s`;
    e.style.scale = (0.5 + Math.random()).toFixed(2);
    embers.appendChild(e);
  }

  /* ---------- Load content, then build marquee + gallery ---------- */
  fetch("Media/dinosaurs.json")
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((data) => {
      const all = [...data.dinosaurs, ...(data.notDinosaurs || []).map((d) => ({ ...d, notDino: true }))];
      buildMarquee(data.dinosaurs);
      buildGallery(all);
      if (motion) ScrollTrigger.refresh();
    })
    .catch((err) => {
      console.error("Could not load Media/dinosaurs.json", err);
      $("[data-world]").innerHTML =
        '<li class="hand" style="position:static;text-align:center;font-size:1.4rem">Oops — the dinosaurs are hiding. Open this site through a local server so it can load Media/dinosaurs.json.</li>';
    });

  function buildMarquee(dinos) {
    const names = dinos.map((d) => d.nickname || d.name.split(" ")[0]);
    $$("[data-marquee]").forEach((track, t) => {
      const list = t ? [...names].reverse() : names;
      // two copies so the -50% loop is seamless
      track.innerHTML = [...list, ...list].map((n) => `<span>${escapeHTML(n)}</span>`).join("");
    });
  }

  /* ==========================================================
     Gallery: floating 3D cards you fly through
     ========================================================== */
  const SPACING = 650; // depth between cards (px)
  let cards = [];
  let layout = [];

  function periodClass(d) {
    if (d.notDino) return "card--other";
    const p = (d.period || "").toLowerCase();
    if (p.includes("triassic")) return "card--triassic";
    if (p.includes("jurassic")) return "card--jurassic";
    if (p.includes("cretaceous")) return "card--cretaceous";
    return "card--other";
  }

  function buildGallery(list) {
    const world = $("[data-world]");
    world.innerHTML = "";
    $("[data-total]").textContent = String(list.length).padStart(2, "0");

    list.forEach((d, i) => {
      const li = document.createElement("li");
      const short = (d.period || "").replace(/^(Early|Middle|Late)\s+/i, "");
      li.innerHTML = `
        <button class="card ${periodClass(d)}" type="button" data-index="${i}"
          aria-label="${escapeHTML(d.name)} — ${escapeHTML(d.period || "")}. Open details">
          <span class="card__figure">
            <span class="card__frame">
              <img class="card__img" src="Media/${escapeHTML(d.image)}" alt="${escapeHTML(d.name)}" fetchpriority="${i < 4 ? "high" : "low"}" decoding="async">
            </span>
            <span class="credit">Image: ${escapeHTML(d.imageCredit || "see credits")}</span>
          </span>
          <span class="card__name">${escapeHTML(d.nickname || d.name)}</span>
          <span class="card__tags">
            <span class="tag">${escapeHTML(d.notDino ? "Not a dino!" : short)}</span>
            ${d.diet ? `<span class="tag">${escapeHTML(d.diet)}</span>` : ""}
          </span>
        </button>`;
      world.appendChild(li);
      const btn = li.firstElementChild;
      btn.addEventListener("click", () => openDialog(d));
      btn.addEventListener("focus", () => focusCard(i));
    });

    cards = $$(".card", world);
    computeLayout();

    if (motion) {
      setupGalleryScroll();
    }
  }

  function computeLayout() {
    const mobile = window.innerWidth < 720;
    const rx = (mobile ? 0.25 : 0.29) * window.innerWidth;
    const ry = (mobile ? 0.27 : 0.25) * window.innerHeight;
    const GOLDEN = 2.39996; // golden angle: cards spiral round a clear centre (a tunnel)
    layout = cards.map((_, i) => {
      const a = i * GOLDEN + 0.6;
      const wobble = 0.85 + (Math.sin(i * 12.9898) * 0.5 + 0.5) * 0.3;
      const x = Math.cos(a) * rx * wobble;
      return {
        x,
        y: Math.sin(a) * ry * wobble,
        z: -i * SPACING,
        rot: (x > 0 ? 1 : -1) * (3 + (i % 3) * 2.5),
      };
    });
  }

  let galleryTrigger = null;
  let camZ = 0;
  let mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function setupGalleryScroll() {
    const totalDepth = (cards.length - 1) * SPACING + 400;
    galleryTrigger = ScrollTrigger.create({
      trigger: ".gallery",
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        camZ = self.progress * totalDepth;
      },
    });

    window.addEventListener("pointermove", (e) => {
      mouse.tx = e.clientX / window.innerWidth - 0.5;
      mouse.ty = e.clientY / window.innerHeight - 0.5;
    });

    window.addEventListener("resize", () => computeLayout());

    gsap.ticker.add(renderGallery);
  }

  let lastCount = -1;
  function renderGallery() {
    if (!cards.length) return;
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    const t = performance.now() / 1000;

    let nearest = 0;
    let nearestDist = Infinity;

    cards.forEach((card, i) => {
      const L = layout[i];
      const relZ = L.z + camZ; // 0 = right at the "camera plane"
      let o;
      if (relZ < -3000) o = 0;
      else if (relZ < -2000) o = (relZ + 3000) / 1000;
      else if (relZ < 100) o = 1;
      else if (relZ < 420) o = 1 - (relZ - 100) / 320;
      else o = 0;

      const dist = Math.abs(relZ);
      if (dist < nearestDist) { nearestDist = dist; nearest = i; }

      if (o <= 0) {
        if (card.style.visibility !== "hidden") card.style.visibility = "hidden";
        return;
      }
      card.style.visibility = "visible";
      // floating bob + parallax (nearer cards move more)
      const depth = 1 + Math.max(-0.8, relZ / 1200);
      const bob = Math.sin(t * 1.2 + i) * 10;
      const px = L.x - mouse.x * 60 * depth;
      const py = L.y + bob - mouse.y * 40 * depth;
      card.style.transform =
        `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, ${relZ.toFixed(1)}px) ` +
        `rotateZ(${(L.rot + Math.sin(t * 0.8 + i) * 1.5).toFixed(2)}deg) ` +
        `rotateY(${(mouse.x * 14).toFixed(2)}deg) rotateX(${(-mouse.y * 10).toFixed(2)}deg)`;
      card.style.opacity = o.toFixed(3);
      card.style.pointerEvents = o > 0.6 ? "auto" : "none";
    });

    if (nearest !== lastCount) {
      lastCount = nearest;
      $("[data-count]").textContent = String(nearest + 1).padStart(2, "0");
    }
  }

  // Keyboard users: tabbing to a card flies the camera to it
  function focusCard(i) {
    if (!galleryTrigger) return;
    const totalDepth = (cards.length - 1) * SPACING + 400;
    const progress = Math.min(1, (i * SPACING) / totalDepth);
    const y = galleryTrigger.start + progress * (galleryTrigger.end - galleryTrigger.start);
    window.scrollTo({ top: y, behavior: "auto" });
  }

  /* ---------- Detail dialog ---------- */
  const dialog = $("[data-dialog]");
  function openDialog(d) {
    const set = (k, v) => { const el = $(`[data-d="${k}"]`, dialog); if (el) el.textContent = v || "—"; };
    const img = $('[data-d="image"]', dialog);
    img.src = `Media/${d.image}`;
    img.alt = d.name;
    set("imageCredit", `Image: ${d.imageCredit || "see credits"}`);
    set("name", d.name);
    set("period", [d.period, d.group].filter(Boolean).join(" · "));
    set("meaning", d.meaning ? `“${d.meaning}”` : "");
    set("description", d.description);
    set("funFact", d.funFact);
    set("diet", d.diet);
    set("length", d.length_m ? `${d.length_m} m` : "");
    set("weight", d.weight);
    set("lived", d.lived);
    dialog.showModal();
  }
  $("[data-close]", dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  // Log in / sign up lives in js/auth.js

  if (!motion) return;

  /* ==========================================================
     Scroll scenes
     ========================================================== */
  gsap.registerPlugin(ScrollTrigger);

  // (hosts' idle roar + entrance are CSS animations on their <img>)
  gsap.from(".valance", { yPercent: -100, duration: 0.9, ease: "power3.out" });

  /* ---- 1. Stage: curtains part, the world is revealed ---- */
  gsap.set(".stage__title .crayon .ch", { yPercent: 120, opacity: 0 });
  gsap.set(".stage__kicker", { opacity: 0, y: 20 });
  gsap.set(".actor", { yPercent: 110 });
  gsap.set(".stage__sun", { yPercent: 70 });

  const stageTl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".stage", start: "top top", end: "bottom bottom", scrub: 0.8 },
  });
  stageTl
    .to(".stage__hint", { opacity: 0, duration: 0.1 }, 0)
    .to(".curtain--left", { xPercent: -78, scaleX: 0.3, duration: 0.55, ease: "power2.inOut" }, 0)
    .to(".curtain--right", { xPercent: 78, scaleX: 0.3, duration: 0.55, ease: "power2.inOut" }, 0)
    .fromTo(".host--left", { xPercent: 0, rotate: 0 }, { xPercent: -170, rotate: -25, duration: 0.45 }, 0.05)
    .fromTo(".host--right", { xPercent: 0, rotate: 0 }, { xPercent: 170, rotate: 25, duration: 0.45 }, 0.05)
    .to(".stage__sun", { yPercent: 0, duration: 0.5, ease: "power2.out" }, 0.15)
    .to(".actor", { yPercent: 0, duration: 0.3, stagger: 0.05, ease: "back.out(1.7)" }, 0.25)
    .to(".stage__kicker", { opacity: 1, y: 0, duration: 0.15 }, 0.4)
    .to(".stage__title .crayon .ch", { yPercent: 0, opacity: 1, duration: 0.25, stagger: 0.008, ease: "back.out(2)" }, 0.45)
    .to({}, { duration: 0.25 }); // hold the finished scene for a moment

  /* ---- 2. Origin: Earth pops into the centre, text fades in from both sides ---- */
  gsap.set(".origin__earth", { scale: 0.1, rotate: -90, opacity: 0 });
  gsap.set(".origin__text--left", { x: -120, opacity: 0 });
  gsap.set(".origin__text--right", { x: 120, opacity: 0 });
  gsap.set(".earth__rider", { scaleY: 0, opacity: 0 });

  gsap.timeline({
    scrollTrigger: { trigger: ".origin", start: "top top", end: "bottom bottom", scrub: 0.6 },
  })
    .to(".origin__earth", { scale: 1, rotate: 0, opacity: 1, duration: 0.35, ease: "back.out(1.8)" }, 0)
    .to(".origin__text--left", { x: 0, opacity: 1, duration: 0.25, ease: "power2.out" }, 0.25)
    .to(".origin__text--right", { x: 0, opacity: 1, duration: 0.25, ease: "power2.out" }, 0.35)
    .to(".earth__rider", { scaleY: 1, opacity: 1, duration: 0.15, ease: "back.out(3)" }, 0.55)
    .to({}, { duration: 0.3 })
    .to(".origin__pin > *:not(.stars)", { opacity: 0, y: -40, duration: 0.15, stagger: 0.03 }, 0.92);

  /* ---- 3. Impact: the asteroid streaks down, flashes, then rests at 60% ---- */
  const asteroid = $(".asteroid");
  gsap.set(asteroid, { x: () => window.innerWidth * 0.55, y: () => -window.innerHeight * 0.6, scale: 0.4, rotate: 8 });
  gsap.set(".impact__copy > *", { opacity: 0, y: 40 });

  const impactTl = gsap.timeline({
    scrollTrigger: {
      trigger: ".impact", start: "top top", end: "bottom bottom", scrub: 0.5,
      onUpdate: (self) => asteroid.classList.toggle("is-flying", self.progress > 0.02 && self.progress < 0.42),
    },
  });
  impactTl
    .to(asteroid, { x: 0, y: 0, scale: 1.15, rotate: 0, duration: 0.4, ease: "power1.in" }, 0)
    .to(".grazer", { rotate: (i) => (i % 2 ? 6 : -6), y: -6, duration: 0.3, ease: "none" }, 0.1) // they look up…
    .to(".grazer", { opacity: 0, scale: 0.4, duration: 0.04 }, 0.4)
    .to(".impact__land", { filter: "brightness(.25) saturate(.4)", duration: 0.06 }, 0.41)
    // FLASH
    .to(".impact__flash", { opacity: 1, duration: 0.03, ease: "none" }, 0.4)
    .to(".impact__flash", { opacity: 0, duration: 0.14, ease: "power2.out" }, 0.43)
    // shake
    .to(".impact__pin", { x: 18, duration: 0.012, repeat: 7, yoyo: true, ease: "none" }, 0.4)
    .set(".impact__pin", { x: 0 }, 0.5)
    // aftermath: dark sky, embers, asteroid comes to rest
    .to(".embers", { opacity: 1, duration: 0.1 }, 0.42)
    .to(asteroid, { opacity: 0.6, scale: 1, duration: 0.12, ease: "power2.out" }, 0.43)
    .to(".impact__copy > *", { opacity: 1, y: 0, duration: 0.15, stagger: 0.05, ease: "power2.out" }, 0.5)
    .to({}, { duration: 0.3 });

  /* ---- 4. Gallery title gently recedes as you fly in ---- */
  gsap.to(".gallery__head", {
    scale: 0.7, opacity: 0.25, ease: "none",
    scrollTrigger: { trigger: ".gallery", start: "top top", end: "15% top", scrub: true },
  });

  /* ---- 5. Join card pops ---- */
  gsap.from(".join__card", {
    y: 80, rotate: -4, opacity: 0, duration: 0.9, ease: "back.out(1.6)",
    scrollTrigger: { trigger: ".join", start: "top 70%" },
  });

  function escapeHTML(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
})();
