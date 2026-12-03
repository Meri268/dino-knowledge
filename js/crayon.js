/* ==========================================================
   Crayon headlines (shared by every page)
   Any element with [data-crayon] gets each letter wrapped in
   its own span and coloured from the crayon box. Screen readers
   still hear the whole word through aria-label.
   ========================================================== */
(() => {
  const CRAYONS = ["#f0412e", "#ff8a1f", "#e8b500", "#2e9b48", "#1f4fd8", "#b06ad9", "#e8578a", "#18a6a0", "#6cc24a", "#3d7be8"];
  let crayonIndex = 0;

  document.querySelectorAll("[data-crayon]").forEach((el) => {
    const label = el.textContent.trim();
    el.textContent = "";
    // Screen readers get the plain words from a hidden copy (aria-label
    // isn't allowed on plain spans, so we don't rely on it).
    const sr = document.createElement("span");
    sr.className = "visually-hidden";
    sr.textContent = label;
    el.appendChild(sr);
    label.split(" ").forEach((word, wi, words) => {
      const w = document.createElement("span");
      w.className = "word";
      w.setAttribute("aria-hidden", "true");
      [...word].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "ch";
        c.textContent = ch;
        c.style.color = CRAYONS[crayonIndex++ % CRAYONS.length];
        c.style.rotate = `${(Math.random() * 8 - 4).toFixed(1)}deg`;
        w.appendChild(c);
      });
      el.appendChild(w);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });
})();
