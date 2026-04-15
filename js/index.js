import { checkAuth, logout } from "./auth.js";
import { setNavbarUser } from "./auth.js";
import { auth, db } from "./firebase.js";
import { addDoc, collection } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const greetingEl = document.getElementById("greeting");
  const searchInput = document.getElementById("searchInput");
  const logoutBtn = document.getElementById("logoutBtn");
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll("#navMenu a");

  // ================= AUTH =================
  checkAuth((user) => {
    if (!user) {
      window.location.href = "login.html";
    } else {
      setNavbarUser(user);
      updateCartCount();
    }
  });

  // ================= CART COUNT =================
  function getCartKey() {
    const user = auth.currentUser;
    if (!user) return null;
    return `cart_${user.uid}`;
  }

  function updateCartCount(user) {
    const key = getCartKey(user);
    const cart = key ? JSON.parse(localStorage.getItem(key)) || [] : [];

    const count = cart.reduce((sum, item) => sum + item.qty, 0);

    const cartCountEl = document.getElementById("cartCount");
    if (cartCountEl) cartCountEl.innerText = count;
  }

  // ================= SEARCH FROM INDEX =================
  if (searchInput) {
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const value = searchInput.value.trim();
        if (value) {
          window.location.href = `shop.html?search=${encodeURIComponent(value)}`;
        }
      }
    });
  }

  if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
      navMenu.classList.toggle("active");
    });
  }

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("active");
    });
  });

  // ================= LOGOUT =================
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await logout();
        window.location.href = "login.html";
      } catch (err) {
        console.error(err);
      }
    });
  }

  // ================= NEWSLETTER =================
  const emailInput = document.getElementById("communityEmail");
  const subscribeBtn = document.getElementById("subscribeBtn");
  const subscribeMsg = document.getElementById("subscribeMsg");

  if (subscribeBtn && emailInput && subscribeMsg) {
    subscribeBtn.addEventListener("click", async () => {
      const email = emailInput.value.trim();
      if (!email) return alert("Enter email");

      try {
        await addDoc(collection(db, "subscribers"), {
          email,
          createdAt: new Date(),
        });

        subscribeMsg.innerText = "Subscribed!";
        subscribeMsg.style.display = "block";
        emailInput.value = "";

        setTimeout(() => {
          subscribeMsg.style.display = "none";
        }, 3000);
      } catch (err) {
        console.error(err);
      }
    });
  }
});