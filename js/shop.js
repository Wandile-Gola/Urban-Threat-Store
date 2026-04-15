import { checkAuth, logout } from "./auth.js";
import { db, auth } from "./firebase.js";
import { setNavbarUser } from "./auth.js";
import {
  collection,
  getDocs,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";


document.addEventListener("DOMContentLoaded", () => {
  const navUser = document.getElementById("navUser");
  const productsContainer = document.querySelector("#products");
  const searchInput = document.getElementById("searchInput");

  let cart = [];
  let allProducts = [];

  function getCartKey() {
    const user = auth.currentUser;
    if (!user) return null;
    return `cart_${user.uid}`;
  }

  function loadCart() {
    const key = getCartKey();
    if (!key) return [];
    return JSON.parse(localStorage.getItem(key)) || [];
  }

  function saveCart() {
    const key = getCartKey();
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(cart));
  }

  function getSearchQuery() {
    const params = new URLSearchParams(window.location.search);
    return params.get("search") || "";
  }

  checkAuth(async (user) => {
    if (!user) {
      window.location.href = "login.html";
    } else {
      setNavbarUser(user);
      cart = loadCart();
      updateCartCount(user);

      const storedName = localStorage.getItem("userName");

      if (storedName) {
        setNavbarUser(user);
      } else {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          const fullName = data.name || `${data.firstName || ""} ${data.lastName || ""}`.trim();
          navUser.innerText = fullName;
          localStorage.setItem("userName", fullName);
        }
      }
    }
  });

  function updateCartCount() {
    const el = document.getElementById("cartCount");
    if (!el) return;

    const latestCart = loadCart();
    el.innerText = latestCart.reduce((sum, item) => sum + item.qty, 0);
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  }

  window.addToCart = function (id, name, price) {
    if (!auth.currentUser) {
      showToast("Please login first 🔐");
      setTimeout(() => {
        window.location.href = "login.html";
      }, 1500);
      return;
    }

    cart = loadCart();

    const item = cart.find(p => p.id === id);

    if (item) {
      item.qty++;
    } else {
      cart.push({ id, name, price, qty: 1 });
    }

    saveCart();
    updateCartCount();
    showToast("Added to cart 🛒");
  };

  window.removeFromCart = function (id) {
    cart = loadCart();
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartCount();
  };

  function displayProducts(products) {
    if (!productsContainer) return;

    productsContainer.innerHTML = "";

    products.forEach(product => {
      productsContainer.innerHTML += `
        <div class="product">
          <img src="${product.imageURL}" alt="${product.name}">
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <h4>R ${product.price}</h4>
          <button onclick="addToCart('${product.id}', \`${product.name}\`, ${product.price})">
            Add to Cart
          </button>
        </div>
      `;
    });
  }

  async function loadProducts() {
    const snapshot = await getDocs(collection(db, "products"));

    allProducts = [];

    snapshot.forEach(docSnap => {
      allProducts.push({
        id: docSnap.id,
        ...docSnap.data()
      });
    });

    // ✅ PUT SEARCH LOGIC HERE
    const query = getSearchQuery().toLowerCase();

    if (query) {
      const filtered = allProducts.filter(p =>
        p.name.toLowerCase().includes(query)
      );
      displayProducts(filtered);
    } else {
      displayProducts(allProducts);
    }
  }

  window.filterCategory = function (category) {
    if (category === "all") {
      displayProducts(allProducts);
      return;
    }

    const filtered = allProducts.filter(product =>
      product.category === category
    );

    displayProducts(filtered);
  };

  const logoutBtn = document.getElementById("logoutBtn");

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
  loadProducts();
  updateCartCount();
});

