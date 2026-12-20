const CART_KEY = "markethub_cart_v1";
const RECEIPTS_KEY = "markethub_receipts_v1";
const PAGE_SIZE = 24;
const CATALOG_SIZE = 500;

const CATALOG_TEMPLATES = [
  { prefix: "Smartphone", category: "Phones", basePrice: 12500, imgText: "Phone" },
  { prefix: "Android Tablet", category: "Phones", basePrice: 14900, imgText: "Tablet" },
  { prefix: "Wireless Earbuds", category: "Electronics", basePrice: 1400, imgText: "Earbuds" },
  { prefix: "Smart Watch", category: "Electronics", basePrice: 2600, imgText: "Watch" },
  { prefix: "Running Sneakers", category: "Fashion", basePrice: 1950, imgText: "Sneakers" },
  { prefix: "Cotton Hoodie", category: "Fashion", basePrice: 1500, imgText: "Hoodie" },
  { prefix: "Electric Kettle", category: "Home", basePrice: 1350, imgText: "Kettle" },
  { prefix: "Cookware Set", category: "Home", basePrice: 2800, imgText: "Cookware" }
];

function buildCatalog(count = CATALOG_SIZE) {
  return Array.from({ length: count }, (_, index) => {
    const id = index + 1;
    const tpl = CATALOG_TEMPLATES[index % CATALOG_TEMPLATES.length];
    const variant = Math.floor(index / CATALOG_TEMPLATES.length) + 1;
    const price = tpl.basePrice + ((id * 137) % 6500);
    const discountPct = 15 + (id % 31);
    const oldPrice = Math.round(price / (1 - discountPct / 100));

    return {
      id,
      name: `${tpl.prefix} Pro #${id} (v${variant})`,
      category: tpl.category,
      price,
      oldPrice,
      discount: `-${discountPct}%`,
      img: `https://placehold.co/400x260?text=${encodeURIComponent(`${tpl.imgText}+${id}`)}`
    };
  });
}

const products = buildCatalog(CATALOG_SIZE);

let activeCategory = "All";
let sortMode = "featured";
let visibleCount = PAGE_SIZE;
let cart = loadJsonArray(CART_KEY);
let receipts = loadJsonArray(RECEIPTS_KEY);
let pendingOrder = null;

function loadJsonArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function saveReceipts() {
  localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts));
}

function formatKsh(amount) {
  return `KSh ${Number(amount).toLocaleString()}`;
}

function normalizeKenyanPhone(rawValue) {
  const digits = String(rawValue || "").replace(/\D/g, "");
  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  return null;
}

