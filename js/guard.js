/* ==========================================================
   Page guard for members-only pages (main.html, contact.html)
   - The page stays hidden (html.auth-pending) until Firebase
     answers, so logged-out visitors never see a flash of it.
   - Logged out → sent to the login form, then brought back here.
   - Fills [data-user-email] and wires every [data-logout] button.
   ========================================================== */

import { auth, currentUser, logOut, isFirebaseConfigured } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const page = window.location.pathname.split("/").pop() || "main.html";
const loginUrl = `index.html?next=${encodeURIComponent(page)}#join`;

const user = isFirebaseConfigured ? await currentUser() : null;

if (!user) {
  window.location.replace(loginUrl);
} else {
  document.querySelectorAll("[data-user-email]").forEach((el) => (el.textContent = user.email));
  document.querySelectorAll("[data-user-email-input]").forEach((input) => {
    if (!input.value) input.value = user.email;
  });
  document.querySelectorAll("[data-logout]").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      logOut();
    })
  );
  document.documentElement.classList.remove("auth-pending");

  // If they log out in another tab, follow them out of this one too.
  onAuthStateChanged(auth, (u) => {
    if (!u) window.location.replace(loginUrl);
  });
}
