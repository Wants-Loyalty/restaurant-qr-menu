"use strict";
/* ============================================================
   Angaara — QR Menu (GitHub Pages standalone version)
   Customer Mode + Manager/Staff Mode (PIN)
   Data: localStorage + BroadcastChannel (same device, live)
         + optional Supabase REST polling (cross-device)
   ============================================================ */

const CFG = window.ANGAARA_CONFIG || {};
const SUPABASE_ON = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
const STATE_KEY = "angaara_state_v1";
const CART_KEY = "angaara_cart_v1";
const TOKEN_KEY = "angaara_customer_token";
const TABLE_KEY = "angaara_table";
const GST_RATE = 0.05;
const ORIGIN_ID = Math.random().toString(36).slice(2, 10);

/* ---------------- Seed menu (18 dishes) ---------------- */
const ADDONS = [
  { name: "Extra Cheese", price: 40 },
  { name: "Butter Upar Se", price: 30 },
  { name: "Extra Roti (2 pc)", price: 40 },
  { name: "Mint Chutney Extra", price: 20 }
];
const SPICE = ["Kam Teekha", "Medium", "Full Teekha 🌶️"];

const MENU_VERSION = 2; // bump: purana emoji menu -> original photo menu
function seedMenu() {
  // [name, price, category, veg, bestseller, spicy(0-3), description, imageKey, photo]
  const raw = [
    ["Paneer Tikka Angaara", 249, "Starters", true, true, 2, "Smoky tandoor-grilled paneer, mint chutney, onion laccha", "paneer-tikka", "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80"],
    ["Chicken Tikka", 299, "Starters", false, false, 2, "Charcoal-kissed chicken, kasundi mustard, lemon", "chicken-tikka", "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=800&q=80"],
    ["Crispy Corn Salt & Pepper", 199, "Starters", true, false, 1, "Golden crunchy corn, cracked pepper, spring onion", "crispy-corn", "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80"],
    ["Hara Bhara Kebab", 219, "Starters", true, false, 0, "Spinach, peas & potato patties, beetroot mayo", "hara-bhara-kebab", "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=800&q=80"],
    ["Butter Chicken", 349, "Main Course", false, true, 1, "Old-Delhi style creamy tomato makhani, kasuri methi", "butter-chicken", "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80"],
    ["Paneer Butter Masala", 289, "Main Course", true, true, 1, "Silky makhani gravy, fresh cream swirl, coriander", "paneer-butter-masala", "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80"],
    ["Dal Makhani", 249, "Main Course", true, false, 0, "Slow-simmered black dal, white butter, overnight tadka", "dal-makhani", "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80"],
    ["Mutton Rogan Josh", 399, "Main Course", false, false, 3, "Kashmiri chilli curry, tender mutton, garam masala", "mutton-rogan-josh", "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80"],
    ["Hyderabadi Chicken Biryani", 329, "Biryani & Rice", false, true, 3, "Dum-cooked basmati, mirchi ka salan, raita", "chicken-biryani", "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=800&q=80"],
    ["Subz Dum Biryani", 249, "Biryani & Rice", true, false, 2, "Garden vegetables layered with saffron rice, raita", "veg-biryani", "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"],
    ["Butter Naan", 60, "Breads", true, false, 0, "Pillow-soft tandoor naan, melted white butter", "butter-naan", "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80&crop=bottom"],
    ["Garlic Naan", 80, "Breads", true, true, 0, "Roasted garlic, coriander, butter glaze", "garlic-naan", "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80&crop=top"],
    ["Masala Dosa", 179, "South & Chinese", true, false, 1, "Crisp golden dosa, spiced aloo, sambar & chutneys", "masala-dosa", "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80"],
    ["Veg Hakka Noodles", 199, "South & Chinese", true, false, 1, "Wok-tossed noodles, crunchy vegetables, burnt garlic", "hakka-noodles", "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80"],
    ["Gulab Jamun (4 pc)", 120, "Desserts & Drinks", true, true, 0, "Warm khoya jamun, rose-cardamom syrup", "gulab-jamun", "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=800&q=80"],
    ["Virgin Mint Mojito", 99, "Desserts & Drinks", true, false, 0, "Mint, lime, soda — thanda aur fresh", "virgin-mojito", "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=800&q=80"],
    ["Cold Coffee", 149, "Desserts & Drinks", true, false, 0, "Blended thick, chocolate drizzle, ice-cream scoop", "cold-coffee", "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80"],
    ["Sweet Punjabi Lassi", 99, "Desserts & Drinks", true, false, 0, "Thick curd, malai top, elaichi dust", "sweet-lassi", "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=800&q=80"]
  ];
  return raw.map((r, i) => ({
    id: "dish" + (i + 1), name: r[0], price: r[1], cat: r[2],
    veg: r[3], bestseller: r[4], spicy: r[5], desc: r[6],
    imageKey: r[7], img: r[8], emoji: "🍛",
    grad: "linear-gradient(135deg,#8a3a00,#e06500)", soldOut: false
  }));
}
function dishImg(d, cls) {
  if (!d || !d.img) return "";
  return '<img class="' + (cls || "") + '" src="' + esc(d.img) + '" alt="' + esc(d.name) +
    '" loading="lazy" onerror="this.style.display=\'none\'">';
}

function defaultState() {
  return {
    menu: seedMenu(),
    menuVersion: MENU_VERSION,
    orders: [],
    serviceRequests: [],
    settings: { defaultMinutes: 20, pin: "1234", pinIsDefault: true },
    _updatedAt: 0,
    _origin: ORIGIN_ID
  };
}

/* ---------------- State load / save / sync ---------------- */
/* Purana state (emoji menu) -> original photo menu.
   Orders/bills/settings/PIN bache rehte hain; manager ki custom dishes bhi. */
function migrateState(s) {
  if (!s || (s.menuVersion || 1) >= MENU_VERSION) return false;
  const custom = (s.menu || []).filter((d) => String(d.id).startsWith("dish_"));
  s.menu = seedMenu().concat(custom);
  s.menuVersion = MENU_VERSION;
  return true;
}

let state = loadLocal() || defaultState();

function loadLocal() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !Array.isArray(s.menu) || !Array.isArray(s.orders)) return null;
    s.serviceRequests = s.serviceRequests || [];
    s._migrated = migrateState(s);
    s.settings = Object.assign({ defaultMinutes: 20, pin: "1234", pinIsDefault: true }, s.settings);
    return s;
  } catch (e) { return null; }
}

