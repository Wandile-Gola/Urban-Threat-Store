import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { setDoc, doc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {
  const nameInput = document.getElementById("signupName");
  const emailInput = document.getElementById("signupEmail");
  const passwordInput = document.getElementById("signupPassword");

  window.signup = async function () {
    if (!nameInput.value || !emailInput.value || !passwordInput.value) {
      alert("Please fill all fields");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        emailInput.value,
        passwordInput.value
      );

      const user = userCredential.user;

      // Save the user's name in Firestore
      await setDoc(doc(db, "users", user.uid), {
        name: nameInput.value,
        email: emailInput.value
      });

      // Save name to localStorage
      localStorage.setItem("userName", nameInput.value);

      alert("Account created!");
      window.location.href = "index.html";

    } catch (error) {
      alert(error.message);
    }
  };

  onAuthStateChanged(auth, (user) => {
    if (user) {
      window.location.href = "index.html";
    }
  });
});