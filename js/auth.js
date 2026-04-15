// auth.js
import { auth } from "./firebase.js";
import { db } from "./firebase.js";
import {
  onAuthStateChanged,
  signOut,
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

export function setNavbarUser(user) {
  const navUser = document.getElementById("navUser");

  if (!navUser) return;

  if (user) {
    const storedName = localStorage.getItem("userName");

    if (storedName) {
      navUser.innerText = storedName;
    } else {
      navUser.innerText = user.email;
    }
  } else {
    navUser.innerText = "";
  }
}

export async function signup(email, password, firstName, lastName) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    const fullName = `${firstName} ${lastName}`;

    await setDoc(doc(db, "users", user.uid), {
      name: fullName,
      email
    });

    return user;
  } catch (err) {
    console.error(err);
    throw err;
  }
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