let bc = null;
try { bc = new BroadcastChannel("angaara_sync"); } catch (e) { bc = null; }
if (bc) bc.onmessage = (ev) => {
  if (ev.data && ev.data.type === "state" && ev.data.origin !== ORIGIN_ID) {
    const fresh = loadLocal();
    if (fresh) { state = fresh; renderAll(); }
  }
};
window.addEventListener("storage", (ev) => {
  if (ev.key === STATE_KEY) {
    const fresh = loadLocal();
    if (fresh && fresh._origin !== ORIGIN_ID) { state = fresh; renderAll(); }
  }
});

let pushTimer = null;
function saveState() {
  state._updatedAt = Date.now();
  state._origin = ORIGIN_ID;
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
  if (bc) bc.postMessage({ type: "state", origin: ORIGIN_ID });
  if (SUPABASE_ON) {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushToSupabase, 350);
  }
}

/* ---- Optional Supabase sync (REST, single-row app_state) ---- */
function sbHeaders(extra) {
  return Object.assign({
    "apikey": CFG.supabaseAnonKey,
    "Authorization": "Bearer " + CFG.supabaseAnonKey,
    "Content-Type": "application/json"
  }, extra || {});
}
function pushToSupabase() {
  const url = CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + (CFG.supabaseTable || "app_state");
  fetch(url, {
    method: "POST",
    headers: sbHeaders({ "Prefer": "resolution=merge-duplicates,return=minimal" }),
    body: JSON.stringify([{ id: "main", data: state, updated_at: new Date().toISOString() }])
  }).catch(() => { /* offline: local copy safe hai, agla save phir try karega */ });
}
function pullFromSupabase() {
  const url = CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + (CFG.supabaseTable || "app_state")
    + "?id=eq.main&select=data";
  fetch(url, { headers: sbHeaders() })
    .then((r) => r.ok ? r.json() : null)
    .then((rows) => {
      if (!rows || !rows.length || !rows[0].data) return;
      const remote = rows[0].data;
      if (remote._origin === ORIGIN_ID) return;
      if ((remote._updatedAt || 0) > (state._updatedAt || 0)) {
        const wasOldMenu = migrateState(remote);
        state = remote;
        try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
        renderAll();
        if (wasOldMenu) saveState(); // migrated photo menu sab devices par bhej do
      }
    })
    .catch(() => {});
}
if (SUPABASE_ON) {
  pullFromSupabase();
  setInterval(pullFromSupabase, CFG.pollMs || 3000);
}

/* ---------------- Customer identity / cart ---------------- */
let customerToken = localStorage.getItem(TOKEN_KEY);
if (!customerToken) {
  customerToken = "cust_" + Math.random().toString(36).slice(2, 12);
  localStorage.setItem(TOKEN_KEY, customerToken);
}
let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch (e) { cart = []; }
let selectedTable = parseInt(localStorage.getItem(TABLE_KEY) || "0", 10) || null;

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  updateBadges();
}

/* ---------------- UI state ---------------- */
let mode = "chooser";            // chooser | customer | pin | manager
let mgrUnlocked = false;
let mgrTab = "live";
let activeCategory = "Sab";
let billFilter = "aaj";          // aaj | kal | 7din | 30din | sab
let billSearch = "";
let modalDish = null, modalQty = 1, modalSpice = SPICE[1], modalAddons = [];
let serviceType = null;

/* ---------------- Helpers ---------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.add("hidden"), 2600);
}
function confetti() {
  const box = $("#confetti");
  const colors = ["#ff7a1a", "#ffb347", "#37d67a", "#ffc93c", "#ff5252"];
  for (let i = 0; i < 42; i++) {
    const b = document.createElement("div");
    b.className = "confetti-bit";
    b.style.left = Math.random() * 100 + "vw";
    b.style.background = colors[i % colors.length];
    b.style.animationDuration = (1.6 + Math.random() * 1.4) + "s";
    b.style.animationDelay = (Math.random() * 0.35) + "s";
    box.appendChild(b);
    setTimeout(() => b.remove(), 3600);
  }
}
function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}
function fmtDate(ts) {
  return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function isSameDay(a, b) {
  const x = new Date(a), y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
}

/* ---- Processing-time countdown (customer ko bada dikhna chahiye) ---- */
function remainingMinutes(order) {
  if (!order.acceptedAt || !order.processingMinutes) return null;
  const elapsedMin = (Date.now() - order.acceptedAt) / 60000;
  return Math.max(0, Math.ceil(order.processingMinutes - elapsedMin));
}
function countdownText(order) {
  const rem = remainingMinutes(order);
  if (rem === null) return "";
  if (rem <= 0) return "Bas kuch hi pal mein ready ho jayega ⏳";
  return "lagbhag " + rem + " minute aur";
}

/* ============================================================
   CUSTOMER VIEW
   ============================================================ */
function myOrders() {
  // Privacy: customer ko sirf apne orders (apna token) dikhte hain
  return state.orders
    .filter((o) => o.customerToken === customerToken)
    .sort((a, b) => b.createdAt - a.createdAt);
}
function activeMyOrder() {
  return myOrders().find((o) => o.status !== "paid") || null;
}

const STATUS_LABEL = {
  new: "NAYA ORDER", preparing: "BAN RAHA HAI", ready: "READY ✅",
  payment_pending: "PAYMENT PENDING", paid: "PAID · BILL"
};
const STEPS = ["Order gaya", "Accept · Ban raha", "Ready", "Payment Pending", "Paid · Bill"];
function stepIndex(status) {
  return { new: 0, preparing: 1, ready: 2, payment_pending: 3, paid: 4 }[status] ?? 0;
}
function stepsHtml(order) {
  const idx = stepIndex(order.status);
  return '<div class="steps">' + STEPS.map((s, i) =>
    '<div class="step' + (i < idx ? " done" : i === idx ? " done now" : "") + '">' + esc(s) + "</div>"
  ).join("") + "</div>";
}
function orderItemsHtml(order) {
  return order.items.map((it) => {
    const addons = it.addons && it.addons.length
      ? " <span>(+" + it.addons.map((a) => esc(a.name)).join(", ") + ")</span>" : "";
    const thumb = it.img ? '<img class="thumb-sm" src="' + esc(it.img) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : "";
    return '<span class="item-line">' + thumb + "<span>" + esc(it.name) + " × " + it.qty +
      (it.spice ? " <span>[" + esc(it.spice) + "]</span>" : "") + addons +
      " — " + money(it.lineTotal) + "</span></span>";
  }).join("");
}

