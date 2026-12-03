/* ==========================================================
   Image credits page: built from Media/image-credits.json
   ========================================================== */
(() => {
  const list = document.querySelector("[data-credits]");
  const count = document.querySelector("[data-credits-count]");

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null) continue;
      if (k === "text") node.textContent = v;
      else node.setAttribute(k, v);
    }
    children.flat().forEach((c) => c != null && node.append(c));
    return node;
  }

  fetch("Media/image-credits.json")
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((credits) => {
      list.replaceChildren(...credits.map((c) =>
        el("li", { class: "cr-item" },
          el("img", { src: `Media/${c.image}`, alt: "", width: 96, height: 96, loading: "lazy" }),
          el("div", {},
            el("h3", { text: c.name }),
            el("p", {}, "By ", el("strong", { text: c.author })),
            el("p", { class: "cr-links" },
              c.licenseUrl
                ? el("a", { href: c.licenseUrl, target: "_blank", rel: "noopener license", text: c.license })
                : el("span", { text: c.license }),
              " · ",
              el("a", { href: c.source, target: "_blank", rel: "noopener", text: "Original file" }))))));
      count.textContent = `${credits.length} photos, all from Wikimedia Commons.`;
    })
    .catch((err) => {
      console.error("Could not load Media/image-credits.json", err);
      count.textContent = "Sorry, the credits could not be loaded. Please refresh the page.";
    });

  // Same solid header backing as the other pages
  const topbar = document.querySelector(".topbar");
  const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