function getFilteredSortedProducts() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();

  const filtered = products.filter((p) => {
    const matchesCat = activeCategory === "All" || p.category === activeCategory;
    const matchesSearch =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  if (sortMode === "price-asc") {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (sortMode === "price-desc") {
    return [...filtered].sort((a, b) => b.price - a.price);
  }
  return filtered;
}

function renderProducts(resetLimit = false) {
  if (resetLimit) visibleCount = PAGE_SIZE;

  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("catalogCount");
  const filtered = getFilteredSortedProducts();

  countEl.textContent = `${filtered.length} Items`;

  if (!filtered.length) {
    grid.innerHTML = "<p>No matching products found.</p>";
    return;
  }

  const slice = filtered.slice(0, visibleCount);
  const cardsHtml = slice
    .map(
      (p) => `
      <article class="card">
        <span class="discount">${p.discount}</span>
        <div class="card-trigger" data-view-id="${p.id}">
          <img src="${p.img}" alt="${p.name}" loading="lazy" />
          <h3>${p.name}</h3>
        </div>
        <div>
          <div class="price">${formatKsh(p.price)}</div>
          <div class="old-price">${formatKsh(p.oldPrice)}</div>
          <button type="button" class="btn" data-add-id="${p.id}">ADD TO CART</button>
        </div>
      </article>
    `
    )
    .join("");

  const remaining = filtered.length - slice.length;
  const loadMoreHtml =
    remaining > 0
      ? `<div class="load-more-wrap">
           <button type="button" class="btn load-more-btn" id="loadMoreBtn">
             Load More (${remaining} left of ${filtered.length})
           </button>
         </div>`
      : "";

  grid.innerHTML = cardsHtml + loadMoreHtml;
}

function openProductModal(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  document.getElementById("modalTitle").textContent = product.name;
  document.getElementById("productModalBody").innerHTML = `
    <img src="${product.img}" alt="${product.name}" />
    <div class="modal-meta">Category: <strong>${product.category}</strong> &bull; Discount: <strong>${product.discount}</strong></div>
    <div class="price">${formatKsh(product.price)}</div>
    <div class="old-price">${formatKsh(product.oldPrice)}</div>
    <button type="button" class="btn" data-add-id="${product.id}">ADD TO CART</button>
  `;
  document.getElementById("productModal").classList.add("open");
}

function closeProductModal() {
  document.getElementById("productModal").classList.remove("open");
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

function renderReceipts() {
  document.getElementById("receiptCount").textContent = String(receipts.length);
  const list = document.getElementById("receiptsList");
  if (!receipts.length) {
    list.innerHTML = "<div class='receipt-row'>No completed demo receipts yet.</div>";
    return;
  }
  list.innerHTML = receipts
    .slice(0, 10)
    .map(
      (r) => `
      <div class="receipt-row">
        <strong>${r.receiptRef}</strong> &bull; ${formatKsh(r.total)}<br />
        <span>+${r.phone} &bull; ${r.date}</span>
      </div>
    `
    )
    .join("");
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  document.getElementById("cartCount").textContent = String(count);
  document.getElementById("cartTotal").textContent = formatKsh(total);

  const container = document.getElementById("cartItems");
  if (!cart.length) {
    container.innerHTML = "<p class='empty-msg'>Your cart is empty.</p>";
  } else {
    container.innerHTML = cart
      .map(
        (item) => `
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
      `
      )
      .join("");
  }

  renderReceipts();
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
  receipts.unshift({
    receiptRef,
    phone,
    total,
    date: new Date().toLocaleString()
  });
  saveReceipts();

  cart = [];
  saveCart();
  updateCart();
  hideMpesaPrompt();
  document.getElementById("mpesaPhone").value = "";
  showStatus(`Demo payment confirmed: ${formatKsh(total)} from +${phone} (Receipt ${receiptRef}).`, "success");
}

document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  renderProducts(true);
});
document.getElementById("searchInput").addEventListener("input", () => renderProducts(true));
document.getElementById("sortSelect").addEventListener("change", (e) => {
  sortMode = e.target.value;
  renderProducts(true);
});

document.getElementById("openCartBtn").addEventListener("click", () => toggleCart(true));
document.getElementById("closeCartBtn").addEventListener("click", () => toggleCart(false));
document.getElementById("closeProductModalBtn").addEventListener("click", closeProductModal);
document.getElementById("checkoutForm").addEventListener("submit", startMpesaSimulation);

document.getElementById("confirmPinBtn").addEventListener("click", confirmMpesaPayment);
document.getElementById("cancelPromptBtn").addEventListener("click", () => {
  hideMpesaPrompt();
  showStatus("M-Pesa prompt cancelled.", "error");
});

document.getElementById("categoryBar").addEventListener("click", (e) => {
  const btn = e.target.closest(".cat-btn");
  if (!btn) return;
  activeCategory = btn.dataset.category;
  document.querySelectorAll(".cat-btn").forEach((el) => el.classList.remove("active"));
  btn.classList.add("active");
  renderProducts(true);
});

document.getElementById("productGrid").addEventListener("click", (e) => {
  const loadMoreBtn = e.target.closest("#loadMoreBtn");
  if (loadMoreBtn) {
    visibleCount += PAGE_SIZE;
    renderProducts(false);
    return;
  }
  const addBtn = e.target.closest("[data-add-id]");
  if (addBtn) {
    addToCart(Number(addBtn.dataset.addId));
    return;
  }
  const viewTrigger = e.target.closest("[data-view-id]");
  if (viewTrigger) openProductModal(Number(viewTrigger.dataset.viewId));
});

document.getElementById("productModal").addEventListener("click", (e) => {
  const addBtn = e.target.closest("[data-add-id]");
  if (addBtn) {
    addToCart(Number(addBtn.dataset.addId));
    closeProductModal();
    return;
  }
  if (e.target.id === "productModal") closeProductModal();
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
