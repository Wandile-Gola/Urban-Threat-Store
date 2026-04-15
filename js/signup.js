import { auth, db } from "./firebase.js";
import { signup as firebaseSignup } from "./auth.js";
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { setDoc, doc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {
  const nameInput = document.getElementById("signupName");
  const emailInput = document.getElementById("signupEmail");
  const passwordInput = document.getElementById("signupPassword");

  window.signup = async function () {
    const fullName = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    const names = fullName.split(" ");
    const firstName = names[0];
    const lastName = names.slice(1).join("") || "";

    try {
      await firebaseSignup(email, password, firstName, lastName);
      window.location.href = "index.html";
    } catch (err) {
      document.getElementById("signupError").innerText = err.message;
    }
  };

  onAuthStateChanged(auth, (user) => {
    if (user) {
      window.location.href = "index.html";
    }
  });
});