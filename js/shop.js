console.log("DB:", db);

import { checkAuth } from "./auth.js";
import { logout } from "./auth.js";
import { db } from "./firebase.js";
import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// ELEMENTS
const navUser = document.getElementById("navUser");
const productsContainer = document.querySelector("#products");
const searchInput = document.getElementById("searchInput");

// DATA
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let allProducts = [];
let filtered = allProducts;

// ================= AUTH =================
checkAuth(async (user) => {
  if (!user) {
    const fromLogout = sessionStorage.getItem("logout");

    if (!fromLogout) {
      alert("Please login first!");
    }

    sessionStorage.removeItem("logout");
    window.location.href = "login.html";
  } else if (navUser) {
    const storedName = localStorage.getItem("userName");

    if (storedName) {
      navUser.innerText = storedName;
    } else {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        navUser.innerText = data.name;
        localStorage.setItem("userName", data.name);
        localStorage.setItem("userName", `${data.firstName} ${data.lastName}`);
      }
    }
  }
});

function getCategoryFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("category");
}

// ================= CART =================
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// ADD TO CART
window.addToCart = function (id, name, price) {
  const item = cart.find(p => p.id === id);

  if (item) {
    item.qty++;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }

  saveCart();
  updateCartCount();
  alert("Added to cart!");
};

// REMOVE FROM CART
window.removeFromCart = function (id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  displayCart();
  updateCartCount();
};

// DISPLAY CART (only works on cart page)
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

// ================= PRODUCTS =================

// DISPLAY PRODUCTS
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

function updateCartCount() {
  const cartCountEl = document.getElementById("cartCount");
  if (!cartCountEl) return;

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.innerText = totalItems;
}

// LOAD PRODUCTS FROM FIRESTORE
async function loadProducts() {
  try {
    const querySnapshot = await getDocs(collection(db, "products"));

    allProducts = [];

    querySnapshot.forEach((doc) => {
      console.log("Product:", doc.data());

      const product = {
        id: doc.id,
        ...doc.data()
      };
      allProducts.push(product);
    });

    console.log("All Products");

    const selectedCategory = getCategoryFromURL();

    if (selectedCategory) {
      filterCategory(selectedCategory); 
    } else {
      displayProducts(allProducts);
      filterCategory("all"); // 👈 sets "All" as active by default
    }

  } catch (error) {
    console.error("Error loading products:", error);
  }
}

// ================= SEARCH =================
if (searchInput) {
  searchInput.addEventListener("input", () => {
    const searchTerm = searchInput.value.toLowerCase();

    const filtered = allProducts.filter(product =>
      product.name.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm)
    );

    displayProducts(filtered);
  });
}
// CATEGORY FILTER
window.filterCategory = function(category) {
  // 🔥 REMOVE ACTIVE FROM ALL BUTTONS
  const buttons = document.querySelectorAll(".filters button");
  buttons.forEach(btn => btn.classList.remove("active"));

  // 🔥 ADD ACTIVE TO CLICKED BUTTON
  const activeBtn = [...buttons].find(
    btn => btn.innerText === category || (category === "all" && btn.innerText === "All")
  );

  if (activeBtn) {
    activeBtn.classList.add("active");
  }

  // 🔥 FILTER PRODUCTS
  if (category === "all") {
    displayProducts(allProducts);
  } else {
    const filtered = allProducts.filter(
      product => product.category.toLowerCase() === category.toLowerCase()
    );
    displayProducts(filtered);
  }
};

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async () => {
  try {
    sessionStorage.setItem("logout", "true"); // 👈 mark logout
    await logout();
    localStorage.removeItem("cart");
    window.location.href = "login.html";
  } catch (err) {
    console.error(err);
    alert("Logout failed");
  }
});

// ================= INIT =================
loadProducts();
displayCart();
updateCartCount();