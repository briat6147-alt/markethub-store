const STORAGE_KEY = "markethub_cart_v1";

const products = [
  { id: 1, name: "Smartphone X12 128GB", category: "Phones", price: 14500, oldPrice: 18999, discount: "-24%", img: "https://placehold.co/300x200?text=Smartphone+X12" },
  { id: 2, name: "Wireless ANC Earbuds", category: "Electronics", price: 1200, oldPrice: 2000, discount: "-40%", img: "https://placehold.co/300x200?text=ANC+Earbuds" },
  { id: 3, name: "Fitness Smart Watch", category: "Electronics", price: 2499, oldPrice: 3500, discount: "-29%", img: "https://placehold.co/300x200?text=Smart+Watch" },
  { id: 4, name: "Everyday Running Sneakers", category: "Fashion", price: 1850, oldPrice: 2800, discount: "-34%", img: "https://placehold.co/300x200?text=Sneakers" },
  { id: 5, name: "Stainless Kettle 2.0L", category: "Home", price: 1150, oldPrice: 1650, discount: "-30%", img: "https://placehold.co/300x200?text=Kettle" },
  { id: 6, name: "Android Tablet 10-inch", category: "Phones", price: 11999, oldPrice: 15500, discount: "-23%", img: "https://placehold.co/300x200?text=Tablet" },
  { id: 7, name: "Non-Stick Cookware Set", category: "Home", price: 2200, oldPrice: 3100, discount: "-29%", img: "https://placehold.co/300x200?text=Cookware" },
  { id: 8, name: "Heavyweight Hoodie", category: "Fashion", price: 1400, oldPrice: 2100, discount: "-33%", img: "https://placehold.co/300x200?text=Hoodie" }
];

let activeCategory = "All";
let cart = loadCart();
let pendingOrder = null;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function formatKsh(amount) {
  return `KSh ${Number(amount).toLocaleString()}`;
}

// Accepts 07XXXXXXXX, 01XXXXXXXX, +2547XXXXXXXX, or 2547XXXXXXXX -> 254XXXXXXXXX
function normalizeKenyanPhone(rawValue) {
  const digits = String(rawValue || "").replace(/\D/g, "");
  if (/^0[17]\d{8}$/.test(digits)) {
    return `254${digits.slice(1)}`;
  }
  if (/^254[17]\d{8}$/.test(digits)) {
    return digits;
  }
  return null;
}

function setCategory(category, btn) {
  activeCategory = category;
  document.querySelectorAll(".cat-btn").forEach((el) => el.classList.remove("active"));
  btn.classList.add("active");
  renderProducts();
}

function renderProducts() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const grid = document.getElementById("productGrid");

  const filtered = products.filter((p) => {
    const matchesCat = activeCategory === "All" || p.category === activeCategory;
    const matchesSearch = !query || p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = "<p>No matching products found.</p>";
    return;
  }

  grid.innerHTML = filtered.map((p) => `
    <article class="card">
      <span class="discount">${p.discount}</span>
      <div>
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        <h3>${p.name}</h3>
      </div>
      <div>
        <div class="price">${formatKsh(p.price)}</div>
        <div class="old-price">${formatKsh(p.oldPrice)}</div>
        <button type="button" class="btn" data-add-id="${p.id}">ADD TO CART</button>
      </div>
    </article>
  `).join("");
}

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }
  saveCart();
  updateCart();
  showStatus(`Added ${product.name} to cart.`, "success");
}

function changeQty(productId, delta) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== productId);
  }
  saveCart();
  updateCart();
}

