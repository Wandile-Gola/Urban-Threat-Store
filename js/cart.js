import { checkAuth, logout } from "./auth.js";

document.addEventListener("DOMContentLoaded", () => {
  // ================= ELEMENTS =================
  const navUser = document.getElementById("navUser");
  const cartContainer = document.getElementById("cartItems");
  const totalEl = document.getElementById("total");
  const logoutBtn = document.getElementById("logoutBtn");
  const purchaseBtn = document.getElementById("purchaseBtn");

  // ================= CART STATE =================
  let cart = loadCart();

  function loadCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
  }

  function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  // ================= AUTH =================
  checkAuth((user) => {
    if (!user) {
      window.location.href = "login.html";
    } else {
      if (navUser) navUser.innerText = user.email;
    }
  });

  // ================= CART COUNT =================
  function updateCartCount() {
    const el = document.getElementById("cartCount");
    if (!el) return;

    const latestCart = loadCart();
    el.innerText = latestCart.reduce((sum, item) => sum + item.qty, 0);
  }

  // ================= DISPLAY CART =================
  function displayCart() {
    cart = loadCart(); // 🔥 ALWAYS SYNC FIRST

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
          <p>Price: $${item.price}</p>
          <p>Quantity: ${item.qty}</p>
          <button onclick="removeFromCart('${item.id}')">Remove</button>
        </div>
      `;
    });

    totalEl.innerText = "Total: $" + total.toFixed(2);
    updateCartCount();
  }

  // ================= REMOVE ITEM =================
  window.removeFromCart = function (id) {
    cart = loadCart();
    cart = cart.filter((item) => item.id !== id);

    saveCart();
    displayCart();
  };

  // ================= CLEAR CART (FIXED) =================
  window.clearCart = function () {
    const confirmClear = confirm("Are you sure you want to clear your cart?");
    if (!confirmClear) return;

    cart = [];
    saveCart();
    displayCart();
  };

  // ================= PURCHASE =================
  if (purchaseBtn) {
    purchaseBtn.addEventListener("click", () => {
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

  // ================= LOGOUT (DO NOT CLEAR CART) =================
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        sessionStorage.setItem("logout", "true");
        await logout();
        window.location.href = "login.html";
      } catch (err) {
        console.error("Logout error:", err);
      }
    });
  }

  // ================= INIT =================
  displayCart();
});