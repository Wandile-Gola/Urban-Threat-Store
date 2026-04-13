import { checkAuth, logout } from "./auth.js";

// Wait for the DOM to load
document.addEventListener("DOMContentLoaded", () => {
  // ===== ELEMENTS =====
  const navUser = document.getElementById("navUser");
  const cartContainer = document.getElementById("cartItems");
  const totalEl = document.getElementById("total");
  const logoutBtn = document.getElementById("logoutBtn");

  // ===== DATA =====
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  // ===== AUTH PROTECTION =====
  checkAuth((user) => {
    if (!user) {
      // alert("Please login first!");
      window.location.href = "login.html";
    } else {
      if (navUser) navUser.innerText = user.email;
    }
  });

  // ===== CART FUNCTIONS =====
  function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
  }
  

  function displayCart() {
    if (!cartContainer || !totalEl) return;

    cartContainer.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      cartContainer.innerHTML = "<p>Your cart is empty</p>";
      totalEl.innerText = "";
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
  }

  // ===== REMOVE ITEM =====
  window.removeFromCart = function (id) {
    cart = cart.filter((item) => item.id !== id);
    saveCart();
    displayCart();
  };

  // ===== LOGOUT =====
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        sessionStorage.setItem("logout", "true")
        await logout();
        localStorage.removeItem("cart"); // optional: clear cart on logout
        window.location.href = "login.html";
      } catch (err) {
        console.error("Logout error:", err);
        alert("Failed to logout. Try again.");
      }
    });
  }
const purchaseBtn = document.getElementById("purchaseBtn");

if (purchaseBtn) {
  purchaseBtn.addEventListener("click", () => {

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    alert("Purchase successful! 🎉");

    // 🔥 CLEAR CART (update the SAME cart)
    cart = [];
    saveCart();

    // 🔄 Refresh UI
    displayCart();

    // 🔢 Update counter (if exists)
    if (typeof updateCartCount === "function") {
      updateCartCount();
    }
  });
}
  // ===== INIT =====
  displayCart();
});