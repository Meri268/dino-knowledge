/* ==========================================================
   Firestore user records (Step 6)
   On every log in / sign up we save users/{uid} with:
     uid, email, createdAt (first time only), lastLogin
   Passwords are never stored here: Firebase Authentication
   keeps them, hashed, on Google's side.
   ========================================================== */

import { app } from "./firebase.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const db = app ? getFirestore(app) : null;

/** Creates the user's record the first time, then only updates lastLogin. */
export async function saveUserRecord(user) {
  if (!db || !user) return;
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      email: user.email,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
    });
  } else {
    // merge: keeps createdAt exactly as it was
    await setDoc(ref, { email: user.email, lastLogin: serverTimestamp() }, { merge: true });
  }
}
