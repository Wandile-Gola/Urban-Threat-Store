// auth.js
import { auth } from "./firebase.js";
import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { 
  createUserWithEmailAndPassword 
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

import { 
  doc, setDoc 
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";


// ================= CHECK AUTH =================
export function checkAuth(callback) {
  onAuthStateChanged(auth, (user) => {
    callback(user);
  });
}

export async function signup(email, password, firstName, lastName) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  await setDoc(doc(db, "users", user.uid), {
    firstName,
    lastName,
    email
  });

  return user;
}

// ================= LOGOUT =================
export async function logout() {
  try {
    await signOut(auth);
    console.log("User logged out");
  } catch (err) {
    console.error("Logout failed", err);
    throw err;
  }
}