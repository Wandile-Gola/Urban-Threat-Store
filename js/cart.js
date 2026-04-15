import { checkAuth, logout } from "./auth.js";
import { setNavbarUser } from "./auth.js";
import { auth } from "./firebase.js";

document.addEventListener("DOMContentLoaded", () => {
  const navUser = document.getElementById("navUser");
  const cartContainer = document.getElementById("cartItems");
  const totalEl = document.getElementById("total");
  const logoutBtn = document.getElementById("logoutBtn");
  const purchaseBtn = document.getElementById("purchaseBtn");
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll("#navMenu a");

  let cart = [];


  
  function getCartKey(user) {
    if (!user) return null;
    return `cart_${user.uid}`;
  }

  function loadCart() {
    const key = getCartKey(auth.currentUser);
    if (!key) return [];
    return JSON.parse(localStorage.getItem(key)) || [];
  }

  function saveCart() {
    const key = getCartKey(auth.currentUser);
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(cart));
  }

  checkAuth((user) => {
    if (!user) {
      window.location.href = "login.html";
    } else {
      setNavbarUser(user);

      // ✅ FORCE correct user context
      cart = JSON.parse(localStorage.getItem(`cart_${user.uid}`)) || [];
      displayCart();
      updateCartCount();
    }
  });

  function updateCartCount() {
    const el = document.getElementById("cartCount");
    if (!el) return;

    const latestCart = loadCart();
    el.innerText = latestCart.reduce((sum, item) => sum + item.qty, 0);
  }

  function displayCart() {
    cart = loadCart();

    if (!cartContainer || !totalEl) return;

    cartContainer.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      cartContainer.innerHTML = `
        <div style="text-align:center; margin-top:40px; color: black">
          <h3>Your cart is empty 🛒</h3>
          <p>Looks like you haven’t added anything yet.</p>
          <a href="shop.html" class="btn">Start Shopping</a>
        </div>
      `;
      totalEl.innerText = "";
      updateCartCount();
      return;
    }

    cart.forEach((item) => {
      total += item.price * item.qty;

      cartContainer.innerHTML += `
        <div class="cart-item">
          <h4>${item.name}</h4>
          <p>Price: R ${item.price}</p>
          <p>Quantity: ${item.qty}</p>
          <button onclick="removeFromCart('${item.id}')">Remove</button>
        </div>
      `;
    });

    totalEl.innerText = "Total: R " + total.toFixed(2);
    updateCartCount();
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  }

  window.removeFromCart = function (id) {
    cart = loadCart();
    cart = cart.filter((item) => item.id !== id);
    saveCart();
    displayCart();
  };

  window.clearCart = function () {
    const confirmClear = confirm("Are you sure you want to clear your cart?");
    if (!confirmClear) return;

    cart = [];
    saveCart();
    displayCart();
  };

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

  if (purchaseBtn) {
    purchaseBtn.addEventListener("click", () => {
      const user = auth.currentUser;

      if (!user) {
        showToast("Login required to checkout 🛒");
        setTimeout(() => {
          window.location.href = "login.html";
        }, 1500);
        return;
      }

      cart = loadCart();

      if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
      }

      alert("Purchase successful! 🎉");

      cart = [];
      saveCart();
      displayCart();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await logout();
        window.location.href = "login.html";
      } catch (err) {
        console.error("Logout error:", err);
      }
    });
  }

});