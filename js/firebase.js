/* ==========================================================
   Firebase setup shared by every page.
   Loads the Firebase SDK straight from Google's CDN (no npm).
   ========================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

export { isFirebaseConfigured };

export const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;

/** Resolves once Firebase knows whether someone is logged in (user or null). */
export function currentUser() {
  if (!auth) return Promise.resolve(null);
  return new Promise((resolve) => {
    const stop = onAuthStateChanged(auth, (user) => {
      stop();
      resolve(user);
    });
  });
}

/** Signs out, then sends the visitor back to the login page. */
export async function logOut() {
  if (auth) await signOut(auth);
  window.location.href = "index.html#join";
}

/** Turns Firebase error codes into friendly sentences. */
export function friendlyAuthError(err) {
  const code = (err && err.code) || "";
  const messages = {
    "auth/invalid-email": "That email doesn't look right. Try something like name@example.com.",
    "auth/missing-password": "Please enter your password.",
    "auth/invalid-credential": "That email and password don't match. Check them and try again.",
    "auth/wrong-password": "That email and password don't match. Check them and try again.",
    "auth/user-not-found": "That email and password don't match. Check them and try again.",
    "auth/email-already-in-use": "There's already an account with that email. Try logging in instead.",
    "auth/weak-password": "Please choose a stronger password (at least 6 characters).",
    "auth/too-many-requests": "Too many tries. Please wait a minute and try again.",
    "auth/network-request-failed": "No connection to Firebase. Check your internet and try again.",
    "auth/operation-not-allowed": "Email/Password sign-in isn't switched on in the Firebase console yet.",
    "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "The Firebase API key in js/firebase-config.js isn't valid.",
    "auth/unauthorized-domain": "This web address isn't in Firebase's Authorized domains list.",
  };
  return messages[code] || "Something went wrong. Please try again.";
}
