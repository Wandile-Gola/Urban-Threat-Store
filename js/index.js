import { checkAuth } from "./auth.js";
import { logout } from "./auth.js";
import { db } from "./firebase.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  // GREETING
  const greetingEl = document.getElementById("greeting");
  checkAuth(async (user) => {
    if (!user) {
      window.location.href = "login.html";
    } else {
      let userName = localStorage.getItem("userName");

      // 🔥 If missing or invalid → fetch from Firestore
      if (!userName || userName === "undefined") {
        try {
          const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js");
          const userDoc = await getDoc(doc(db, "users", user.uid));

          if (userDoc.exists()) {
            const data = userDoc.data();

            userName =
              data.name ||
              `${data.firstName || ""} ${data.lastName || ""}`.trim();

            localStorage.setItem("userName", userName);
          }
        } catch (err) {
          console.error("Error fetching user:", err);
        }
      }

      if (greetingEl) greetingEl.innerText = `Hi ${userName || "User"}!`;
    }
  });
  
  function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const count = cart.reduce((sum, item) => sum + item.qty, 0);

    const cartCountEl = document.getElementById("cartCount");
    if (cartCountEl) cartCountEl.innerText = count;
  }

updateCartCount();

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await logout();
    localStorage.removeItem("cart");
    window.location.href = "login.html";
  });
}

  // NEWSLETTER SUBSCRIBE
  const emailInput = document.getElementById("communityEmail");
  const subscribeBtn = document.getElementById("subscribeBtn");
  const subscribeMsg = document.getElementById("subscribeMsg");

  if (subscribeBtn && emailInput && subscribeMsg) {
    subscribeBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      if (!email) {
        alert("Please enter your email!");
        return;
      }

      try {
        await addDoc(collection(db, "subscribers"), {
          email,
          subscribedAt: new Date(),
        });

        subscribeMsg.innerText = "Thank you for subscribing!";
        subscribeMsg.style.display = "block";
        emailInput.value = "";

        setTimeout(() => {
          subscribeMsg.style.display = "none";
        }, 3000);
      } catch (err) {
        console.error(err);
        alert("Subscription failed. Try again later.");
      }
    });
  }
});