function removeItem(productId) {
  cart = cart.filter((entry) => entry.id !== productId);
  saveCart();
  updateCart();
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  document.getElementById("cartCount").textContent = String(count);
  document.getElementById("cartTotal").textContent = formatKsh(total);

  const container = document.getElementById("cartItems");
  if (!cart.length) {
    container.innerHTML = "<p style='color:#6e6e73;margin-top:14px;'>Your cart is empty.</p>";
    return;
  }

  container.innerHTML = cart.map((item) => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong><br />
        <span>${formatKsh(item.price * item.qty)}</span>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="-1">-</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="1">+</button>
        </div>
      </div>
      <button type="button" class="remove-btn" data-remove-id="${item.id}">Remove</button>
    </div>
  `).join("");
}

function showStatus(message, type = "success") {
  const box = document.getElementById("statusMsg");
  box.textContent = message;
  box.style.display = "block";
  if (type === "error") {
    box.style.color = "#b3261e";
    box.style.background = "#fce8e6";
  } else {
    box.style.color = "#137333";
    box.style.background = "#e6f4ea";
  }
}

function hideMpesaPrompt() {
  pendingOrder = null;
  document.getElementById("mpesaPrompt").style.display = "none";
}

function toggleCart(open) {
  document.getElementById("cartModal").classList.toggle("open", open);
}

function startMpesaSimulation(event) {
  event.preventDefault();

  if (!cart.length) {
    showStatus("Add at least one item before checking out.", "error");
    return;
  }

  const phoneInput = document.getElementById("mpesaPhone");
  const normalizedPhone = normalizeKenyanPhone(phoneInput.value);
  if (!normalizedPhone) {
    showStatus("Enter a valid Kenyan number (07..., 01..., or 254...).", "error");
    phoneInput.focus();
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const receiptRef = `MH${Date.now().toString().slice(-6)}`;
  pendingOrder = { phone: normalizedPhone, total, receiptRef };

  document.getElementById("mpesaPromptText").textContent =
    `Prompt sent to +${normalizedPhone} for ${formatKsh(total)} (Ref: ${receiptRef}). Enter your M-Pesa PIN on your phone.`;
  document.getElementById("mpesaPrompt").style.display = "block";
  showStatus(`Waiting for M-Pesa PIN approval on +${normalizedPhone}...`, "success");
}

function confirmMpesaPayment() {
  if (!pendingOrder) return;
  const { phone, total, receiptRef } = pendingOrder;
  cart = [];
  saveCart();
  updateCart();
  hideMpesaPrompt();
  document.getElementById("mpesaPhone").value = "";
  showStatus(`Demo payment confirmed: ${formatKsh(total)} from +${phone} (Receipt ${receiptRef}).`, "success");
}

document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  renderProducts();
});
document.getElementById("searchInput").addEventListener("input", renderProducts);
document.getElementById("openCartBtn").addEventListener("click", () => toggleCart(true));
document.getElementById("closeCartBtn").addEventListener("click", () => toggleCart(false));
document.getElementById("checkoutForm").addEventListener("submit", startMpesaSimulation);

document.getElementById("confirmPinBtn").addEventListener("click", confirmMpesaPayment);
document.getElementById("cancelPromptBtn").addEventListener("click", () => {
  hideMpesaPrompt();
  showStatus("M-Pesa prompt cancelled.", "error");
});

document.getElementById("categoryBar").addEventListener("click", (e) => {
  const btn = e.target.closest(".cat-btn");
  if (btn) setCategory(btn.dataset.category, btn);
});

document.getElementById("productGrid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add-id]");
  if (btn) addToCart(Number(btn.dataset.addId));
});

document.getElementById("cartItems").addEventListener("click", (e) => {
  const qtyBtn = e.target.closest("[data-qty-id]");
  if (qtyBtn) {
    changeQty(Number(qtyBtn.dataset.qtyId), Number(qtyBtn.dataset.delta));
    return;
  }
  const removeBtn = e.target.closest("[data-remove-id]");
  if (removeBtn) removeItem(Number(removeBtn.dataset.removeId));
});

document.getElementById("cartModal").addEventListener("click", (e) => {
  if (e.target.id === "cartModal") toggleCart(false);
});

renderProducts();
updateCart();
