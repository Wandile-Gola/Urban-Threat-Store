import { auth, db } from "./firebase.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const loginError = document.getElementById("loginError");

  // Redirect already logged-in users
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      // Fetch user name from Firestore
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        localStorage.setItem("userName", data.name);
      }
      window.location.href = "index.html";
    }
  });

  window.login = async function () {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      if (loginError) loginError.innerText = "Please fill in all fields.";
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Fetch user name from Firestore
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        localStorage.setItem("userName", `${data.firstName} ${data.lastName}`);
      }

      localStorage.setItem("loginSuccess", "true")
      window.location.href = "index.html";
    } catch (err) {
      console.error(err);
      if (loginError) {
        loginError.innerText = err.message;
      } else {
        alert(err.message);
      }
    }
  };
});