/* Processing-time box — tracker ke andar bada, saaf */
function processingTimeBox(order) {
  if (order.status !== "preparing") return "";
  return '<div class="time-box" data-processing-box="' + order.id + '">' +
    '<div class="big">👨‍🍳 Khana ban raha hai!</div>' +
    '<div class="count" data-countdown="' + order.id + '">' + esc(countdownText(order)) + "</div>" +
    '<div class="sub">Manager ne processing time diya hai: <b>' + order.processingMinutes +
    " minute</b> (accept time " + fmtTime(order.acceptedAt) + ")</div></div>";
}

function renderCustomerBanner() {
  const box = $("#custBanner");
  const o = activeMyOrder();
  if (!o) { box.innerHTML = ""; return; }
  let cls = "waiting", html = "";
  if (o.status === "new") {
    html = '<div class="big">📨 Order manager ke paas gaya hai</div>' +
      '<div class="sub">Table ' + o.table + " • " + esc(o.code) +
      " — staff accept karte hi yahan processing time dikhega.</div>";
  } else if (o.status === "preparing") {
    cls = "preparing";
    html = '<div class="big">👨‍🍳 Khana ban raha hai — processing time ' + o.processingMinutes + " minute</div>" +
      '<div class="count" data-countdown="' + o.id + '">' + esc(countdownText(o)) + "</div>" +
      '<div class="sub">Table ' + o.table + " • " + esc(o.code) + " • Accept hua " + fmtTime(o.acceptedAt) + "</div>";
  } else if (o.status === "ready") {
    cls = "ready";
    html = '<div class="big">✅ Khana ready hai!</div>' +
      '<div class="sub">Table ' + o.table + " • " + esc(o.code) + " — mazze se khao, paise jaate samay dena.</div>";
  } else if (o.status === "payment_pending") {
    cls = "pending";
    html = '<div class="big">💰 Payment Pending — ' + money(o.total) + "</div>" +
      '<div class="sub">Table ' + o.table + " • " + esc(o.code) + " — nikalte samay counter par paise de dena.</div>";
  }
  box.innerHTML = '<div class="banner ' + cls + '">' + html + stepsHtml(o) + "</div>";
}

function dishCardHtml(d, i) {
  return '<article class="dish' + (d.soldOut ? " soldout" : "") + '" style="animation-delay:' + Math.min(i * 45, 400) + 'ms">' +
    '<div class="dish-visual">' +
      '<span class="vegmark">' + (d.veg ? "🟢 Veg" : "🔴 Non-veg") + "</span>" +
      (d.bestseller ? '<span class="bestmark">BESTSELLER</span>' : "") +
      dishImg(d) + "</div>" +
    '<div class="dish-body"><div class="dish-name">' + esc(d.name) +
      (d.spicy ? ' <span class="spicy">' + "🌶️".repeat(d.spicy) + "</span>" : "") + "</div>" +
      '<div class="dish-desc">' + esc(d.desc) + "</div>" +
      '<div class="dish-row"><span class="price">' + money(d.price) + "</span>" +
      (d.soldOut
        ? '<button class="add-btn" disabled>Sold Out</button>'
        : '<button class="add-btn" data-add="' + d.id + '">Add +</button>') +
      "</div></div></article>";
}

