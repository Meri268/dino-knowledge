/* ==========================================================
   Log in / Sign up (index.html, section #join)
   Firebase Authentication with email + password.
   After a successful log in or sign up → main.html
   (or back to the members-only page that sent them here).
   ========================================================== */

import { auth, isFirebaseConfigured, logOut, friendlyAuthError } from "./firebase.js";
import { saveUserRecord } from "./users.js";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const form = $("[data-auth-form]");
const alertBox = $("[data-auth-alert]");
const submitBtn = $("[data-auth-submit]");
const guestView = $("[data-auth-guest]");
const memberView = $("[data-auth-member]");
const topbarAuth = $("[data-topbar-auth]");
const emailInput = form.elements.email;
const passwordInput = form.elements.password;
const confirmInput = form.elements.confirm;

/* ---------- Where to go after logging in ---------- */
const ALLOWED_NEXT = ["main.html", "contact.html"];
const params = new URLSearchParams(window.location.search);
const requested = params.get("next");
const nextPage = ALLOWED_NEXT.includes(requested) ? requested : "main.html";

let mode = "login"; // or "signup"
let busy = false;

/* ---------- Messages ---------- */
function showAlert(text, kind = "error") {
  alertBox.textContent = text;
  alertBox.dataset.kind = kind;
  alertBox.hidden = !text;
}

function setFieldError(input, text) {
  $(`#${input.id}-error`).textContent = text;
  if (text) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function clearErrors() {
  [emailInput, passwordInput, confirmInput].forEach((i) => setFieldError(i, ""));
  showAlert("");
}

if (!isFirebaseConfigured) {
  showAlert("Firebase isn't set up yet. Add your project's settings to js/firebase-config.js to turn on log in.", "info");
} else if (requested && ALLOWED_NEXT.includes(requested)) {
  showAlert("Please log in to open that page.", "info");
}

/* ---------- Log in ⇄ Sign up switch ---------- */
function setMode(next) {
  mode = next;
  const signup = mode === "signup";
  $$("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
  $$("[data-signup-only]").forEach((el) => (el.hidden = !signup));
  submitBtn.textContent = signup ? "Create account" : "Log in";
  passwordInput.autocomplete = signup ? "new-password" : "current-password";
  confirmInput.required = signup;
  $("[data-forgot]").hidden = signup;
  clearErrors();
  if (!isFirebaseConfigured) showAlert("Firebase isn't set up yet. Add your project's settings to js/firebase-config.js to turn on log in.", "info");
}
$$("[data-mode]").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));

/* ---------- Show / hide password ---------- */
$("[data-toggle-password]").addEventListener("click", (e) => {
  const showing = passwordInput.type === "text";
  passwordInput.type = showing ? "password" : "text";
  e.currentTarget.textContent = showing ? "Show" : "Hide";
  e.currentTarget.setAttribute("aria-pressed", String(!showing));
});

/* ---------- Validation (before asking Firebase) ---------- */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate() {
  clearErrors();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  let firstBad = null;

  if (!email) { setFieldError(emailInput, "Please enter your email."); firstBad ??= emailInput; }
  else if (!EMAIL_PATTERN.test(email)) { setFieldError(emailInput, "That email doesn't look right. Try something like name@example.com."); firstBad ??= emailInput; }

  if (!password) { setFieldError(passwordInput, "Please enter your password."); firstBad ??= passwordInput; }
  else if (mode === "signup" && password.length < 6) { setFieldError(passwordInput, "Please use at least 6 characters."); firstBad ??= passwordInput; }

  if (mode === "signup" && confirmInput.value !== password) {
    setFieldError(confirmInput, confirmInput.value ? "The passwords don't match." : "Please type your password again.");
    firstBad ??= confirmInput;
  }

  if (firstBad) firstBad.focus();
  return !firstBad;
}

/* ---------- Submit ---------- */
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (busy || !validate()) return;
  if (!isFirebaseConfigured) {
    showAlert("Firebase isn't set up yet. Add your project's settings to js/firebase-config.js to turn on log in.", "info");
    return;
  }

  busy = true;
  submitBtn.disabled = true;
  const label = submitBtn.textContent;
  submitBtn.textContent = mode === "signup" ? "Creating account…" : "Logging in…";

  try {
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const cred = mode === "signup"
      ? await createUserWithEmailAndPassword(auth, email, password)
      : await signInWithEmailAndPassword(auth, email, password);

    // Step 6: save users/{uid} in Firestore. If that fails (e.g. the
    // database or rules aren't set up yet) the visitor still gets in.
    submitBtn.textContent = "Opening the museum…";
    try {
      await saveUserRecord(cred.user);
    } catch (dbErr) {
      console.warn("Could not save the user record in Firestore:", dbErr.code || dbErr);
    }
    window.location.href = nextPage;
  } catch (err) {
    console.warn("Firebase auth error:", err.code);
    showAlert(friendlyAuthError(err));
    submitBtn.disabled = false;
    submitBtn.textContent = label;
    busy = false;
  }
});

/* ---------- Forgot password ---------- */
$("[data-forgot]").addEventListener("click", async () => {
  if (!isFirebaseConfigured) return;
  clearErrors();
  const email = emailInput.value.trim();
  if (!EMAIL_PATTERN.test(email)) {
    setFieldError(emailInput, "Type your email above first, then press “Forgot your password?” again.");
    emailInput.focus();
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    showAlert(`If there's an account for ${email}, a reset link is on its way. Check your inbox.`, "success");
  } catch (err) {
    showAlert(friendlyAuthError(err));
  }
});

/* ---------- Logged in or out? Swap the card + top bar button ---------- */
$$("[data-logout]").forEach((b) => b.addEventListener("click", () => logOut()));

if (auth) {
  onAuthStateChanged(auth, (user) => {
    const loggedIn = Boolean(user) && !busy;
    guestView.hidden = loggedIn;
    memberView.hidden = !loggedIn;
    if (user) $$("[data-user-email]").forEach((el) => (el.textContent = user.email));
    if (topbarAuth) {
      topbarAuth.textContent = user ? "Enter museum" : "Log in";
      topbarAuth.href = user ? "main.html" : "#join";
    }
  });
}
