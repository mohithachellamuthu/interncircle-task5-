/* =========================================================
   NOVA MART – Mini E-Commerce
   Vanilla JavaScript · products, cart, LocalStorage, checkout
   ========================================================= */

/* ---------- Settings ---------- */
const CURRENCY = "$";
const DELIVERY_FEE = 4.99;          // flat delivery charge
const FREE_DELIVERY_OVER = 150;     // subtotal at/above this ships free
const MAX_QTY = 10;                 // max units of one product
const CART_KEY = "novamart_cart";
const LOAD_DELAY = 450;             // ms of skeleton animation when rendering products

/* ---------- Data ---------- */
const CATEGORIES = [
  { name: "Electronics",   icon: "🎧", blurb: "Audio, wearables & smart gadgets" },
  { name: "Fashion",       icon: "👟", blurb: "Everyday wear with a modern edge" },
  { name: "Accessories",   icon: "⌚", blurb: "Finishing touches that stand out" },
  { name: "Home & Living", icon: "🛋️", blurb: "Calm, cosy pieces for any room" },
];

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=75`;

const products = [
  { id: 1,  name: "Aurora Wireless Headphones", category: "Electronics",   price: 129.0, originalPrice: 179.0, image: img("photo-1505740420928-5e560c06d30e"), description: "Noise-cancelling over-ear headphones with 40-hour battery life.", rating: 4.8, discount: 28, featured: true },
  { id: 2,  name: "Pulse Smartwatch Series 5",  category: "Electronics",   price: 149.0, originalPrice: 199.0, image: img("photo-1546868871-7041f2a55e12"),   description: "Track fitness, sleep and notifications with a bright AMOLED display.", rating: 4.5, discount: 25 },
  { id: 3,  name: "Lumen Portable Speaker",     category: "Electronics",   price: 59.0,  originalPrice: 79.0,  image: img("photo-1608043152269-423dbba4e7e1"), description: "Waterproof Bluetooth speaker with rich 360° sound.", rating: 4.4, discount: 25 },
  { id: 4,  name: "Urban Runner Sneakers",      category: "Fashion",       price: 89.0,  originalPrice: 120.0, image: img("photo-1542291026-7eec264c27ff"),   description: "Lightweight cushioned sneakers built for city miles.", rating: 4.6, discount: 26 },
  { id: 5,  name: "Atlas Quilted Jacket",       category: "Fashion",       price: 119.0, originalPrice: 170.0, image: img("photo-1591047139829-d91aecb6caea"), description: "Water-resistant jacket with a warm, packable quilted lining.", rating: 4.7, discount: 30, featured: true },
  { id: 6,  name: "Linen Essential Shirt",      category: "Fashion",       price: 39.0,  originalPrice: 55.0,  image: img("photo-1596755094514-f87e34085b2c"), description: "Breathable pure-linen shirt with a relaxed, tailored fit.", rating: 4.2, discount: 29 },
  { id: 7,  name: "Meridian Leather Watch",     category: "Accessories",   price: 99.0,  originalPrice: 150.0, image: img("photo-1523275335684-37898b6baf30"), description: "Minimalist analogue watch with a genuine leather strap.", rating: 4.9, discount: 34, featured: true },
  { id: 8,  name: "Voyager Daypack",            category: "Accessories",   price: 69.0,  originalPrice: 90.0,  image: img("photo-1553062407-98eeb64c6a62"),   description: "Roomy 22L backpack with a padded laptop sleeve.", rating: 4.5, discount: 23 },
  { id: 9,  name: "Solstice Sunglasses",        category: "Accessories",   price: 45.0,  originalPrice: 60.0,  image: img("photo-1572635196237-14b3f281503f"), description: "Polarised UV400 lenses in a timeless acetate frame.", rating: 4.3, discount: 25 },
  { id: 10, name: "Haven Scented Candle Set",   category: "Home & Living", price: 28.0,  originalPrice: 40.0,  image: img("photo-1602143407151-7111542de6e8"), description: "Set of three soy-wax candles in calming seasonal scents.", rating: 4.6, discount: 30 },
  { id: 11, name: "Nordic Accent Chair",        category: "Home & Living", price: 189.0, originalPrice: 260.0, image: img("photo-1586023492125-27b2c045efd7"), description: "Scandinavian-style armchair with solid oak legs.", rating: 4.8, discount: 27, featured: true },
  { id: 12, name: "Glow Ceramic Table Lamp",    category: "Home & Living", price: 54.0,  originalPrice: 72.0,  image: img("photo-1507473885765-e6ed057f782c"), description: "Hand-glazed ceramic base with a warm linen shade.", rating: 4.4, discount: 25 },
  { id: 13, name: "Echo Mini Camera",           category: "Electronics",   price: 199.0, originalPrice: 249.0, image: img("photo-1526170375885-4d8ecf77b99f"), description: "Compact 24MP camera with 4K video and fast autofocus.", rating: 4.7, discount: 20 },
  { id: 14, name: "Silk Blend Scarf",           category: "Accessories",   price: 35.0,  originalPrice: 50.0,  image: img("photo-1601924994987-69e26d50dc26"), description: "Soft, lightweight scarf with a subtle hand-printed pattern.", rating: 4.1, discount: 30 },
  { id: 15, name: "Cozy Knit Throw Blanket",    category: "Home & Living", price: 49.0,  originalPrice: 70.0,  image: img("photo-1580301762395-21ce84d00bc6"), description: "Chunky-knit cotton throw that adds instant comfort.", rating: 4.5, discount: 30 },
  { id: 16, name: "Classic Denim Jacket",       category: "Fashion",       price: 79.0,  originalPrice: 110.0, image: img("photo-1551028719-00167b16eac5"),   description: "Timeless mid-wash denim with a modern, easy cut.", rating: 4.3, discount: 28 },
];

/* ---------- App state ---------- */
let cart = [];                                 // [{ id, qty }] — restored from LocalStorage in init()
const filters = { category: "All Products", search: "", sort: "default" };
let renderToken = 0;                           // prevents stale skeleton → grid swaps

/* ---------- DOM ---------- */
const $ = (id) => document.getElementById(id);
const dom = {
  header: $("header"), nav: $("nav"), menuBtn: $("menuBtn"),
  searchToggle: $("searchToggle"), searchbar: $("searchbar"), searchForm: $("searchForm"), searchInput: $("searchInput"), searchClear: $("searchClear"),
  cartBtn: $("cartBtn"), cartCount: $("cartCount"), drawerCount: $("drawerCount"),
  featuredGrid: $("featuredGrid"), categoryCards: $("categoryCards"),
  filterChips: $("filterChips"), sortSelect: $("sortSelect"), productGrid: $("productGrid"),
  resultCount: $("resultCount"), noResults: $("noResults"), resetFilters: $("resetFilters"),
  overlay: $("overlay"), drawer: $("cartDrawer"), cartClose: $("cartClose"),
  cartItems: $("cartItems"), cartEmpty: $("cartEmpty"), cartFooter: $("cartFooter"), emptyShopBtn: $("emptyShopBtn"),
  deliveryNote: $("deliveryNote"), subtotal: $("subtotal"), delivery: $("delivery"), total: $("total"),
  checkoutBtn: $("checkoutBtn"), continueBtn: $("continueBtn"), clearCartBtn: $("clearCartBtn"),
  modal: $("checkoutModal"), checkoutView: $("checkoutView"), successView: $("successView"),
  orderItems: $("orderItems"), orderSubtotal: $("orderSubtotal"), orderDelivery: $("orderDelivery"), orderTotal: $("orderTotal"),
  form: $("checkoutForm"), custName: $("custName"), custEmail: $("custEmail"), custAddress: $("custAddress"),
  successText: $("successText"), orderId: $("orderId"), successClose: $("successClose"),
  toasts: $("toasts"),
};

/* =========================================================
   HELPERS
   ========================================================= */
const formatPrice = (n) => `${CURRENCY}${n.toFixed(2)}`;

const escapeHTML = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const getProduct = (id) => products.find((p) => p.id === id);

/** A friendly SVG picture used if a product photo can't be loaded (e.g. offline). */
function placeholderImage(category) {
  const found = CATEGORIES.find((c) => c.name === category);
  const icon = found ? found.icon : "🛍️";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EDE9FE"/><stop offset="1" stop-color="#C4B5FD"/></linearGradient></defs>` +
    `<rect width="600" height="600" fill="url(#g)"/>` +
    `<text x="300" y="350" font-size="170" text-anchor="middle">${icon}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// "error" events don't bubble, so listen in the capture phase.
document.addEventListener("error", (e) => {
  const el = e.target;
  if (el && el.tagName === "IMG" && !el.dataset.fallback) {
    el.dataset.fallback = "1";
    el.src = placeholderImage(el.dataset.category);
  }
}, true);

function renderStars(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

/* =========================================================
   CART LOGIC (pure data functions)
   ========================================================= */
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(saved)) return [];
    // keep only valid entries for products that still exist
    return saved
      .filter((item) => item && getProduct(item.id) && Number.isInteger(item.qty) && item.qty > 0)
      .map((item) => ({ id: item.id, qty: Math.min(item.qty, MAX_QTY) }));
  } catch {
    return [];
  }
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* storage unavailable */ }
}

const getCartCount = () => cart.reduce((sum, item) => sum + item.qty, 0);

const getSubtotal = () =>
  cart.reduce((sum, item) => sum + getProduct(item.id).price * item.qty, 0);

const getDeliveryCharge = (subtotal) =>
  subtotal === 0 || subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;

function getTotals() {
  const subtotal = getSubtotal();
  const delivery = getDeliveryCharge(subtotal);
  return { subtotal, delivery, total: subtotal + delivery };
}

function addToCart(id) {
  const product = getProduct(id);
  if (!product) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    if (existing.qty >= MAX_QTY) {
      showToast(`You can add up to ${MAX_QTY} of each item.`, "warn");
      return;
    }
    existing.qty += 1;                       // no duplicate rows — bump quantity
  } else {
    cart.push({ id, qty: 1 });
  }
  commitCart();
  showToast(`${product.name} added to cart`);
  bumpBadge();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  const next = item.qty + delta;
  if (next > MAX_QTY) { showToast(`Maximum ${MAX_QTY} per item.`, "warn"); return; }
  if (next < 1) { removeFromCart(id); return; }
  item.qty = next;
  commitCart();
}

function removeFromCart(id) {
  const product = getProduct(id);
  cart = cart.filter((item) => item.id !== id);
  commitCart();
  if (product) showToast(`${product.name} removed`, "info");
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  commitCart();
  showToast("Cart cleared", "info");
}

/** Save, then refresh everything that depends on the cart. */
function commitCart() {
  saveCart();
  renderCart();
  updateAddButtons();
}

/* =========================================================
   PRODUCT RENDERING
   ========================================================= */
function createProductCard(p, index = 0) {
  return `
    <article class="product" data-id="${p.id}" style="animation-delay:${Math.min(index, 8) * 50}ms">
      <div class="product__media">
        <span class="product__badge">-${p.discount}%</span>
        <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy" data-category="${escapeHTML(p.category)}" />
      </div>
      <div class="product__body">
        <p class="product__cat">${escapeHTML(p.category)}</p>
        <h3 class="product__name">${escapeHTML(p.name)}</h3>
        <p class="product__desc">${escapeHTML(p.description)}</p>
        <div class="rating" aria-label="Rated ${p.rating} out of 5">
          <span class="rating__stars" aria-hidden="true">${renderStars(p.rating)}</span>
          <span>${p.rating.toFixed(1)}</span>
        </div>
        <div class="price">
          <strong>${formatPrice(p.price)}</strong>
          <s aria-label="Original price">${formatPrice(p.originalPrice)}</s>
        </div>
        <button class="btn btn--primary" type="button" data-action="add" data-id="${p.id}">Add to Cart</button>
      </div>
    </article>`;
}

function createSkeletons(count) {
  const card = `<div class="sk-card" aria-hidden="true"><div class="sk sk--img"></div><div class="sk sk--line"></div><div class="sk sk--line short"></div><div class="sk sk--btn"></div></div>`;
  return card.repeat(count);
}

/** Show skeleton cards briefly, then draw the real products. */
function renderGrid(container, list, delay = LOAD_DELAY, onDone) {
  const token = ++renderToken;
  container.setAttribute("aria-busy", "true");
  container.innerHTML = createSkeletons(Math.min(Math.max(list.length, 4), 8));
  const draw = () => {
    container.innerHTML = list.map(createProductCard).join("");
    container.removeAttribute("aria-busy");
    if (onDone) onDone();
  };
  // Only the latest request is allowed to replace the grid.
  setTimeout(() => { if (token === renderToken || container !== dom.productGrid) draw(); }, delay);
}

function getVisibleProducts() {
  const term = filters.search.trim().toLowerCase();
  let list = products
    .filter((p) => filters.category === "All Products" || p.category === filters.category)
    .filter((p) => p.name.toLowerCase().includes(term));

  switch (filters.sort) {
    case "price-asc":  list = [...list].sort((a, b) => a.price - b.price); break;
    case "price-desc": list = [...list].sort((a, b) => b.price - a.price); break;
    case "rating":     list = [...list].sort((a, b) => b.rating - a.rating); break;
    default: break; // original catalogue order
  }
  return list;
}

function renderShop(delay = LOAD_DELAY) {
  const list = getVisibleProducts();
  dom.resultCount.textContent = `${list.length} ${list.length === 1 ? "product" : "products"}`;
  dom.noResults.hidden = list.length > 0;
  if (list.length === 0) {
    renderToken++;                               // cancel any pending draw
    dom.productGrid.innerHTML = "";
    return;
  }
  renderGrid(dom.productGrid, list, delay, updateAddButtons);
}

function renderFeatured() {
  const list = products.filter((p) => p.featured);
  dom.featuredGrid.innerHTML = list.map(createProductCard).join("");
}

function renderFilterChips() {
  const names = ["All Products", ...CATEGORIES.map((c) => c.name)];
  dom.filterChips.innerHTML = names
    .map((n) => `<button type="button" class="chip${n === filters.category ? " is-active" : ""}" data-category="${escapeHTML(n)}" aria-pressed="${n === filters.category}">${escapeHTML(n)}</button>`)
    .join("");
}

function renderCategoryCards() {
  dom.categoryCards.innerHTML = CATEGORIES.map((c) => {
    const count = products.filter((p) => p.category === c.name).length;
    return `<button type="button" class="cat-card" data-category="${escapeHTML(c.name)}">
      <div class="cat-card__icon" aria-hidden="true">${c.icon}</div>
      <h3>${escapeHTML(c.name)}</h3>
      <p>${escapeHTML(c.blurb)} · ${count} items</p>
    </button>`;
  }).join("");
}

/** Mark "Add to Cart" buttons so shoppers can see what's already in the cart. */
function updateAddButtons() {
  document.querySelectorAll('[data-action="add"]').forEach((btn) => {
    const inCart = cart.find((i) => i.id === Number(btn.dataset.id));
    btn.textContent = inCart ? `In Cart (${inCart.qty}) · Add More` : "Add to Cart";
  });
}

/* =========================================================
   FILTER / SEARCH / SORT
   ========================================================= */
function setCategory(name, { scroll = false } = {}) {
  filters.category = name;
  renderFilterChips();
  renderShop(250);
  if (scroll) document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
}

function resetAllFilters() {
  filters.category = "All Products";
  filters.search = "";
  filters.sort = "default";
  dom.searchInput.value = "";
  dom.searchClear.hidden = true;
  dom.sortSelect.value = "default";
  renderFilterChips();
  renderShop(250);
}

/* =========================================================
   CART RENDERING
   ========================================================= */
function renderCart() {
  const count = getCartCount();
  const { subtotal, delivery, total } = getTotals();

  // header badge + drawer title
  dom.cartCount.textContent = count;
  dom.cartCount.classList.toggle("is-empty", count === 0);
  dom.drawerCount.textContent = `(${count})`;
  dom.cartBtn.setAttribute("aria-label", `Open shopping cart, ${count} ${count === 1 ? "item" : "items"}`);

  const isEmpty = cart.length === 0;
  dom.cartEmpty.hidden = !isEmpty;
  dom.cartFooter.hidden = isEmpty;
  dom.cartItems.hidden = isEmpty;

  dom.cartItems.innerHTML = cart.map((item) => {
    const p = getProduct(item.id);
    return `
      <li class="cart-item" data-id="${p.id}">
        <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" data-category="${escapeHTML(p.category)}" />
        <div>
          <h4>${escapeHTML(p.name)}</h4>
          <p class="cart-item__price">${formatPrice(p.price)} each</p>
          <div class="qty">
            <button type="button" data-action="dec" data-id="${p.id}" aria-label="Decrease quantity of ${escapeHTML(p.name)}">−</button>
            <span aria-live="polite">${item.qty}</span>
            <button type="button" data-action="inc" data-id="${p.id}" aria-label="Increase quantity of ${escapeHTML(p.name)}" ${item.qty >= MAX_QTY ? "disabled" : ""}>+</button>
          </div>
        </div>
        <div class="cart-item__side">
          <strong>${formatPrice(p.price * item.qty)}</strong>
          <button type="button" class="remove-btn" data-action="remove" data-id="${p.id}" aria-label="Remove ${escapeHTML(p.name)} from cart">Remove</button>
        </div>
      </li>`;
  }).join("");

  dom.subtotal.textContent = formatPrice(subtotal);
  dom.delivery.textContent = delivery === 0 && subtotal > 0 ? "FREE" : formatPrice(delivery);
  dom.total.textContent = formatPrice(total);

  if (subtotal >= FREE_DELIVERY_OVER) {
    dom.deliveryNote.innerHTML = "🎉 You've unlocked <strong>free delivery</strong>!";
  } else {
    dom.deliveryNote.innerHTML = `Add <strong>${formatPrice(FREE_DELIVERY_OVER - subtotal)}</strong> more for free delivery.`;
  }
}

function bumpBadge() {
  dom.cartCount.classList.remove("bump");
  void dom.cartCount.offsetWidth;               // restart the animation
  dom.cartCount.classList.add("bump");
}

/* ---------- Drawer open / close ---------- */
function openCart() {
  dom.overlay.hidden = false;
  dom.drawer.classList.add("is-open");
  dom.drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  dom.cartClose.focus();
}

function closeCart() {
  dom.drawer.classList.remove("is-open");
  dom.drawer.setAttribute("aria-hidden", "true");
  dom.overlay.hidden = true;
  if (dom.modal.hidden) document.body.classList.remove("no-scroll");
}

/* =========================================================
   CHECKOUT MODAL
   ========================================================= */
function openCheckout() {
  if (cart.length === 0) {
    showToast("Your cart is empty — add something first.", "warn");
    return;
  }
  closeCart();
  fillOrderSummary();
  clearFormErrors();
  dom.successView.hidden = true;
  dom.checkoutView.hidden = false;
  dom.modal.hidden = false;
  document.body.classList.add("no-scroll");
  dom.custName.focus();
}

function closeCheckout() {
  dom.modal.hidden = true;
  document.body.classList.remove("no-scroll");
}

function fillOrderSummary() {
  const { subtotal, delivery, total } = getTotals();
  dom.orderItems.innerHTML = cart.map((item) => {
    const p = getProduct(item.id);
    return `<li>
      <img src="${escapeHTML(p.image)}" alt="" data-category="${escapeHTML(p.category)}" />
      <div><strong>${escapeHTML(p.name)}</strong><small>Qty ${item.qty} × ${formatPrice(p.price)}</small></div>
      <strong>${formatPrice(p.price * item.qty)}</strong>
    </li>`;
  }).join("");
  dom.orderSubtotal.textContent = formatPrice(subtotal);
  dom.orderDelivery.textContent = delivery === 0 ? "FREE" : formatPrice(delivery);
  dom.orderTotal.textContent = formatPrice(total);
}

/* ---------- Form validation ---------- */
function setFieldError(input, message) {
  const field = input.closest(".field");
  field.classList.toggle("has-error", Boolean(message));
  field.querySelector(".field__error").textContent = message || "";
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function clearFormErrors() {
  [dom.custName, dom.custEmail, dom.custAddress].forEach((el) => setFieldError(el, ""));
}

function validateCheckoutForm() {
  const name = dom.custName.value.trim();
  const email = dom.custEmail.value.trim();
  const address = dom.custAddress.value.trim();
  let firstInvalid = null;

  const check = (input, ok, msg) => {
    setFieldError(input, ok ? "" : msg);
    if (!ok && !firstInvalid) firstInvalid = input;
  };

  check(dom.custName, name.length >= 2, "Please enter your full name.");
  check(dom.custEmail, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), "Please enter a valid email address.");
  check(dom.custAddress, address.length >= 10, "Please enter your full delivery address (at least 10 characters).");

  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

function confirmOrder(e) {
  e.preventDefault();
  if (cart.length === 0) { showToast("Your cart is empty.", "warn"); closeCheckout(); return; }
  if (!validateCheckoutForm()) return;

  const { total } = getTotals();
  const firstName = dom.custName.value.trim().split(" ")[0];
  const ref = "NM-" + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10);

  dom.successText.textContent =
    `Thank you, ${firstName}! Your order total of ${formatPrice(total)} has been recorded. A confirmation would be emailed to ${dom.custEmail.value.trim()} (preview only — nothing was charged).`;
  dom.orderId.textContent = ref;

  cart = [];                                     // clear the cart
  commitCart();
  dom.form.reset();

  dom.checkoutView.hidden = true;
  dom.successView.hidden = false;
  dom.successClose.focus();
}

/* =========================================================
   TOASTS
   ========================================================= */
function showToast(message, type = "success") {
  const icons = { success: "✓", info: "i", warn: "!" };
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `<span class="toast__icon" aria-hidden="true">${icons[type] || "✓"}</span><span>${escapeHTML(message)}</span>`;
  dom.toasts.appendChild(toast);
  // keep the stack short
  while (dom.toasts.children.length > 3) dom.toasts.firstElementChild.remove();

  setTimeout(() => {
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 300);
  }, 2600);
}

/* =========================================================
   EVENTS
   ========================================================= */
function bindEvents() {
  // Add to cart — works for featured + shop grids via event delegation
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest('[data-action="add"]');
    if (addBtn) addToCart(Number(addBtn.dataset.id));
  });

  // Cart item controls
  dom.cartItems.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.action === "inc") changeQty(id, 1);
    if (btn.dataset.action === "dec") changeQty(id, -1);
    if (btn.dataset.action === "remove") removeFromCart(id);
  });

  // Cart drawer
  dom.cartBtn.addEventListener("click", openCart);
  dom.cartClose.addEventListener("click", closeCart);
  dom.overlay.addEventListener("click", closeCart);
  dom.continueBtn.addEventListener("click", () => { closeCart(); document.getElementById("shop").scrollIntoView({ behavior: "smooth" }); });
  dom.emptyShopBtn.addEventListener("click", () => { closeCart(); document.getElementById("shop").scrollIntoView({ behavior: "smooth" }); });
  dom.clearCartBtn.addEventListener("click", clearCart);
  dom.checkoutBtn.addEventListener("click", openCheckout);

  // Checkout modal
  dom.modal.addEventListener("click", (e) => { if (e.target.closest("[data-close-modal]")) closeCheckout(); });
  dom.successClose.addEventListener("click", () => { closeCheckout(); document.getElementById("shop").scrollIntoView({ behavior: "smooth" }); });
  dom.form.addEventListener("submit", confirmOrder);
  [dom.custName, dom.custEmail, dom.custAddress].forEach((el) =>
    el.addEventListener("input", () => setFieldError(el, ""))
  );

  // Escape closes whatever is open
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!dom.modal.hidden) closeCheckout();
    else if (dom.drawer.classList.contains("is-open")) closeCart();
    else if (!dom.searchbar.hidden) toggleSearch(false);
  });

  // Category filtering (chips + category cards)
  dom.filterChips.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-category]");
    if (chip) setCategory(chip.dataset.category);
  });
  dom.categoryCards.addEventListener("click", (e) => {
    const card = e.target.closest("[data-category]");
    if (card) setCategory(card.dataset.category, { scroll: true });
  });

  // Sorting
  dom.sortSelect.addEventListener("change", () => { filters.sort = dom.sortSelect.value; renderShop(250); });
  dom.resetFilters.addEventListener("click", resetAllFilters);

  // Search
  dom.searchToggle.addEventListener("click", () => toggleSearch(dom.searchbar.hidden));
  let searchTimer;
  dom.searchInput.addEventListener("input", () => {
    dom.searchClear.hidden = dom.searchInput.value === "";
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { filters.search = dom.searchInput.value; renderShop(200); }, 250);
  });
  dom.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearTimeout(searchTimer);
    filters.search = dom.searchInput.value;
    renderShop(200);
    document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
  });
  dom.searchClear.addEventListener("click", () => {
    dom.searchInput.value = "";
    dom.searchClear.hidden = true;
    filters.search = "";
    renderShop(200);
    dom.searchInput.focus();
  });

  // Mobile navigation + active link highlighting
  dom.menuBtn.addEventListener("click", () => {
    const open = dom.nav.classList.toggle("is-open");
    dom.menuBtn.setAttribute("aria-expanded", String(open));
  });
  dom.nav.querySelectorAll(".nav__link").forEach((link) =>
    link.addEventListener("click", () => {
      dom.nav.classList.remove("is-open");
      dom.menuBtn.setAttribute("aria-expanded", "false");
    })
  );
  highlightNavOnScroll();

  // Keep multiple tabs in sync
  window.addEventListener("storage", (e) => {
    if (e.key === CART_KEY) { cart = loadCart(); renderCart(); updateAddButtons(); }
  });
}

function toggleSearch(show) {
  dom.searchbar.hidden = !show;
  dom.searchToggle.setAttribute("aria-expanded", String(show));
  if (show) dom.searchInput.focus();
}

function highlightNavOnScroll() {
  if (!("IntersectionObserver" in window)) return;
  const links = [...dom.nav.querySelectorAll(".nav__link")];
  const map = { home: "#home", featured: "#home", shop: "#shop", categories: "#categories", about: "#about" };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = map[entry.target.id];
      links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === target));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(map).forEach((id) => { const el = document.getElementById(id); if (el) observer.observe(el); });
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  $("year").textContent = new Date().getFullYear();
  cart = loadCart();                           // restore saved cart (all helpers are defined by now)
  renderFilterChips();
  renderCategoryCards();
  renderCart();
  bindEvents();

  // Featured products: skeleton first, then real cards
  dom.featuredGrid.innerHTML = createSkeletons(4);
  setTimeout(() => { renderFeatured(); updateAddButtons(); }, LOAD_DELAY);

  // Shop grid
  const list = getVisibleProducts();
  dom.resultCount.textContent = `${list.length} products`;
  renderGrid(dom.productGrid, list, LOAD_DELAY, updateAddButtons);
}

document.addEventListener("DOMContentLoaded", init);
