/* ==========================================================
   Contact & About page
   - Contact form: validation, inline errors, success message
   - "Did you know?" facts and the sources list come from
     Media/dinosaurs.json (never hard-coded)
   ========================================================== */

(() => {
  const $ = (s, el = document) => el.querySelector(s);

  /* ---------- Top bar gets a backing once you scroll ---------- */
  const topbar = $(".topbar");
  const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ==========================================================
     Contact form
     ========================================================== */
  const form = $("[data-contact-form]");
  const formWrap = $("[data-form-wrap]");
  const success = $("[data-success]");
  const submitBtn = $(".form-submit", form);
  const submitLabel = $("[data-submit-label]", form);
  const counter = $("[data-count]");
  const MAX_MESSAGE = 1000;

  const NAME_PATTERN = /^[\p{L}][\p{L}\p{M} .'-]*$/u;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Each rule returns an error message, or "" when the value is fine.
  const rules = {
    name(value) {
      if (!value) return "Please tell us your name.";
      if (value.length < 2) return "Your name needs at least 2 letters.";
      if (value.length > 60) return "That name is a bit long. Please keep it under 60 characters.";
      if (!NAME_PATTERN.test(value)) return "Please use letters only (spaces, hyphens and apostrophes are fine).";
      return "";
    },
    email(value) {
      if (!value) return "Please enter your email so we can reply.";
      if (!EMAIL_PATTERN.test(value)) return "That email doesn't look right. Try something like name@example.com.";
      return "";
    },
    message(value) {
      if (!value) return "Please write a message.";
      if (value.length < 10) return `A little more, please: at least 10 characters (you have ${value.length}).`;
      if (value.length > MAX_MESSAGE) return `Please keep it under ${MAX_MESSAGE} characters.`;
      return "";
    },
  };

  const fields = Object.keys(rules).map((name) => form.elements[name]);
  const touched = new Set();

  function validateField(input) {
    const value = input.value.trim();
    const message = rules[input.name](value);
    const errorEl = document.getElementById(`${input.name}-error`);
    errorEl.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  }

  function clearField(input) {
    input.removeAttribute("aria-invalid");
    document.getElementById(`${input.name}-error`).textContent = "";
  }

  fields.forEach((input) => {
    // Check a field when the user leaves it…
    input.addEventListener("blur", () => {
      if (input.value.trim() || touched.has(input.name)) {
        touched.add(input.name);
        validateField(input);
      }
    });
    // …and re-check while they fix it, once it has been checked once.
    input.addEventListener("input", () => {
      if (touched.has(input.name)) validateField(input);
    });
  });

  // Live character counter for the message
  const message = form.elements.message;
  const updateCount = () => {
    const n = message.value.length;
    counter.textContent = n;
    counter.parentElement.classList.toggle("is-near", n > MAX_MESSAGE * 0.9);
  };
  message.addEventListener("input", updateCount);

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    fields.forEach((f) => touched.add(f.name));
    const results = fields.map(validateField);
    const firstInvalid = fields[results.indexOf(false)];

    if (firstInvalid) {
      firstInvalid.focus();
      form.classList.remove("is-shaking");
      void form.offsetWidth; // restart the shake animation
      form.classList.add("is-shaking");
      return;
    }

    // Spam trap filled in → pretend it worked, but do nothing.
    const isBot = form.elements.website.value.trim() !== "";

    const data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      message: message.value.trim(),
    };

    submitBtn.disabled = true;
    submitLabel.textContent = "Sending…";

    // The form isn't connected to a server yet. A later step (n8n) can
    // send `data` to a webhook here, for example:
    //   await fetch(N8N_WEBHOOK_URL, { method: "POST", body: JSON.stringify(data) })
    setTimeout(() => {
      if (!isBot) showSuccess(data);
      else showSuccess({ name: "friend", email: "" });
    }, 700);
  });

  function showSuccess({ name, email }) {
    $("[data-success-name]").textContent = name.split(" ")[0] || "friend";
    $("[data-success-email]").textContent = email || "you";
    formWrap.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    success.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }

  $("[data-reset]").addEventListener("click", () => {
    form.reset();
    touched.clear();
    fields.forEach(clearField);
    updateCount();
    submitBtn.disabled = false;
    submitLabel.textContent = "Send message";
    success.hidden = true;
    formWrap.hidden = false;
    form.elements.name.focus();
  });

  form.addEventListener("animationend", () => form.classList.remove("is-shaking"));

  /* ==========================================================
     Content from Media/dinosaurs.json
     ========================================================== */
  const factEl = $("[data-fact]");
  const nextFactBtn = $("[data-next-fact]");
  const sourcesEl = $("[data-sources]");

  fetch("Media/dinosaurs.json")
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((data) => {
      // Fun facts
      const facts = data.funFacts || [];
      if (facts.length) {
        let i = Math.floor(Math.random() * facts.length);
        factEl.textContent = facts[i];
        nextFactBtn.addEventListener("click", () => {
          i = (i + 1) % facts.length;
          factEl.textContent = facts[i];
        });
      } else {
        nextFactBtn.hidden = true;
      }

      // Sources: turn "Label: https://…" into a link
      sourcesEl.innerHTML = "";
      (data.sources || []).forEach((src) => {
        const li = document.createElement("li");
        const match = src.match(/^(.*?):\s*(https?:\/\/\S+)$/);
        if (match) {
          const a = document.createElement("a");
          a.href = match[2];
          a.textContent = match[1];
          a.target = "_blank";
          a.rel = "noopener";
          li.appendChild(a);
        } else {
          li.textContent = src;
        }
        sourcesEl.appendChild(li);
      });

      if (data.site && data.site.note) $("[data-site-note]").textContent = data.site.note;
    })
    .catch((err) => {
      console.error("Could not load Media/dinosaurs.json", err);
      nextFactBtn.hidden = true;
      sourcesEl.innerHTML = "<li>Sources are listed on each dinosaur's page.</li>";
    });
})();
