/* ==========================================================
   Firebase project settings
   From: Firebase console → Project settings → General
   → Your apps → (Web app) → SDK setup and configuration → "Config".

   Only the config object goes here. Firebase itself is loaded
   from Google's CDN in js/firebase.js (no npm "firebase/app"
   imports, which don't work in a plain HTML site).

   Note: this web config identifies your project; it is not a
   password. What protects your data is (1) Email/Password being
   the only sign-in method you enable, (2) the Authorized domains
   list in Authentication → Settings, and (3) Firestore security
   rules (Step 6). Never put a service-account / admin key here.
   ========================================================== */

export const firebaseConfig = {
  apiKey: "AIzaSyB91BndArtw3Tq2P08lEVdiHVawx9BgjNc",
  authDomain: "education-dinosaur.firebaseapp.com",
  projectId: "education-dinosaur",
  storageBucket: "education-dinosaur.firebasestorage.app",
  messagingSenderId: "396047248434",
  appId: "1:396047248434:web:340f9bf0e64599db16602b",
  measurementId: "G-8CLP8GN5WH",
};

// true once the placeholders have been replaced with real values
export const isFirebaseConfigured = !Object.values(firebaseConfig).some((v) => String(v).includes("PASTE_"));
