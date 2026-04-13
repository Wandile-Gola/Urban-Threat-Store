import { checkAuth } from "./auth.js";
import { logout } from "./auth.js";
import { db } from "./firebase.js";
import {
  collection,
  getDocs,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// ================= ELEMENTS =================
const navUser = document.getElementById("navUser");
const productsContainer = document.querySelector("#products");
const searchInput = document.getElementById("searchInput");

// ================= DATA =================
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let allProducts = [];

// ================= URL HELPERS =================
function getCategoryFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("category");
}

function getSearchFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("search");
}

// ================= AUTH =================
checkAuth(async (user) => {
  if (!user) {
    window.location.href = "login.html";
  } else if (navUser) {
    const storedName = localStorage.getItem("userName");

    if (storedName) {
      navUser.innerText = storedName;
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

// ================= CART =================
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartCount() {
  const cartCountEl = document.getElementById("cartCount");
  if (!cartCountEl) return;

  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.innerText = total;
}

// ================= TOAST =================
function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerText = message;

  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2000);
}

// ================= CART FUNCTIONS =================
window.addToCart = function (id, name, price) {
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
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCartCount();
  displayCart();
};

// ================= DISPLAY PRODUCTS =================
function displayProducts(products) {
  if (!productsContainer) return;

  productsContainer.innerHTML = "";

  products.forEach(product => {
    productsContainer.innerHTML += `
      <div class="product">
        <img src="${product.imageURL}" alt="${product.name}">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <h4>$${product.price}</h4>
        <button onclick="addToCart('${product.id}', \`${product.name}\`, ${product.price})">
          Add to Cart
        </button>
      </div>
    `;
  });
}

// ================= CART DISPLAY =================
function displayCart() {
  const cartContainer = document.querySelector("#cartItems");
  const totalEl = document.querySelector("#total");

  if (!cartContainer || !totalEl) return;

  cartContainer.innerHTML = "";

  let total = 0;

  cart.forEach(item => {
    total += item.price * item.qty;

    cartContainer.innerHTML += `
      <div class="cart-item">
        <h4>${item.name}</h4>
        <p>Qty: ${item.qty}</p>
        <p>$${item.price}</p>
        <button onclick="removeFromCart('${item.id}')">Remove</button>
      </div>
    `;
  });

  totalEl.innerText = "Total: $" + total.toFixed(2);
}

// ================= CATEGORY FILTER =================
window.filterCategory = function (category) {
  const buttons = document.querySelectorAll(".filters button");

  buttons.forEach(btn => btn.classList.remove("active"));

  const activeBtn = [...buttons].find(btn =>
    btn.innerText.toLowerCase() === category.toLowerCase() ||
    (category === "all" && btn.innerText.toLowerCase() === "all")
  );

  if (activeBtn) activeBtn.classList.add("active");

  if (category === "all") {
    displayProducts(allProducts);
  } else {
    const filtered = allProducts.filter(
      p => p.category.toLowerCase() === category.toLowerCase()
    );

    displayProducts(filtered);
  }
};

// ================= LOAD PRODUCTS =================
async function loadProducts() {
  const snapshot = await getDocs(collection(db, "products"));

  allProducts = [];

  snapshot.forEach(docSnap => {
    allProducts.push({
      id: docSnap.id,
      ...docSnap.data()
    });
  });

  const category = getCategoryFromURL();
  const search = getSearchFromURL();

  if (search) {
    const filtered = allProducts.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
    );

    displayProducts(filtered);
  } else if (category) {
    filterCategory(category);
  } else {
    displayProducts(allProducts);
    filterCategory("all");
  }
}

// ================= LOGOUT =================
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    sessionStorage.setItem("logout", "true");
    await logout();
    // localStorage.removeItem("cart");
    window.location.href = "login.html";
  });
}

// ================= INIT =================
loadProducts();
displayCart();
updateCartCount();

// ================= SEARCH (SHOP PAGE) =================
if (searchInput) {
  searchInput.addEventListener("input", () => {
    const value = searchInput.value.toLowerCase();

    const filtered = allProducts.filter(p =>
      p.name.toLowerCase().includes(value) ||
      p.category.toLowerCase().includes(value) ||
      p.description.toLowerCase().includes(value)
    );

    displayProducts(filtered);
  });
}