function renderMenu() {
  const q = ($("#searchInput").value || "").trim().toLowerCase();
  const vegOnly = $("#vegOnly").checked;
  const cats = ["Sab"].concat(Array.from(new Set(state.menu.map((d) => d.cat))));
  if (!cats.includes(activeCategory)) activeCategory = "Sab";
  $("#categoryChips").innerHTML = cats.map((c) =>
    '<button class="chip' + (c === activeCategory ? " active" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>"
  ).join("");

  const match = (d) =>
    (activeCategory === "Sab" || d.cat === activeCategory) &&
    (!vegOnly || d.veg) &&
    (!q || (d.name + " " + d.desc + " " + d.cat).toLowerCase().includes(q));

  const best = state.menu.filter((d) => d.bestseller && match(d));
  $("#bestsellerRail").innerHTML = best.map(dishCardHtml).join("");
  $("#bestTitle").classList.toggle("hidden", best.length === 0);
  $("#bestsellerRail").classList.toggle("hidden", best.length === 0);

  const list = state.menu.filter(match);
  $("#menuGrid").innerHTML = list.map(dishCardHtml).join("");
  $("#menuEmpty").classList.toggle("hidden", list.length > 0);
}

function renderTracker() {
  const orders = myOrders();
  const box = $("#trackerSection");
  if (!orders.length) {
    box.innerHTML = '<h3 class="section-title">📦 Mera Order</h3>' +
      '<p class="empty">Abhi koi order nahi hai. Menu se kuch tasty chuno! 😋</p>';
    return;
  }
  box.innerHTML = '<h3 class="section-title">📦 Mera Order</h3>' + orders.map((o) =>
    '<article class="order-card"><div class="order-head">' +
      '<span class="order-code">' + esc(o.code) + " • Table " + o.table + "</span>" +
      '<span class="status-pill ' + o.status + '">' + STATUS_LABEL[o.status] + "</span></div>" +
      stepsHtml(o) +
      processingTimeBox(o) +
      (o.status === "new" ? '<div class="time-box"><div class="big">📨 Order gaya hai</div>' +
        '<div class="sub">Staff accept karte hi yahan processing time (kitne minute lagega) bada-bada dikhega.</div></div>' : "") +
      (o.status === "ready" ? '<div class="time-box"><div class="big">✅ Khana ready hai!</div>' +
        '<div class="sub">Khao aaram se — paise restaurant se nikalte samay dena.</div></div>' : "") +
      (o.status === "payment_pending" ? '<div class="time-box"><div class="big">💰 Payment Pending: ' + money(o.total) + "</div>" +
        '<div class="sub">Nikalte samay counter par ye bill clear kar dena.</div></div>' : "") +
      (o.status === "paid" ? '<div class="time-box"><div class="big">🧾 Paid — dhanyavaad!</div>' +
        '<div class="sub">Bill save ho gaya hai' + (o.paidAt ? " • " + fmtDate(o.paidAt) + " " + fmtTime(o.paidAt) : "") + "</div></div>" : "") +
      '<div class="order-items">' + orderItemsHtml(o) + "</div>" +
      '<div class="order-total">Total (GST sahit): ' + money(o.total) + "</div>" +
      '<div class="order-items">Order time: ' + fmtTime(o.createdAt) + "</div>" +
    "</article>"
  ).join("");
}

function cartCount() { return cart.reduce((s, c) => s + c.qty, 0); }
function cartSubtotal() { return cart.reduce((s, c) => s + c.lineTotal, 0); }
function updateBadges() {
  const cb = $("#cartBadge"), ob = $("#orderBadge");
  const n = cartCount();
  cb.textContent = n; cb.classList.toggle("hidden", n === 0);
  const active = myOrders().filter((o) => o.status !== "paid").length;
  ob.textContent = active; ob.classList.toggle("hidden", active === 0);
  const obt = $("#orderBadgeTop");
  if (obt) { obt.textContent = active; obt.classList.toggle("hidden", active === 0); }
}

function renderCustomer() {
  renderCustomerBanner();
  renderMenu();
  renderTracker();
  updateBadges();
}

/* ---------------- Dish modal ---------------- */
function openDish(id) {
  modalDish = state.menu.find((d) => d.id === id);
  if (!modalDish || modalDish.soldOut) return;
  modalQty = 1; modalSpice = SPICE[1]; modalAddons = [];
  renderDishModal();
  $("#dishModal").classList.remove("hidden");
}
function modalUnitPrice() {
  return modalDish.price + modalAddons.reduce((s, a) => s + a.price, 0);
}
function renderDishModal() {
  const d = modalDish;
  $("#dishSheet").innerHTML =
    '<button class="close-x" data-close>✕</button>' +
    '<div class="sheet-visual">' + dishImg(d) + "</div>" +
    "<h2>" + esc(d.name) + "</h2><p class='order-items'>" + esc(d.desc) + " • " +
      (d.veg ? "🟢 Veg" : "🔴 Non-veg") + "</p>" +
    '<div class="price" style="font-size:21px">' + money(d.price) + "</div>" +
    '<div class="opt-label">🌶️ Spice level</div><div class="opt-row">' +
      SPICE.map((s) => '<button class="opt' + (s === modalSpice ? " active" : "") +
        '" data-spice="' + esc(s) + '">' + esc(s) + "</button>").join("") + "</div>" +
    '<div class="opt-label">➕ Add-ons</div>' +
      ADDONS.map((a, i) => '<label class="addon-row"><span>' + esc(a.name) + " · " + money(a.price) +
        '</span><input type="checkbox" data-addon="' + i + '"' +
        (modalAddons.some((x) => x.name === a.name) ? " checked" : "") + "></label>").join("") +
    '<div class="qty-row"><button class="qty-btn" id="qtyMinus">−</button>' +
      '<span class="qty-num">' + modalQty + '</span>' +
      '<button class="qty-btn" id="qtyPlus">+</button></div>' +
    '<button class="primary-btn" id="addToCartBtn">Cart mein daalo • ' +
      money(modalUnitPrice() * modalQty) + "</button>";

  $$("#dishSheet [data-spice]").forEach((b) => b.onclick = () => { modalSpice = b.dataset.spice; renderDishModal(); });
  $$("#dishSheet [data-addon]").forEach((c) => c.onchange = () => {
    const a = ADDONS[parseInt(c.dataset.addon, 10)];
    modalAddons = c.checked ? modalAddons.concat([a]) : modalAddons.filter((x) => x.name !== a.name);
    renderDishModal();
  });
  $("#qtyMinus").onclick = () => { modalQty = Math.max(1, modalQty - 1); renderDishModal(); };
  $("#qtyPlus").onclick = () => { modalQty = Math.min(20, modalQty + 1); renderDishModal(); };
  $("#addToCartBtn").onclick = () => {
    cart.push({
      key: uid("cart_"), dishId: d.id, name: d.name, emoji: d.emoji, img: d.img || "",
      price: d.price, qty: modalQty, spice: modalSpice,
      addons: modalAddons.slice(), lineTotal: modalUnitPrice() * modalQty
    });
    saveCart();
    flyToCart();
    closeModals();
    toast("🛒 " + d.name + " cart mein gaya!");
  };
  bindClose($("#dishSheet"));
}
function flyToCart() {
  try {
    const btn = $("#addToCartBtn"), nav = document.querySelector(".bottom-nav");
    if (!btn || !nav) return;
    const a = btn.getBoundingClientRect(), b = nav.getBoundingClientRect();
    const dot = document.createElement("div");
    dot.className = "fly-dot";
    dot.style.left = (a.left + a.width / 2 - 10) + "px";
    dot.style.top = (a.top + a.height / 2 - 10) + "px";
    document.body.appendChild(dot);
    requestAnimationFrame(() => {
      dot.style.left = (b.left + b.width * 0.82) + "px";
      dot.style.top = (b.top + 6) + "px";
      dot.style.transform = "scale(.35)";
      dot.style.opacity = ".4";
    });
    setTimeout(() => { dot.remove(); nav.classList.add("pulse"); setTimeout(() => nav.classList.remove("pulse"), 480); }, 680);
  } catch (e) {}
}
function closeModals() {
  ["#dishModal", "#cartDrawer", "#serviceModal"].forEach((s) => $(s).classList.add("hidden"));
}
function bindClose(root) {
  root.querySelectorAll("[data-close]").forEach((el) => el.onclick = closeModals);
}

/* ---------------- Cart / checkout ---------------- */
function openCart() { renderCart(); $("#cartDrawer").classList.remove("hidden"); }
function renderCart() {
  const sub = cartSubtotal(), gst = Math.round(sub * GST_RATE), total = sub + gst;
  const lines = cart.length ? cart.map((c) =>
    '<div class="cart-line"><div class="line-main">' +
      (c.img ? '<img class="thumb" src="' + esc(c.img) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : "") +
      "<div><b>" + esc(c.name) + "</b>" +
      '<div class="meta">' + esc(c.spice) +
      (c.addons.length ? " • +" + c.addons.map((a) => esc(a.name)).join(", ") : "") +
      " • " + money(c.lineTotal / c.qty) + " / plate</div></div></div>" +
      '<div style="text-align:right"><div class="mini-qty">' +
        '<button data-cart-minus="' + c.key + '">−</button><b>' + c.qty + "</b>" +
        '<button data-cart-plus="' + c.key + '">+</button></div>' +
        "<b>" + money(c.lineTotal) + "</b></div></div>"
  ).join("") : '<p class="empty">Cart khali hai. Menu se kuch chuno! 😋</p>';

  const tables = Array.from({ length: 12 }, (_, i) => i + 1).map((t) =>
    '<button class="table-btn' + (t === selectedTable ? " active" : "") + '" data-table="' + t + '">' + t + "</button>"
  ).join("");

  $("#cartSheet").innerHTML =
    '<button class="close-x" data-close>✕</button><h2>🛒 Tumhara Cart</h2>' + lines +
    (cart.length ?
      '<div class="opt-label">🪑 Khana kis table par chahiye?</div>' +
      '<div class="table-grid">' + tables + "</div>" +
      '<div class="bill-lines">' +
        '<div class="row"><span>Subtotal</span><span>' + money(sub) + "</span></div>" +
        '<div class="row"><span>GST (5%)</span><span>' + money(gst) + "</span></div>" +
        '<div class="row grand"><span>Total</span><span>' + money(total) + "</span></div></div>" +
      '<div class="pay-note">💡 <b>Abhi paise nahi dene.</b> Pehle khao, restaurant se nikalte samay counter par payment karna.</div>' +
      '<button class="primary-btn" id="placeOrderBtn"' + (selectedTable ? "" : " disabled") + ">" +
        (selectedTable ? "Order Karo → Table " + selectedTable : "Pehle table number chuno") + "</button>"
      : "");
  bindClose($("#cartSheet"));

  $$("#cartSheet [data-cart-plus]").forEach((b) => b.onclick = () => changeCartQty(b.dataset.cartPlus, 1));
  $$("#cartSheet [data-cart-minus]").forEach((b) => b.onclick = () => changeCartQty(b.dataset.cartMinus, -1));
  $$("#cartSheet [data-table]").forEach((b) => b.onclick = () => {
    selectedTable = parseInt(b.dataset.table, 10);
    localStorage.setItem(TABLE_KEY, String(selectedTable));
    renderCart();
  });
  const po = $("#placeOrderBtn");
  if (po) po.onclick = placeOrder;
}
function changeCartQty(key, delta) {
  const line = cart.find((c) => c.key === key);
  if (!line) return;
  const unit = line.lineTotal / line.qty;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter((c) => c.key !== key);
  else line.lineTotal = unit * line.qty;
  saveCart(); renderCart();
}
function placeOrder() {
  if (!cart.length || !selectedTable) return;
  const sub = cartSubtotal(), gst = Math.round(sub * GST_RATE);
  const order = {
    id: uid("ord_"),
    code: "ANG-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
    table: selectedTable,
    items: cart.map((c) => ({
      dishId: c.dishId, name: c.name, emoji: c.emoji, img: c.img || "", price: c.price,
      qty: c.qty, spice: c.spice, addons: c.addons, lineTotal: c.lineTotal
    })),
    subtotal: sub, gst: gst, total: sub + gst,
    status: "new", customerToken: customerToken,
    createdAt: Date.now(), acceptedAt: null, processingMinutes: null,
    readyAt: null, paymentPendingAt: null, paidAt: null
  };
  state.orders.push(order);
  cart = []; saveCart(); saveState();
  closeModals(); confetti();
  toast("🎉 Order gaya! " + order.code + " • Table " + order.table);
  renderAll();
  const tr = $("#trackerSection");
  if (tr) tr.scrollIntoView({ behavior: "smooth" });
}

/* ---------------- Service requests ---------------- */
const SERVICE_LABEL = { waiter: "🙋 Waiter bulao", water: "💧 Paani chahiye", bill: "🧾 Bill lao" };
function openService(type) {
  serviceType = type;
  const tables = Array.from({ length: 12 }, (_, i) => i + 1).map((t) =>
    '<button class="table-btn' + (t === selectedTable ? " active" : "") + '" data-svc-table="' + t + '">' + t + "</button>"
  ).join("");
  $("#serviceSheet").innerHTML =
    '<button class="close-x" data-close>✕</button><h2>' + SERVICE_LABEL[type] + "</h2>" +
    '<div class="opt-label">🪑 Apna table number chuno</div>' +
    '<div class="table-grid">' + tables + "</div>" +
    '<button class="primary-btn" id="svcSend" style="margin-top:14px"' + (selectedTable ? "" : " disabled") + ">" +
      (selectedTable ? "Bhejo → Table " + selectedTable : "Pehle table chuno") + "</button>";
  bindClose($("#serviceSheet"));
  $$("#serviceSheet [data-svc-table]").forEach((b) => b.onclick = () => {
    selectedTable = parseInt(b.dataset.svcTable, 10);
    localStorage.setItem(TABLE_KEY, String(selectedTable));
    openService(serviceType);
  });
  const send = $("#svcSend");
  if (send) send.onclick = () => {
    state.serviceRequests.push({
      id: uid("req_"), table: selectedTable, type: serviceType,
      status: "open", customerToken: customerToken, createdAt: Date.now()
    });
    saveState(); closeModals();
    toast("🛎️ Request bhej di — Table " + selectedTable);
    renderAll();
  };
  $("#serviceModal").classList.remove("hidden");
}

/* ============================================================
   MANAGER / STAFF VIEW
   ============================================================ */
function ordersByStatus(statuses) {
  return state.orders
    .filter((o) => statuses.includes(o.status))
    .sort((a, b) => a.createdAt - b.createdAt);
}
function renderMgrStats() {
  const now = Date.now();
  const todayPaid = state.orders.filter((o) => o.status === "paid" && o.paidAt && isSameDay(o.paidAt, now));
  const earnings = todayPaid.reduce((s, o) => s + o.total, 0);
  const live = ordersByStatus(["new", "preparing", "ready"]).length;
  const pending = ordersByStatus(["payment_pending"]);
  const pendingAmt = pending.reduce((s, o) => s + o.total, 0);
  const openReq = state.serviceRequests.filter((r) => r.status === "open").length;
  $("#mgrStats").innerHTML =
    stat(live, "🔴 Live Orders") + stat(pending.length, "💰 Payment Pending") +
    stat(money(pendingAmt), "Pending Amount") + stat(money(earnings), "🧾 Aaj ki Kamai (Paid)") +
    stat(openReq, "🛎️ Open Requests");
  function stat(n, l) {
    return '<div class="stat"><div class="num">' + n + '</div><div class="lbl">' + l + "</div></div>";
  }
  $("#liveCount").textContent = live || "";
  $("#pendingCount").textContent = pending.length || "";
  $("#reqCount").textContent = openReq || "";
  $$("#mgrTabs .chip").forEach((c) => c.classList.toggle("active", c.dataset.tab === mgrTab));
}

function mgrOrderCard(o) {
  let actions = "";
  if (o.status === "new") {
    actions = '<div class="accept-row">' +
      '<label class="mins">⏱️ Processing time ' +
        '<input type="number" min="1" max="180" value="' + state.settings.defaultMinutes +
        '" id="mins-' + o.id + '"> minute</label>' +
      '<button class="action-btn accept" data-accept="' + o.id + '">✅ Accept Karo</button></div>' +
      '<p class="settings-note">Default ' + state.settings.defaultMinutes +
      " minute hai — is order ke liye alag time chahiye to upar badal kar Accept dabao. " +
      "Customer ko ye time bada-bada dikhega, countdown ke saath.</p>";
  } else if (o.status === "preparing") {
    actions = processingTimeBox(o) +
      '<div class="accept-row"><button class="action-btn ready" data-ready="' + o.id +
      '">✅ Khana Ready — Customer ko batao</button></div>';
  } else if (o.status === "ready") {
    actions = '<div class="accept-row"><button class="action-btn pending" data-topending="' + o.id +
      '">💰 Payment Pending mein bhejo</button></div>';
  } else if (o.status === "payment_pending") {
    actions = '<div class="accept-row"><button class="action-btn paid" data-paid="' + o.id +
      '">🧾 Paid — Bill Save Karo (' + money(o.total) + ")</button></div>";
  }
  return '<article class="order-card"><div class="order-head">' +
    '<span class="order-code">🪑 Table ' + o.table + " • " + esc(o.code) + "</span>" +
    '<span class="status-pill ' + o.status + '">' + STATUS_LABEL[o.status] + "</span></div>" +
    '<div class="order-items">' + orderItemsHtml(o) + "</div>" +
    '<div class="order-total">Total: ' + money(o.total) +
    ' <span style="color:var(--muted);font-weight:600">(GST ' + money(o.gst) + " sahit)</span></div>" +
    '<div class="order-items">Order: ' + fmtTime(o.createdAt) +
    (o.acceptedAt ? " • Accept: " + fmtTime(o.acceptedAt) + " • Processing: " + o.processingMinutes + " min" : "") +
    (o.readyAt ? " • Ready: " + fmtTime(o.readyAt) : "") + "</div>" +
    actions + "</article>";
}

function renderMgrContent() {
  const box = $("#mgrContent");
  if (mgrTab === "live") {
    const list = ordersByStatus(["new", "preparing", "ready"]);
    box.innerHTML = "<h3 class='section-title'>🔴 Live Orders</h3>" +
      (list.length ? list.map(mgrOrderCard).join("")
        : '<p class="empty">Abhi koi live order nahi hai. Customer order karega to yahan "NAYA ORDER" dikhega.</p>');
  } else if (mgrTab === "pending") {
    const list = ordersByStatus(["payment_pending"]);
    box.innerHTML = "<h3 class='section-title'>💰 Payment Pending</h3>" +
      '<p class="settings-note">Khana ho gaya, customer nikalte samay paise dega. Paise milte hi Paid dabao — bill save ho jayega.</p>' +
      (list.length ? list.map(mgrOrderCard).join("")
        : '<p class="empty">Koi payment pending nahi hai.</p>');
  } else if (mgrTab === "bills") {
    box.innerHTML = billsHtml();
    bindBills();
  } else if (mgrTab === "requests") {
    const list = state.serviceRequests.slice().sort((a, b) => b.createdAt - a.createdAt);
    box.innerHTML = "<h3 class='section-title'>🛎️ Service Requests</h3>" +
      (list.length ? list.map((r) =>
        '<div class="req-card"><div><b>' + SERVICE_LABEL[r.type] + " — Table " + r.table + "</b>" +
        '<div class="when">' + fmtDate(r.createdAt) + " " + fmtTime(r.createdAt) +
        (r.status === "done" ? " • ✅ Ho gaya" : " • ⏳ Pending") + "</div></div>" +
        (r.status === "open"
          ? '<button class="done-btn" data-req-done="' + r.id + '">Ho gaya ✓</button>' : "") +
        "</div>").join("")
        : '<p class="empty">Koi request nahi aayi.</p>');
  } else if (mgrTab === "menu") {
    box.innerHTML = menuManageHtml();
    bindMenuManage();
  } else if (mgrTab === "settings") {
    box.innerHTML = settingsHtml();
    bindSettings();
  }
  bindMgrActions(box);
}

function bindMgrActions(box) {
  box.querySelectorAll("[data-accept]").forEach((b) => b.onclick = () => {
    const o = state.orders.find((x) => x.id === b.dataset.accept);
    if (!o || o.status !== "new") return;
    const input = document.getElementById("mins-" + o.id);
    let mins = parseInt(input && input.value, 10);
    if (!mins || mins < 1) mins = state.settings.defaultMinutes;
    mins = Math.min(180, mins);
    o.status = "preparing";
    o.acceptedAt = Date.now();
    o.processingMinutes = mins;   // <-- customer ko yahi time dikhta hai
    saveState(); renderAll();
    toast("✅ Accept ho gaya — customer ko " + mins + " minute dikh raha hai");
  });
  box.querySelectorAll("[data-ready]").forEach((b) => b.onclick = () => {
    const o = state.orders.find((x) => x.id === b.dataset.ready);
    if (!o || o.status !== "preparing") return;
    o.status = "ready"; o.readyAt = Date.now();
    saveState(); renderAll();
    toast("✅ Customer ko Ready ka signal gaya");
  });
  box.querySelectorAll("[data-topending]").forEach((b) => b.onclick = () => {
    const o = state.orders.find((x) => x.id === b.dataset.topending);
    if (!o || o.status !== "ready") return;
    o.status = "payment_pending"; o.paymentPendingAt = Date.now();
    saveState(); renderAll();
    toast("💰 Order Payment Pending mein gaya");
  });
  box.querySelectorAll("[data-paid]").forEach((b) => b.onclick = () => {
    const o = state.orders.find((x) => x.id === b.dataset.paid);
    if (!o || o.status !== "payment_pending") return;
    o.status = "paid"; o.paidAt = Date.now();
    saveState(); renderAll();
    toast("🧾 Paid! Bill Bills Record mein save ho gaya");
  });
  box.querySelectorAll("[data-req-done]").forEach((b) => b.onclick = () => {
    const r = state.serviceRequests.find((x) => x.id === b.dataset.reqDone);
    if (r) { r.status = "done"; saveState(); renderAll(); }
  });
}

/* ---- Bills record ---- */
function billsHtml() {
  const now = Date.now(), day = 86400000;
  const inRange = (ts) => {
    if (billFilter === "aaj") return isSameDay(ts, now);
    if (billFilter === "kal") return isSameDay(ts, now - day);
    if (billFilter === "7din") return ts >= now - 7 * day;
    if (billFilter === "30din") return ts >= now - 30 * day;
    return true;
  };
  const q = billSearch.trim().toLowerCase();
  const bills = state.orders
    .filter((o) => o.status === "paid" && o.paidAt && inRange(o.paidAt))
    .filter((o) => !q || (o.code + " table " + o.table + " " +
      o.items.map((i) => i.name).join(" ")).toLowerCase().includes(q))
    .sort((a, b) => b.paidAt - a.paidAt);
  const total = bills.reduce((s, o) => s + o.total, 0);
  const filters = [["aaj", "Aaj"], ["kal", "Kal"], ["7din", "7 din"], ["30din", "30 din"], ["sab", "Sab"]];
  return "<h3 class='section-title'>🧾 Bills Record</h3>" +
    '<div class="bill-filters">' + filters.map(([v, l]) =>
      '<button class="chip' + (billFilter === v ? " active" : "") + '" data-bill-filter="' + v + '">' + l + "</button>"
    ).join("") + "</div>" +
    '<input class="bill-search" id="billSearch" placeholder="🔍 Bill search karo — code, table ya dish…" value="' + esc(billSearch) + '">' +
    '<div class="daily-total">💰 Is period ka total: ' + money(total) + " • " + bills.length + " bill</div>" +
    (bills.length ? bills.map((o) =>
      '<article class="order-card"><div class="order-head">' +
        '<span class="order-code">🧾 ' + esc(o.code) + " • Table " + o.table + "</span>" +
        '<span class="status-pill paid">PAID</span></div>' +
        '<div class="order-items">' + orderItemsHtml(o) + "</div>" +
        '<div class="order-total">Total: ' + money(o.total) + "</div>" +
        '<div class="order-items">' + fmtDate(o.paidAt) + " • " + fmtTime(o.paidAt) + "</div></article>"
    ).join("") : '<p class="empty">Is period mein koi bill nahi hai.</p>');
}
function bindBills() {
  $$("#mgrContent [data-bill-filter]").forEach((b) => b.onclick = () => {
    billFilter = b.dataset.billFilter; renderMgrContent();
  });
  const s = $("#billSearch");
  if (s) s.oninput = () => {
    billSearch = s.value;
    const pos = s.selectionStart;
    renderMgrContent();
    const ns = $("#billSearch");
    if (ns) { ns.focus(); ns.setSelectionRange(pos, pos); }
  };
}

/* ---- Menu manage ---- */
function menuManageHtml() {
  return "<h3 class='section-title'>📋 Menu Manage</h3>" +
    '<div class="form-box"><h3>➕ Nayi dish add karo</h3>' +
      '<input id="newDishName" placeholder="Dish ka naam (e.g. Veg Kolhapuri)">' +
      '<div class="form-grid"><input id="newDishPrice" type="number" min="1" placeholder="Price ₹">' +
      '<input id="newDishImg" placeholder="Photo URL (optional)"></div>' +
      '<div class="form-grid"><input id="newDishCat" placeholder="Category (Main Course)">' +
      '<select id="newDishVeg"><option value="veg">🟢 Veg</option><option value="nonveg">🔴 Non-veg</option></select></div>' +
      '<input id="newDishDesc" placeholder="Chhoti si description">' +
      '<button class="primary-btn" id="addDishBtn">Dish Add Karo</button></div>' +
    state.menu.map((d) =>
      '<div class="menu-edit-row"><span class="em">' + dishImg(d) + '</span>' +
        '<div class="grow"><b>' + esc(d.name) + "</b>" +
        '<div class="order-items" style="margin:0">' + esc(d.cat) + " • " + (d.veg ? "🟢 Veg" : "🔴 Non-veg") +
        (d.soldOut ? " • <b style='color:var(--red)'>SOLD OUT</b>" : "") + "</div></div>" +
        '<input type="number" min="1" value="' + d.price + '" data-price="' + d.id + '" title="Price ₹">' +
        '<label class="switch" title="Sold out"><input type="checkbox" data-soldout="' + d.id + '"' +
          (d.soldOut ? " checked" : "") + "><i></i></label></div>"
    ).join("") +
    '<p class="settings-note">Price badalte hi customer menu mein naya price dikhega. Switch ON = dish Sold Out.</p>';
}
function bindMenuManage() {
  $$("#mgrContent [data-price]").forEach((inp) => inp.onchange = () => {
    const d = state.menu.find((x) => x.id === inp.dataset.price);
    const v = parseInt(inp.value, 10);
    if (d && v > 0) { d.price = v; saveState(); renderAll(); toast("💰 " + d.name + " ka price " + money(v) + " ho gaya"); }
  });
  $$("#mgrContent [data-soldout]").forEach((c) => c.onchange = () => {
    const d = state.menu.find((x) => x.id === c.dataset.soldout);
    if (d) {
      d.soldOut = c.checked; saveState(); renderAll();
      toast(c.checked ? "🚫 " + d.name + " Sold Out" : "✅ " + d.name + " wapas available");
    }
  });
  const add = $("#addDishBtn");
  if (add) add.onclick = () => {
    const name = $("#newDishName").value.trim();
    const price = parseInt($("#newDishPrice").value, 10);
    if (!name || !price) { toast("Dish ka naam aur price zaroor daalo"); return; }
    state.menu.push({
      id: uid("dish_"), name: name, price: price,
      emoji: "🍛", img: $("#newDishImg").value.trim() || "", spicy: 0, imageKey: "custom",
      cat: $("#newDishCat").value.trim() || "Main Course",
      veg: $("#newDishVeg").value === "veg",
      desc: $("#newDishDesc").value.trim() || "Chef special",
      bestseller: false, soldOut: false,
      grad: "linear-gradient(135deg,#8a3a00,#e06500)"
    });
    saveState(); renderAll();
    toast("➕ " + name + " menu mein add ho gayi");
  };
}

/* ---- Settings ---- */
function settingsHtml() {
  return "<h3 class='section-title'>⚙️ Settings</h3>" +
    '<div class="form-box"><h3>⏱️ Default processing time</h3>' +
      '<p class="settings-note">Har naye order ko Accept karte samay ye time pehle se bhara milega. ' +
      "Kisi khaas order ke liye Accept karte samay alag time bhi daal sakte ho.</p>" +
      '<input id="defaultMins" type="number" min="1" max="180" value="' + state.settings.defaultMinutes + '">' +
      '<button class="primary-btn" id="saveDefaultMins">Default Time Save Karo</button></div>' +
    '<div class="form-box"><h3>🔒 Manager PIN badlo</h3>' +
      (state.settings.pinIsDefault
        ? '<p class="settings-note">⚠️ Abhi demo PIN chal raha hai. Asal restaurant mein lagane se pehle PIN zaroor badal lena.</p>' : "") +
      '<input id="newPin" type="password" inputmode="numeric" maxlength="8" placeholder="Naya PIN (4-8 digit)">' +
      '<input id="newPin2" type="password" inputmode="numeric" maxlength="8" placeholder="Naya PIN dobara">' +
      '<button class="primary-btn" id="savePin">PIN Badal Do</button></div>' +
    '<div class="form-box"><h3>🔄 Demo data reset</h3>' +
      '<p class="settings-note">Saare orders, bills aur requests saaf ho jayenge, menu sample wala wapas aa jayega.</p>' +
      '<button class="primary-btn" id="resetDemo" style="background:linear-gradient(135deg,#c0392b,#922b21)">Reset Karo</button></div>' +
    '<p class="settings-note">' + (SUPABASE_ON
      ? "🌐 Supabase sync ON hai — customer aur manager alag mobile par bhi live sync honge."
      : "📱 Abhi same-device demo mode hai — Customer aur Manager ek hi device ke alag tabs mein sync honge. " +
        "Alag mobile ke liye README dekh kar Supabase jodo.") + "</p>";
}
function bindSettings() {
  $("#saveDefaultMins").onclick = () => {
    const v = parseInt($("#defaultMins").value, 10);
    if (v >= 1 && v <= 180) {
      state.settings.defaultMinutes = v; saveState(); renderAll();
      toast("⏱️ Default processing time " + v + " minute set ho gaya");
    } else toast("1 se 180 ke beech ka time daalo");
  };
  $("#savePin").onclick = () => {
    const a = $("#newPin").value.trim(), b = $("#newPin2").value.trim();
    if (!/^\d{4,8}$/.test(a)) { toast("PIN 4-8 digit ka hona chahiye"); return; }
    if (a !== b) { toast("Dono PIN match nahi kar rahe"); return; }
    state.settings.pin = a; state.settings.pinIsDefault = false;
    saveState(); renderAll();
    toast("🔒 PIN badal gaya — naya PIN yaad rakhna!");
  };
  $("#resetDemo").onclick = () => {
    if (!confirm("Pakka reset karna hai? Saare orders aur bills saaf ho jayenge.")) return;
    const keepPin = state.settings;
    state = defaultState();
    state.settings = keepPin;
    saveState(); renderAll();
    toast("🔄 Demo reset ho gaya");
  };
}

function renderManager() {
  renderMgrStats();
  renderMgrContent();
}

/* ============================================================
   MODE SWITCHING + EVENTS + INIT
   ============================================================ */
function showMode(next) {
  mode = next;
  $("#modeChooser").classList.toggle("hidden", next !== "chooser");
  $("#customerView").classList.toggle("hidden", next !== "customer");
  $("#pinGate").classList.toggle("hidden", next !== "pin");
  $("#managerView").classList.toggle("hidden", next !== "manager");
  if (next === "pin") {
    $("#pinHint").textContent = state.settings.pinIsDefault
      ? "Demo PIN: 1234 (manager andar jaakar badal sakta hai)" : "";
    $("#pinError").classList.add("hidden");
    $("#pinInput").value = "";
    setTimeout(() => $("#pinInput").focus(), 60);
  }
  window.scrollTo({ top: 0 });
  renderAll();
}

function renderAll() {
  $("#syncNote").textContent = SUPABASE_ON
    ? "🌐 Live sync ON — customer aur manager alag mobile par bhi chalega."
    : "📱 Demo mode: dono mode ek hi device ke alag tabs mein live sync honge. Alag mobile ke liye Supabase jodo (README dekho).";
  if (mode === "customer") renderCustomer();
  if (mode === "manager" && mgrUnlocked) renderManager();
}

/* Countdown ticker: har second customer ka remaining time update */
setInterval(() => {
  document.querySelectorAll("[data-countdown]").forEach((el) => {
    const o = state.orders.find((x) => x.id === el.dataset.countdown);
    if (o && o.status === "preparing") el.textContent = countdownText(o);
  });
}, 1000);
/* Halka refresh: status badla ho to banner/tracker khud update ho */
setInterval(() => { if (mode === "customer") { renderCustomerBanner(); updateBadges(); } }, 5000);

function bindEvents() {
  $("#chooseCustomer").onclick = () => showMode("customer");
  $("#chooseManager").onclick = () => showMode(mgrUnlocked ? "manager" : "pin");
  $("#custSwitchMode").onclick = () => showMode("chooser");
  $("#pinBack").onclick = () => showMode("chooser");
  $("#mgrSwitchMode").onclick = () => showMode("chooser");
  $("#mgrLock").onclick = () => { mgrUnlocked = false; showMode("chooser"); toast("🔒 Manager mode lock ho gaya"); };

  const tryPin = () => {
    if ($("#pinInput").value.trim() === String(state.settings.pin)) {
      mgrUnlocked = true;
      showMode("manager");
      toast("👨‍🍳 Manager mode khul gaya");
    } else {
      $("#pinError").classList.remove("hidden");
      $("#pinInput").value = "";
    }
  };
  $("#pinSubmit").onclick = tryPin;
  $("#pinInput").addEventListener("keydown", (e) => { if (e.key === "Enter") tryPin(); });

  $("#searchInput").addEventListener("input", renderMenu);
  $("#vegOnly").addEventListener("change", renderMenu);
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { openDish(add.dataset.add); return; }
    const cat = e.target.closest("[data-cat]");
    if (cat) { activeCategory = cat.dataset.cat; renderMenu(); return; }
    const svc = e.target.closest("[data-service]");
    if (svc) { openService(svc.dataset.service); return; }
    const backdrop = e.target.closest(".modal-backdrop");
    if (backdrop) closeModals();
  });

  $$(".bottom-nav button, .top-tabs button").forEach((b) => b.onclick = () => {
    $$(".bottom-nav button, .top-tabs button").forEach((x) => x.classList.toggle("active", x.dataset.nav === b.dataset.nav));
    if (b.dataset.nav === "cart") openCart();
    else if (b.dataset.nav === "orders") $("#trackerSection").scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $$("#mgrTabs .chip").forEach((c) => c.onclick = () => { mgrTab = c.dataset.tab; renderManager(); });
}

bindEvents();
showMode("chooser");
if (state._migrated) { delete state._migrated; saveState(); }
