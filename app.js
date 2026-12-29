"use strict";
/* ============================================================
   Angaara — QR Menu (GitHub Pages, final design faithful port)
   Customer Mode + Manager/Staff Mode (PIN)
   Data: localStorage + BroadcastChannel (same device, live)
         + Supabase REST polling (cross-device, config.js)
   ============================================================ */

const CFG = window.ANGAARA_CONFIG || {};
const SUPABASE_ON = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
const STATE_KEY = "angaara_state_v1";
const CART_KEY = "angaara_cart_v1";
const TOKEN_KEY = "angaara_customer_token";
const TABLE_KEY = "angaara_table";
const GST_RATE = 0.05;
const ORIGIN_ID = Math.random().toString(36).slice(2, 10);
const HERO_IMG = "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1200&q=80";

/* ---------------- Lucide-style inline SVG icons ---------------- */
const ICON_PATHS = {
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879l-3.736-3.638a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  chef: '<path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><line x1="6" x2="18" y1="17" y2="17"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  package: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6"/><path d="M9 16h4"/>',
  indianRupee: '<path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  volumeX: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
  soup: '<path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 12h14"/><path d="M19.5 12a7.5 7.5 0 0 0-15 0"/><path d="M9 3c0 2-2 2-2 4M14 3c0 2-2 2-2 4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  key: '<path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/>'
};
function icon(name, cls) {
  return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (ICON_PATHS[name] || "") + "</svg>";
}

/* ---------------- Seed menu (exact 18 dishes) ---------------- */
const ADDONS = [
  { name: "Extra Cheese", price: 40 },
  { name: "Extra Butter", price: 30 },
  { name: "Extra Gravy", price: 50 },
  { name: "Jain Preparation", price: 0 },
  { name: "Less Oil", price: 0 }
];
const SPICE = ["Kam Teekha", "Medium", "Full Teekha 🔥"];
const MENU_VERSION = 4;

function seedMenu() {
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
    ["Butter Naan", 60, "Breads", true, false, 0, "Pillow-soft tandoor naan, melted white butter", "butter-naan", "https://commons.wikimedia.org/wiki/Special:FilePath/Butter%20naan%202.jpg?width=800"],
    ["Garlic Naan", 80, "Breads", true, true, 0, "Roasted garlic, coriander, butter glaze", "garlic-naan", "https://commons.wikimedia.org/wiki/Special:FilePath/Adraki%20Naan%20(Garlic%20Naan).JPG?width=800"],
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

/* ---------------- State load / save / sync (merge-safe) ----------------
   Claude review fix: whole-row overwrite se order gayab ho sakta tha.
   Ab: pehle pull, phir merge-on-write, retry, honest sync status. */
const STATUS_RANK = { new: 0, cancelled: 1, preparing: 2, ready: 3, payment_pending: 4, paid: 5 };
function num(v, d) { const n = Number(v); return Number.isFinite(n) ? n : (d || 0); }
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function safeId(v, fallback) {
  const id = String(v == null ? "" : v).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  return id || fallback;
}
function sanitizeState(s) {
  if (!s || typeof s !== "object") return null;
  if (!Array.isArray(s.menu) || !Array.isArray(s.orders)) return null;
  s.menu = s.menu.filter((d) => d && typeof d === "object").map((d, i) => ({
    id: safeId(d.id, "dish_custom_" + i),
    name: String(d.name || "Dish").slice(0, 120),
    price: Math.max(0, Math.round(num(d.price, 0))),
    cat: String(d.cat || "Main Course").slice(0, 60),
    veg: !!d.veg, bestseller: !!d.bestseller,
    spicy: clamp(Math.round(num(d.spicy, 0)), 0, 3),
    desc: String(d.desc || "").slice(0, 300),
    imageKey: safeId(d.imageKey, "custom"),
    img: typeof d.img === "string" && /^https:\/\//.test(d.img) ? d.img : "",
    emoji: "🍛", grad: "linear-gradient(135deg,#8a3a00,#e06500)",
    soldOut: !!d.soldOut
  }));
  s.orders = s.orders.filter((o) => o && typeof o === "object").map((o, i) => {
    const status = Object.prototype.hasOwnProperty.call(STATUS_RANK, o.status) ? o.status : "cancelled";
    const items = Array.isArray(o.items) ? o.items.filter((it) => it && typeof it === "object").map((it) => ({
      dishId: safeId(it.dishId, ""), name: String(it.name || "Item").slice(0, 120),
      emoji: "🍛", img: typeof it.img === "string" && /^https:\/\//.test(it.img) ? it.img : "",
      price: Math.max(0, num(it.price, 0)), qty: clamp(Math.round(num(it.qty, 1)), 1, 99),
      spice: typeof it.spice === "string" ? it.spice.slice(0, 40) : "",
      addons: Array.isArray(it.addons) ? it.addons.filter((a) => a && a.name).map((a) => ({
        name: String(a.name).slice(0, 60), price: Math.max(0, num(a.price, 0))
      })) : [],
      note: String(it.note || "").slice(0, 200),
      lineTotal: Math.max(0, num(it.lineTotal, 0))
    })) : [];
    return {
      id: safeId(o.id, "ord_restored_" + i),
      code: String(o.code || "").slice(0, 24),
      table: clamp(Math.round(num(o.table, 1)), 1, 12),
      customerName: String(o.customerName || "").slice(0, 80),
      note: String(o.note || "").slice(0, 300),
      items: items,
      subtotal: Math.max(0, num(o.subtotal, 0)),
      gst: Math.max(0, num(o.gst, 0)),
      cgst: Math.max(0, num(o.cgst, Math.round(num(o.gst, 0) / 2))),
      sgst: Math.max(0, num(o.sgst, num(o.gst, 0) - Math.round(num(o.gst, 0) / 2))),
      total: Math.max(0, num(o.total, 0)),
      status: status,
      customerToken: String(o.customerToken || "").slice(0, 64),
      createdAt: num(o.createdAt, Date.now()),
      acceptedAt: o.acceptedAt ? num(o.acceptedAt, null) : null,
      processingMinutes: o.processingMinutes ? clamp(Math.round(num(o.processingMinutes, 0)), 1, 180) : null,
      etaAt: o.etaAt ? num(o.etaAt, null) : null,
      readyAt: o.readyAt ? num(o.readyAt, null) : null,
      paymentPendingAt: o.paymentPendingAt ? num(o.paymentPendingAt, null) : null,
      paidAt: o.paidAt ? num(o.paidAt, null) : null,
      updatedAt: num(o.updatedAt, num(o.createdAt, 0))
    };
  });
  s.serviceRequests = (Array.isArray(s.serviceRequests) ? s.serviceRequests : [])
    .filter((r) => r && typeof r === "object" && ["waiter", "water", "tissues", "chutney", "bill"].includes(r.type))
    .map((r, i) => ({
      id: safeId(r.id, "req_restored_" + i),
      table: clamp(Math.round(num(r.table, 1)), 1, 12),
      type: r.type, label: String(r.label || "").slice(0, 60), status: r.status === "done" ? "done" : "open",
      customerToken: String(r.customerToken || "").slice(0, 64),
      createdAt: num(r.createdAt, Date.now()),
      updatedAt: num(r.updatedAt, num(r.createdAt, 0))
    }));
  s.settings = Object.assign({ defaultMinutes: 20, pin: "1234", pinIsDefault: true }, s.settings || {});
  s.settings.defaultMinutes = clamp(Math.round(num(s.settings.defaultMinutes, 20)), 1, 180);
  s.settings.pin = String(s.settings.pin || "1234").slice(0, 8);
  s.settings.pinIsDefault = !!s.settings.pinIsDefault;
  s.menuVersion = Math.round(num(s.menuVersion, 1));
  s._updatedAt = num(s._updatedAt, 0);
  s._menuUpdatedAt = num(s._menuUpdatedAt, 0);
  s._settingsUpdatedAt = num(s._settingsUpdatedAt, 0);
  s._resetAt = num(s._resetAt, 0);
  return s;
}
function defaultState() {
  return {
    menu: seedMenu(), menuVersion: MENU_VERSION,
    orders: [], serviceRequests: [],
    settings: { defaultMinutes: 20, pin: "1234", pinIsDefault: true },
    _updatedAt: 0, _menuUpdatedAt: 0, _settingsUpdatedAt: 0, _resetAt: 0,
    _origin: ORIGIN_ID
  };
}
function migrateState(s) {
  if (!s || (s.menuVersion || 1) >= MENU_VERSION) return false;
  const custom = (s.menu || []).filter((d) => String(d.id).startsWith("dish_"));
  s.menu = seedMenu().concat(custom);
  s.menuVersion = MENU_VERSION;
  s._menuUpdatedAt = Date.now();
  return true;
}
function loadLocal() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const s = sanitizeState(JSON.parse(raw));
    if (!s) return null;
    s._migrated = migrateState(s);
    return s;
  } catch (e) { return null; }
}
let state = loadLocal() || defaultState();

/* Merge: orders/requests union by id — stale phone kabhi order delete nahi karega */
function pickOrder(a, b) {
  if (!a) return b;
  if (!b) return a;
  const ra = STATUS_RANK[a.status] || 0, rb = STATUS_RANK[b.status] || 0;
  if (ra !== rb) return ra > rb ? a : b;
  return (a.updatedAt || 0) >= (b.updatedAt || 0) ? a : b;
}
function mergeStates(local, remote) {
  local = sanitizeState(JSON.parse(JSON.stringify(local))) || defaultState();
  remote = sanitizeState(JSON.parse(JSON.stringify(remote))) || defaultState();
  const resetAt = Math.max(local._resetAt || 0, remote._resetAt || 0);
  const byId = {};
  remote.orders.concat(local.orders).forEach((o) => {
    if (resetAt && (o.createdAt || 0) < resetAt) return;
    byId[o.id] = pickOrder(byId[o.id], o);
  });
  const reqById = {};
  remote.serviceRequests.concat(local.serviceRequests).forEach((r) => {
    if (resetAt && (r.createdAt || 0) < resetAt) return;
    const prev = reqById[r.id];
    if (!prev) { reqById[r.id] = r; return; }
    if (prev.status !== r.status) reqById[r.id] = prev.status === "done" ? prev : r;
    else reqById[r.id] = (prev.updatedAt || 0) >= (r.updatedAt || 0) ? prev : r;
  });
  const localMenuNewer = (local.menuVersion || 0) > (remote.menuVersion || 0) ||
    (local._menuUpdatedAt || 0) > (remote._menuUpdatedAt || 0);
  const localSettingsNewer = (local._settingsUpdatedAt || 0) > (remote._settingsUpdatedAt || 0);
  const merged = {
    menu: localMenuNewer ? local.menu : remote.menu,
    menuVersion: Math.max(local.menuVersion || 0, remote.menuVersion || 0, MENU_VERSION),
    orders: Object.values(byId).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)),
    serviceRequests: Object.values(reqById).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)),
    settings: localSettingsNewer ? local.settings : remote.settings,
    _updatedAt: Math.max(local._updatedAt || 0, remote._updatedAt || 0),
    _menuUpdatedAt: Math.max(local._menuUpdatedAt || 0, remote._menuUpdatedAt || 0),
    _settingsUpdatedAt: Math.max(local._settingsUpdatedAt || 0, remote._settingsUpdatedAt || 0),
    _resetAt: resetAt,
    _origin: ORIGIN_ID
  };
  migrateState(merged);
  return sanitizeState(merged);
}
function statesDiffer(a, b) {
  const strip = (s) => {
    const c = Object.assign({}, s);
    delete c._origin; delete c._migrated;
    return JSON.stringify(c);
  };
  return strip(a) !== strip(b);
}

/* Sync status + retry machinery */
let firstPullDone = !SUPABASE_ON;
let pendingPush = false;
let pushInFlight = false;
let pullInFlight = false;
let stateVersion = 0;
let syncStatus = SUPABASE_ON ? "sending" : "local"; // offline | sending | synced | local
let knownOrderIds = new Set(state.orders.map((o) => o.id));
function syncStatusText() {
  if (!SUPABASE_ON) return "Demo mode: ek hi device ke tabs mein sync";
  if (syncStatus === "offline" || (typeof navigator !== "undefined" && navigator.onLine === false)) return "Offline — order phone mein save hai, net aate hi bhej denge";
  if (syncStatus === "sending" || pendingPush || !firstPullDone) return "Bhej rahe hain…";
  return "✓ Synced";
}
function updateSyncUi() {
  document.querySelectorAll("[data-sync-status]").forEach((el) => {
    el.textContent = syncStatusText();
    el.classList.toggle("sync-offline", syncStatus === "offline");
    el.classList.toggle("sync-ok", syncStatus === "synced" && !pendingPush);
  });
}
function setSyncStatus(next) {
  syncStatus = next;
  updateSyncUi();
}

let bc = null;
try { bc = new BroadcastChannel("angaara_sync"); } catch (e) { bc = null; }
function adoptMerged(remote, source) {
  const beforeIds = new Set(state.orders.map((o) => o.id));
  const merged = mergeStates(state, remote);
  const changed = statesDiffer(merged, state);
  const differsFromRemote = statesDiffer(merged, remote);
  state = merged;
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
  state.orders.forEach((o) => {
    const prev = knownOrderStatuses[o.id];
    if (prev && prev !== o.status && o.customerToken === customerToken && mode === "customer") {
      if (o.status === "ready" && typeof playChime === "function") playChime("ready");
      if (o.status === "paid" && typeof playChime === "function") playChime("paid");
    }
    knownOrderStatuses[o.id] = o.status;
  });
  const newOrders = state.orders.filter((o) => o.status === "new" && !beforeIds.has(o.id) && !knownOrderIds.has(o.id));
  state.orders.forEach((o) => knownOrderIds.add(o.id));
  if (newOrders.length && typeof onNewOrdersArrived === "function") onNewOrdersArrived(newOrders);
  if (changed && typeof renderAll === "function") renderAll();
  return { changed: changed, differsFromRemote: differsFromRemote };
}
if (bc) bc.onmessage = (ev) => {
  if (ev.data && ev.data.type === "state" && ev.data.origin !== ORIGIN_ID) {
    const fresh = loadLocal();
    if (fresh) adoptMerged(fresh, "bc");
  }
};
window.addEventListener("storage", (ev) => {
  if (ev.key === STATE_KEY) {
    const fresh = loadLocal();
    if (fresh && fresh._origin !== ORIGIN_ID) adoptMerged(fresh, "storage");
  }
});

let pushTimer = null, retryTimer = null;
function schedulePush(delay) {
  if (!SUPABASE_ON) return;
  pendingPush = true;
  setSyncStatus(navigator.onLine === false ? "offline" : "sending");
  clearTimeout(pushTimer);
  pushTimer = setTimeout(pushToSupabase, delay == null ? 350 : delay);
}
function saveState(opts) {
  opts = opts || {};
  const now = Date.now();
  if (opts.menu) state._menuUpdatedAt = now;
  if (opts.settings) state._settingsUpdatedAt = now;
  state._updatedAt = now;
  state._origin = ORIGIN_ID;
  stateVersion++;
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
  if (bc) bc.postMessage({ type: "state", origin: ORIGIN_ID });
  if (SUPABASE_ON) schedulePush();
}
function sbHeaders(extra) {
  return Object.assign({
    "apikey": CFG.supabaseAnonKey,
    "Authorization": "Bearer " + CFG.supabaseAnonKey,
    "Content-Type": "application/json"
  }, extra || {});
}
function sbUrl() {
  return CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + (CFG.supabaseTable || "app_state");
}
function fetchWithTimeout(url, options) {
  options = options || {};
  if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) {
    options.signal = AbortSignal.timeout(8000);
    return fetch(url, options);
  }
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  options.signal = ctrl.signal;
  return fetch(url, options).finally(() => clearTimeout(t));
}
function fetchRemoteState() {
  return fetchWithTimeout(sbUrl() + "?id=eq.main&select=data", { headers: sbHeaders() })
    .then((r) => {
      if (!r.ok) throw new Error("pull " + r.status);
      return r.json();
    })
    .then((rows) => {
      if (!rows || !rows.length || !rows[0].data) return null;
      return sanitizeState(rows[0].data);
    });
}
function pullFromSupabase() {
  if (!SUPABASE_ON || pullInFlight) return Promise.resolve(false);
  pullInFlight = true;
  return fetchRemoteState()
    .then((remote) => {
      const wasFirst = !firstPullDone;
      firstPullDone = true;
      if (remote) {
        const res = adoptMerged(remote, "pull");
        if (res.differsFromRemote || pendingPush) schedulePush(60);
        else if (!pendingPush) setSyncStatus("synced");
      } else if (pendingPush || wasFirst) {
        schedulePush(60);
      } else {
        setSyncStatus("synced");
      }
      return true;
    })
    .catch(() => {
      setSyncStatus("offline");
      clearTimeout(retryTimer);
      retryTimer = setTimeout(() => { pullFromSupabase(); if (pendingPush) pushToSupabase(); }, 5000);
      return false;
    })
    .finally(() => { pullInFlight = false; });
}
function pushToSupabase() {
  if (!SUPABASE_ON || pushInFlight) return Promise.resolve(false);
  if (!firstPullDone) {
    /* Pehla pull complete hue bina kabhi write nahi — naya phone purana data nahi udayega */
    pendingPush = true;
    setSyncStatus("sending");
    return pullFromSupabase().then(() => pendingPush ? pushToSupabase() : true);
  }
  pushInFlight = true;
  const versionAtStart = stateVersion;
  setSyncStatus(navigator.onLine === false ? "offline" : "sending");
  return fetchRemoteState()
    .then((remote) => {
      if (remote) adoptMerged(remote, "push-merge");
      state._origin = ORIGIN_ID;
      return fetchWithTimeout(sbUrl(), {
        method: "POST",
        headers: sbHeaders({ "Prefer": "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify([{ id: "main", data: state, updated_at: new Date().toISOString() }])
      });
    })
    .then((r) => {
      if (!r.ok) throw new Error("push " + r.status);
      if (stateVersion === versionAtStart) {
        pendingPush = false;
        setSyncStatus("synced");
      } else {
        schedulePush(120);
      }
      return true;
    })
    .catch(() => {
      pendingPush = true;
      setSyncStatus("offline");
      clearTimeout(retryTimer);
      retryTimer = setTimeout(pushToSupabase, 5000);
      return false;
    })
    .finally(() => { pushInFlight = false; updateSyncUi(); });
}
if (SUPABASE_ON) {
  pullFromSupabase();
  setInterval(pullFromSupabase, CFG.pollMs || 3000);
  window.addEventListener("online", () => { pullFromSupabase(); if (pendingPush) pushToSupabase(); });
  window.addEventListener("offline", () => setSyncStatus("offline"));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      pullFromSupabase();
      if (pendingPush) pushToSupabase();
      if (typeof requestWakeLock === "function") requestWakeLock();
    }
  });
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
}

/* ---------------- UI state ---------------- */
let mode = "chooser";            // chooser | customer | pin | manager
let custTab = "menu";            // menu | orders
let mgrUnlocked = false;
let mgrTab = "live";             // live | pending | bills | menu
let liveFilter = "sab";          // sab | new | preparing | ready
let activeCategory = "Sab Kuch";
let searchQuery = "";
let vegOnly = false;
let billFilter = "aaj";
let billSearch = "";
let modalDish = null, modalQty = 1, modalSpice = SPICE[1], modalAddons = [], modalNote = "";
let cartName = "", cartNote = "";
let serviceType = null;
let editingDishId = null;
let cartJustAdded = false;
let qrTableVisitor = false;
let soundMuted = false;
try { soundMuted = localStorage.getItem("angaara_muted") === "1"; } catch (e) {}
let splitCounts = {};
try { splitCounts = JSON.parse(localStorage.getItem("angaara_split") || "{}"); } catch (e) { splitCounts = {}; }
const revealedDishIds = new Set();
let lastRollValues = {};
const knownOrderStatuses = {};

/* ---------------- Helpers ---------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function billBreakdown(subtotal, gst) {
  const g = Math.round(num(gst, Math.round(num(subtotal, 0) * GST_RATE)));
  const cgst = Math.round(g / 2);
  return { subtotal: Math.round(num(subtotal, 0)), gst: g, cgst: cgst, sgst: g - cgst, total: Math.round(num(subtotal, 0)) + g };
}
function splitPerPerson(total, people) {
  const n = clamp(Math.round(num(people, 1)), 1, 20);
  return Math.ceil(num(total, 0) / n);
}
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.add("hidden"), 2600);
}
function confetti() {
  const box = $("#confetti");
  const colors = ["#ff8a00", "#ffb347", "#2fbf71", "#ffc93c", "#e5482e"];
  for (let i = 0; i < 46; i++) {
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
const fmtTime = (ts) => new Date(ts).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
const fmtDate = (ts) => new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
function isSameDay(a, b) {
  const x = new Date(a), y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
}
function orderEtaAt(order) {
  if (order.etaAt) return order.etaAt;
  if (order.acceptedAt && order.processingMinutes) return order.acceptedAt + order.processingMinutes * 60000;
  return null;
}
function remainingMs(order) {
  const eta = orderEtaAt(order);
  return eta ? eta - Date.now() : null;
}
function remainingMinutes(order) {
  const ms = remainingMs(order);
  return ms === null ? null : Math.max(0, Math.ceil(ms / 60000));
}
function readyClock(order) {
  const eta = orderEtaAt(order);
  return eta ? fmtTime(eta) : "";
}
function isLate(order) {
  const ms = remainingMs(order);
  return order.status === "preparing" && ms !== null && ms < 0;
}
function countdownText(order) {
  const ms = remainingMs(order);
  if (ms === null) return "";
  if (ms <= 0) {
    const lateMin = Math.floor(-ms / 60000);
    return lateMin >= 1
      ? "Thoda late ho raha hai — " + lateMin + " minute upar ho gaya, bas ready hone wala hai"
      : "Bas kuch hi pal mein ready ho jayega";
  }
  const totalSec = Math.ceil(ms / 1000);
  const mm = Math.floor(totalSec / 60), ss = totalSec % 60;
  const clock = mm + ":" + String(ss).padStart(2, "0");
  return "lagbhag " + Math.ceil(ms / 60000) + " minute aur (" + clock + ")";
}
function touchOrder(o) { o.updatedAt = Date.now(); }
function orderNumber(o) {
  const sorted = state.orders.slice().sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const idx = sorted.findIndex((x) => x.id === o.id);
  return "#" + (idx >= 0 ? idx + 1 : "?");
}
function orderLabel(o) { return orderNumber(o) + (o.code ? " • " + o.code : ""); }
function categoryOptions(dish) {
  const cat = dish ? dish.cat : "";
  if (cat === "Breads") return { spice: false, addons: ADDONS.filter((a) => a.name === "Extra Butter") };
  if (cat === "Desserts & Drinks") return { spice: false, addons: [] };
  return { spice: true, addons: ADDONS };
}
function dishImg(d, cls) {
  if (!d || !d.img) return "";
  return '<img class="' + (cls || "") + '" src="' + esc(d.img) + '" alt="' + esc(d.name) +
    '" loading="lazy" onerror="this.style.display=\'none\'">';
}
function vegBadge(d) {
  return '<span class="veg-badge" title="' + (d.veg ? "Veg" : "Non-veg") + '">' +
    '<span class="veg-dot' + (d.veg ? "" : " nonveg") + '"></span></span>';
}
function spicyFlames(d) {
  if (!d.spicy) return "";
  return '<span class="spicy-flames" title="Teekha level ' + d.spicy + '">' +
    icon("flame").repeat(d.spicy) + "</span>";
}
const STATUS_LABEL = {
  new: "NAYA ORDER", preparing: "BAN RAHA HAI", ready: "READY",
  payment_pending: "PAYMENT PENDING", paid: "PAID · BILL", cancelled: "CANCELLED"
};
const STEPS = ["Order gaya", "Accept · Ban raha", "Ready", "Payment Pending", "Paid · Bill"];
const STEP_ICONS = ["send", "chef", "bell", "wallet", "receipt"];
function stepIndex(status) {
  return { new: 0, preparing: 1, ready: 2, payment_pending: 3, paid: 4 }[status] ?? 0;
}
function trackerHtml(order) {
  const idx = stepIndex(order.status);
  return '<div class="tracker">' + STEPS.map((s, i) =>
    '<div class="track-step' + (i < idx ? " done" : i === idx ? " done now" : "") + '">' +
      '<div class="track-dot">' + icon(i < idx ? "check" : STEP_ICONS[i]) + "</div>" +
      '<div class="track-label">' + esc(s) + "</div></div>"
  ).join("") + "</div>";
}
function orderItemsHtml(order) {
  return order.items.map((it) => {
    const addons = it.addons && it.addons.length
      ? " <span>(+" + it.addons.map((a) => esc(a.name)).join(", ") + ")</span>" : "";
    const thumb = it.img ? '<img src="' + esc(it.img) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : "";
    return '<div class="item-line">' + thumb + "<span>" + esc(it.name) + " × " + it.qty +
      (it.spice ? " <span>[" + esc(it.spice) + "]</span>" : "") + addons +
      (it.note ? ' <span>“' + esc(it.note) + '”</span>' : "") +
      " — " + money(it.lineTotal) + "</span></div>";
  }).join("");
}
function stageCopy(order) {
  return {
    new: "Parchi kitchen pahunch gayi — Chef confirm kar rahe hain...",
    preparing: "Angaara pe hai! Khana ban raha hai.",
    ready: "Garama-garam plate ready — waiter aapki table ki taraf nikal chuke hain!",
    payment_pending: "Bill taiyaar hai — khana ho gaya ho to nikalte samay counter par payment kar dena.",
    paid: "Bill clear — shukriya, phir aana!",
    cancelled: "Order cancel hua, staff se baat karein."
  }[order.status] || "";
}
function ringProgress(order) {
  const eta = orderEtaAt(order);
  if (!eta || !order.acceptedAt) return order.status === "ready" || order.status === "payment_pending" || order.status === "paid" ? 1 : 0;
  const total = Math.max(1, eta - order.acceptedAt);
  return clamp(1 - (eta - Date.now()) / total, 0, 1);
}
function emberRingHtml(order, small) {
  const r = 34, c = 2 * Math.PI * r;
  const off = (c * (1 - ringProgress(order))).toFixed(1);
  const mins = remainingMinutes(order);
  const center = order.status === "preparing"
    ? (mins === null ? "•" : "~" + mins + " min")
    : order.status === "ready" ? "READY" : order.status === "new" ? "•••" : "✓";
  return '<div class="ember-ring' + (small ? " small" : "") + '" aria-hidden="true">' +
    '<svg viewBox="0 0 84 84"><circle class="ring-track" cx="42" cy="42" r="' + r + '"/>' +
    '<circle class="ring-ember" data-ring="' + order.id + '" cx="42" cy="42" r="' + r + '"' +
    ' stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off + '"/></svg>' +
    '<span class="ring-center" data-ring-text="' + order.id + '">' + esc(center) + "</span></div>";
}
function theatreHtml(order) {
  if (order.status === "cancelled" || order.status === "paid") return "";
  const eta = order.status === "preparing"
    ? '<div class="theatre-eta">ETA <b>' + readyClock(order) + '</b> · <span data-countdown="' + order.id + '">' + esc(countdownText(order)) + '</span>' +
      ' <span class="mmss" data-countdown-clock="' + order.id + '">' + esc(mmssText(order)) + "</span></div>"
    : "";
  return '<div class="theatre theatre-' + order.status + '">' + emberRingHtml(order) +
    '<div class="theatre-copy"><div class="theatre-stage">' + esc(stageCopy(order)) + "</div>" + eta +
    (order.status === "preparing"
      ? '<div class="prep-sub">Manager ne processing time diya hai: <b>' + order.processingMinutes + " minute</b>" +
        (isLate(order) ? ' • <b class="late-text">Late chal raha hai</b>' : "") + "</div>" : "") +
    "</div></div>";
}
function mmssText(order) {
  const ms = remainingMs(order);
  if (ms === null) return "";
  if (ms <= 0) return "00:00";
  const t = Math.ceil(ms / 1000);
  return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}
function processingTimeBox(order) {
  if (order.status !== "preparing") return "";
  return '<div class="time-box theatre-box">' + theatreHtml(order) + "</div>";
}
function billLinesHtml(order, withSplit) {
  const b = billBreakdown(order.subtotal, order.gst);
  const people = clamp(Math.round(num(splitCounts[order.id], 2)), 1, 20);
  return '<div class="bill-lines order-bill">' +
    '<div class="row"><span>Subtotal</span><span>' + money(b.subtotal) + "</span></div>" +
    '<div class="row"><span>CGST (2.5%)</span><span>' + money(b.cgst) + "</span></div>" +
    '<div class="row"><span>SGST (2.5%)</span><span>' + money(b.sgst) + "</span></div>" +
    '<div class="row grand"><span>Total</span><span>' + money(order.total) + "</span></div></div>" +
    (withSplit
      ? '<div class="split-box">' + icon("users") + '<span class="split-label">Doston Mein Baanto</span>' +
        '<span class="mini-qty split-stepper">' +
          '<button data-action="split-minus" data-id="' + order.id + '" aria-label="Kam dost">' + icon("minus", "sm") + "</button>" +
          "<b>" + people + "</b>" +
          '<button data-action="split-plus" data-id="' + order.id + '" aria-label="Zyada dost">' + icon("plus", "sm") + "</button></span>" +
        '<span class="split-amt">Har dost <b>' + money(splitPerPerson(order.total, people)) + "</b></span></div>"
      : "");
}
function paidStampHtml(order) {
  return order.status === "paid" ? '<div class="paid-stamp" aria-hidden="true">PAID · SHUKRIYA ✓</div>' : "";
}

/* ============================================================
   MODE CHOOSER (exact final copy)
   ============================================================ */
function chooserHtml() {
  return '<section class="chooser">' +
    '<div class="chooser-bg"><img src="' + HERO_IMG + '" alt="Butter chicken kadhai" onerror="this.style.display=\'none\'"></div>' +
    '<div class="chooser-inner">' +
      '<p class="eyebrow fade-up">QR MENU · TABLE ORDERING</p>' +
      '<h1 class="fade-up" style="animation-delay:.06s">Angaara</h1>' +
      '<p class="chooser-intro fade-up" style="animation-delay:.12s">Pehle mode chuno — customer ke liye menu aur order, manager/staff ke liye pura dashboard. Dono ek hi web mein, demo ke liye taiyaar.</p>' +
      '<div class="mode-cards">' +
        '<div class="mode-card customer fade-up" style="animation-delay:.18s">' +
          '<div class="mode-head"><span class="mode-tile">' + icon("utensils") + '</span>' +
          '<span class="mode-title">Customer Mode</span></div>' +
          '<p class="mode-desc">Pura menu dekho, dish select karke table number ke saath order karo, aur apne order ka live status dekho — accept, processing time, ready, payment pending, sab kuch. Dusre customer ka order kabhi nahi dikhega. 🔒</p>' +
          '<button class="btn btn-green" data-action="choose-customer">' + icon("utensils", "sm") + ' Menu Kholo</button>' +
        "</div>" +
        '<div class="mode-card manager fade-up" style="animation-delay:.26s">' +
          '<div class="mode-head"><span class="mode-tile">' + icon("shield") + '</span>' +
          '<span class="mode-title">Manager / Staff Mode</span></div>' +
          '<p class="mode-desc">Saare tables ke live orders ek jagah — order accept karo processing time ke saath, ready ka signal bhejo, payment pending sambhalo aur bills ka pura record rakho. PIN se protected hai, customer andar nahi aa sakta.</p>' +
          '<button class="btn btn-orange" data-action="choose-manager">' + icon("lock", "sm") + ' PIN Daal Kar Kholo</button>' +
        "</div>" +
      "</div>" +
      '<p class="chooser-footer fade-up" style="animation-delay:.34s">Pehle khao, payment nikalte samay — order seedha manager ke paas jata hai. 🔥</p>' +
      '<p class="sync-note" data-sync-status>' + esc(syncStatusText()) + "</p>" +
    "</div></section>";
}

/* ============================================================
   CUSTOMER
   ============================================================ */
function myOrders() {
  return state.orders
    .filter((o) => o.customerToken === customerToken)
    .sort((a, b) => b.createdAt - a.createdAt);
}
function activeMyOrders() {
  return myOrders()
    .filter((o) => o.status !== "paid" && o.status !== "cancelled")
    .sort((a, b) => a.createdAt - b.createdAt);
}
function activeMyOrder() {
  return activeMyOrders()[0] || null;
}
function cartCount() { return cart.reduce((s, c) => s + c.qty, 0); }
function cartSubtotal() { return cart.reduce((s, c) => s + c.lineTotal, 0); }

function topbarHtml(kind) {
  const active = activeMyOrders().length;
  let tabs = "";
  if (kind === "customer") {
    tabs = '<nav class="top-tabs">' +
      '<button data-action="cust-tab" data-tab="menu" class="' + (custTab === "menu" ? "active" : "") + '">' + icon("utensils", "sm") + ' Menu</button>' +
      '<button data-action="cust-tab" data-tab="orders" class="' + (custTab === "orders" ? "active" : "") + '">' + icon("package", "sm") + ' Mere Orders' +
        (active ? '<em class="badge">' + active + "</em>" : "") + "</button>" +
      (qrTableVisitor ? "" : '<button data-action="choose-manager">' + icon("shield", "sm") + ' Manager Mode</button>') +
    "</nav>";
  }
  return '<header class="topbar"><div class="topbar-inner">' +
    '<div class="brand">' + icon("flame", "flame-icon") + " Angaara</div>" +
    (kind === "customer"
      ? '<span class="mode-pill customer">Customer Mode</span>'
      : '<span class="mode-pill manager">Manager / Staff</span>') +
    '<span class="sync-pill" data-sync-status>' + esc(syncStatusText()) + "</span>" +
    (qrTableVisitor && kind === "customer" ? "" :
      '<button class="btn btn-ghost" data-action="switch-mode">' + icon("refresh", "sm") + ' Mode Badlo</button>') +
    '<button class="btn btn-ghost mute-btn" data-action="toggle-mute" aria-label="Awaaz on/off" title="Awaaz on/off">' +
      icon(soundMuted ? "volumeX" : "volume", "sm") + "</button>" +
    (kind === "manager"
      ? '<button class="btn btn-ghost" data-action="mgr-lock">' + icon("lock", "sm") + ' Lock</button>' : "") +
    "</div>" + tabs + "</header>";
}

function prepBannerHtml() {
  const actives = activeMyOrders();
  const o = actives[0];
  if (!o) return "";
  const moreNote = actives.length > 1
    ? '<div class="prep-sub"><b>' + actives.length + " order chal rahe hain</b> — ye sabse pehla wala hai, baaki Mere Orders mein dekho.</div>"
    : "";
  const sendingNote = SUPABASE_ON && (pendingPush || !firstPullDone)
    ? '<div class="prep-sub" data-sync-status>' + esc(syncStatusText()) + "</div>" : "";
  let cls = "", big = "", extra = "";
  if (o.status === "new") {
    big = icon("send") + " Order manager ke paas gaya hai";
    extra = '<div class="prep-sub">' + esc(stageCopy(o)) + "</div>" +
      '<div class="prep-sub">Table ' + o.table + " • " + esc(orderLabel(o)) +
      " — staff accept karte hi yahan processing time bada-bada dikhega.</div>";
  } else if (o.status === "preparing") {
    cls = " preparing";
    big = icon("chef") + " Khana ban raha hai";
    extra = theatreHtml(o) +
      '<div class="prep-count" data-countdown="' + o.id + '">' + esc(countdownText(o)) + "</div>" +
      '<div class="prep-sub">Table ' + o.table + " • " + esc(orderLabel(o)) + "</div>";
  } else if (o.status === "ready") {
    cls = " ready";
    big = icon("bell") + " Khana ready hai!";
    extra = '<div class="prep-sub">Table ' + o.table + " • " + esc(orderLabel(o)) +
      " — " + stageCopy(o) + "</div>";
  } else if (o.status === "payment_pending") {
    big = icon("wallet") + " Payment Pending — " + money(o.total);
    extra = '<div class="prep-sub">Table ' + o.table + " • " + esc(orderLabel(o)) +
      " — " + stageCopy(o) + "</div>";
  }
  return '<div class="prep-banner' + cls + '"><div class="big">' + big + "</div>" + extra + moreNote + sendingNote +
    trackerHtml(o) + "</div>";
}

function cartQtyForDish(dishId) {
  return cart.filter((c) => c.dishId === dishId).reduce((sum, c) => sum + c.qty, 0);
}
function addControlHtml(d) {
  if (d.soldOut) return '<button class="btn-add morph-add" disabled>Sold Out</button>';
  const q = cartQtyForDish(d.id);
  if (q > 0) {
    return '<span class="morph-add in-cart" role="group" aria-label="' + esc(d.name) + ' quantity">' +
      '<button data-action="morph-minus" data-id="' + d.id + '" aria-label="Ek kam karo">' + icon("minus", "sm") + "</button>" +
      "<b>" + q + "</b>" +
      '<button data-action="morph-plus" data-id="' + d.id + '" aria-label="Ek aur badhao">' + icon("plus", "sm") + "</button></span>";
  }
  return '<button class="btn-add morph-add" data-action="quick-add" data-id="' + d.id + '">' + icon("plus", "sm") + "ADD</button>";
}
function dishCardHtml(d, i) {
  const revealed = revealedDishIds.has(d.id);
  return '<article class="dish reveal' + (revealed ? " in" : "") + (d.soldOut ? " soldout" : "") +
    '" data-dish-id="' + d.id + '" style="--d:' + Math.min(i * 40, 320) + 'ms">' +
    '<div class="dish-photo">' + dishImg(d) +
      (d.bestseller ? '<span class="best-badge">' + icon("star") + "BESTSELLER</span>" : "") +
      vegBadge(d) +
      (d.soldOut ? '<div class="soldout-veil">Sold Out</div>' : "") +
    "</div>" +
    '<div class="dish-body">' +
      '<div class="dish-name">' + esc(d.name) + spicyFlames(d) + "</div>" +
      '<p class="dish-desc">' + esc(d.desc) + "</p>" +
      '<div class="dish-foot"><span class="price">' + money(d.price) + "</span>" +
        (d.soldOut ? "" : '<button class="btn-customize" data-action="customize" data-id="' + d.id + '">Customize</button>') +
        addControlHtml(d) +
      "</div></div></article>";
}

function customerMenuHtml() {
  const cats = ["Sab Kuch"].concat(Array.from(new Set(state.menu.map((d) => d.cat))));
  if (!cats.includes(activeCategory)) activeCategory = "Sab Kuch";
  const q = searchQuery.trim().toLowerCase();
  const match = (d) =>
    (activeCategory === "Sab Kuch" || d.cat === activeCategory) &&
    (!vegOnly || d.veg) &&
    (!q || (d.name + " " + d.desc + " " + d.cat).toLowerCase().includes(q));
  const best = state.menu.filter((d) => d.bestseller && match(d));
  const list = state.menu.filter(match);
  return '<div class="hero">' +
      '<img src="' + HERO_IMG + '" alt="Butter chicken kadhai" onerror="this.style.display=\'none\'">' +
      '<div class="steam" aria-hidden="true"><span></span><span></span><span></span></div>' +
      '<div class="hero-text">' +
        '<p class="eyebrow">ANGAARA · TANDOOR &amp; CURRY</p>' +
        "<h2>QR Scan · Order · Khana Table Par</h2>" +
        "<p>Tandoor ki aanch, makhani ka jaadu — menu chuno, table number daalo aur order karo. " +
        "Khana kha ke aaram se nikalte samay paise do, pehle pet pooja, phir payment.</p>" +
      "</div></div>" +
    '<div class="wrap">' +
      prepBannerHtml() +
      '<div class="controls">' +
        '<div class="search-row">' +
          '<div class="search-box">' + icon("search") +
            '<input id="searchInput" type="search" placeholder="Search karo…" value="' + esc(searchQuery) + '" autocomplete="off"></div>' +
          '<button class="veg-toggle' + (vegOnly ? " on" : "") + '" data-action="veg-toggle" aria-pressed="' + vegOnly + '">' +
            '<span class="veg-switch"></span> Veg Only</button>' +
        "</div>" +
        '<div class="chips">' + cats.map((c) =>
          '<button class="chip' + (c === activeCategory ? " active" : "") + '" data-action="category" data-cat="' + esc(c) + '">' + esc(c) + "</button>"
        ).join("") + "</div>" +
      "</div>" +
      (best.length
        ? '<h3 class="section-title">' + icon("star") + ' Logon ke Favourite</h3>' +
          '<div class="rail">' + best.map(dishCardHtml).join("") + "</div>" : "") +
      '<h3 class="section-title">' + icon("utensils") + ' Pura Menu</h3>' +
      (list.length
        ? '<div class="menu-grid">' + list.map(dishCardHtml).join("") + "</div>"
        : '<p class="empty">Koi dish nahi mili. Search ya category badal kar dekho.</p>') +
    "</div>";
}

const SERVICE_LABEL = { waiter: "Waiter bulao", water: "Paani", tissues: "Tissues", chutney: "Extra Chutney", bill: "Bill Le Aao" };
const SERVICE_ICON = { waiter: "hand", water: "droplet", tissues: "layers", chutney: "soup", bill: "receipt" };
function customerOrdersHtml() {
  const orders = myOrders();
  const myReqs = state.serviceRequests
    .filter((r) => r.customerToken === customerToken)
    .sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  return '<div class="wrap">' +
    prepBannerHtml() +
    '<h3 class="section-title">' + icon("bell") + ' Kuch chahiye?</h3>' +
    '<div class="service-grid">' +
      Object.keys(SERVICE_LABEL).map((t) =>
        '<button class="service-btn" data-action="service" data-type="' + t + '">' +
          icon(SERVICE_ICON[t]) + SERVICE_LABEL[t] + "</button>").join("") +
    "</div>" +
    (myReqs.length
      ? '<div class="my-requests">' + myReqs.map((r) =>
          '<div class="req-line">' + icon(SERVICE_ICON[r.type] || "bell") +
          "<span>" + esc(r.label || SERVICE_LABEL[r.type] || r.type) + " — Table " + r.table + "</span>" +
          '<span class="when">' + (r.status === "done" ? "Ho gaya" : "Pending") + " • " + fmtTime(r.createdAt) + "</span></div>"
        ).join("") + "</div>" : "") +
    '<h3 class="section-title">' + icon("package") + ' Mere Orders</h3>' +
    (orders.length ? orders.map((o) =>
      '<article class="order-card"><div class="order-head">' +
        '<span class="order-code">' + icon("receipt") + esc(orderLabel(o)) + " • Table " + o.table + "</span>" +
        '<span class="status-pill ' + o.status + '">' + STATUS_LABEL[o.status] + "</span></div>" +
        (o.status === "cancelled"
          ? '<div class="time-box cancelled-box"><div class="big">Order cancel hua</div>' +
            '<div class="sub">Order cancel hua, staff se baat karein.</div></div>'
          : trackerHtml(o) + processingTimeBox(o) +
            (SUPABASE_ON && (pendingPush || !firstPullDone)
              ? '<div class="prep-sub" data-sync-status>' + esc(syncStatusText()) + "</div>" : "")) +
        (o.status === "ready" ? '<div class="time-box theatre-box">' + theatreHtml(o) + "</div>" : "") +
        (o.status === "new" ? '<div class="time-box theatre-box">' + theatreHtml(o) + "</div>" : "") +
        (o.status === "payment_pending" ? '<div class="time-box"><div class="big">Payment Pending: ' + money(o.total) + "</div>" +
          '<div class="sub">' + esc(stageCopy(o)) + "</div></div>" + billLinesHtml(o, true) : "") +
        (o.status === "paid" ? '<div class="time-box"><div class="big">Paid — dhanyavaad!</div>' +
          '<div class="sub">Bill save ho gaya hai' + (o.paidAt ? " • " + fmtDate(o.paidAt) + " " + fmtTime(o.paidAt) : "") + "</div></div>" : "") +
        '<div class="order-items">' + orderItemsHtml(o) + "</div>" +
        (o.status === "paid" ? billLinesHtml(o, true) : "") +
        '<div class="order-total">Total (GST sahit): ' + money(o.total) + "</div>" + paidStampHtml(o) +
        '<div class="order-meta">Order time: ' + fmtTime(o.createdAt) +
          (o.customerName ? " • " + esc(o.customerName) : "") + "</div>" +
        (o.note ? '<div class="cust-note">' + esc(o.note) + "</div>" : "") +
      "</article>").join("")
      : '<p class="empty">Abhi koi order nahi hai. Menu se kuch tasty chuno!</p>') +
  "</div>";
}

function cartBarHtml() {
  const n = cartCount();
  if (!n || mode !== "customer") return "";
  return '<button class="cart-bar' + (cartJustAdded ? " bounce" : "") + '" data-action="open-cart" id="cartBar">' +
    icon("cart") +
    '<span><span class="items">' + n + (n === 1 ? " item" : " items") + " cart mein</span></span>" +
    '<span class="total" data-roll="cart" data-roll-value="' + cartSubtotal() + '">' + money(cartSubtotal()) + "</span>" +
    '<span class="view">Cart Dekho ' + icon("arrowRight", "sm") + "</span></button>";
}
function customerHtml() {
  return topbarHtml("customer") +
    (custTab === "menu" ? customerMenuHtml() : customerOrdersHtml()) +
    cartBarHtml();
}

/* ============================================================
   SHEETS: dish / cart / service / success
   ============================================================ */
let sheetIsOpen = false;
let sheetHistoryPushed = false;
function sheetWrap(inner) {
  const animate = !sheetIsOpen;
  return '<div class="modal" role="dialog" aria-modal="true">' +
    '<div class="modal-backdrop" data-action="close-modal"></div>' +
    '<div class="sheet' + (animate ? "" : " sheet-no-anim") + '"><div class="sheet-grab"></div>' +
    '<button class="close-x" data-action="close-modal" aria-label="Band karo">' + icon("x", "sm") + "</button>" +
    inner + "</div></div>";
}
function setSheetHtml(html) {
  const root = $("#modalRoot");
  const oldSheet = root.querySelector(".sheet");
  const scrollTop = oldSheet ? oldSheet.scrollTop : 0;
  const wasOpen = sheetIsOpen;
  root.innerHTML = html;
  sheetIsOpen = true;
  document.body.classList.add("sheet-open");
  const sheet = root.querySelector(".sheet");
  if (sheet && wasOpen) sheet.scrollTop = scrollTop;
  if (!wasOpen && !sheetHistoryPushed) {
    try { history.pushState({ angaaraSheet: true }, ""); sheetHistoryPushed = true; } catch (e) {}
  }
}
function closeModal(fromPop) {
  const wasOpen = sheetIsOpen;
  $("#modalRoot").innerHTML = "";
  document.body.classList.remove("sheet-open");
  modalDish = null; serviceType = null; sheetIsOpen = false;
  if (wasOpen && sheetHistoryPushed && !fromPop) {
    sheetHistoryPushed = false;
    try { history.back(); } catch (e) {}
  } else if (fromPop) {
    sheetHistoryPushed = false;
  }
}
window.addEventListener("popstate", () => {
  if (sheetIsOpen) closeModal(true);
});

function openDish(id) {
  modalDish = state.menu.find((d) => d.id === id);
  if (!modalDish || modalDish.soldOut) return;
  modalQty = 1;
  modalSpice = categoryOptions(modalDish).spice ? SPICE[1] : "";
  modalAddons = []; modalNote = "";
  renderDishSheet();
}
function modalUnitPrice() {
  return modalDish.price + modalAddons.reduce((s, a) => s + a.price, 0);
}
function renderDishSheet() {
  const d = modalDish;
  const opts = categoryOptions(d);
  const addonList = opts.addons;
  setSheetHtml(sheetWrap(
    '<div class="sheet-photo">' + dishImg(d) + vegBadge(d) +
      (d.bestseller ? '<span class="best-badge">' + icon("star") + "BESTSELLER</span>" : "") + "</div>" +
    "<h2>" + esc(d.name) + "</h2>" +
    '<p class="dish-desc">' + esc(d.desc) + " • " + (d.veg ? "Veg" : "Non-veg") + "</p>" +
    '<div class="price">' + money(d.price) + "</div>" +
    (opts.spice
      ? '<div class="opt-label">' + icon("flame") + ' Spice level</div>' +
        '<div class="opt-row">' + SPICE.map((s) =>
          '<button class="opt' + (s === modalSpice ? " active" : "") + '" data-action="spice" data-spice="' + esc(s) + '">' + esc(s) + "</button>"
        ).join("") + "</div>"
      : "") +
    (addonList.length ? '<div class="opt-label">' + icon("plus") + ' Add-ons</div>' : "") +
    addonList.map((a) => { const i = ADDONS.indexOf(a); return (
      '<label class="addon-row"><span class="grow">' + esc(a.name) + "</span>" +
      (a.price ? "<b>" + money(a.price) + '</b>' : '<span class="free">Free</span>') +
      '<input type="checkbox" data-addon="' + i + '"' +
      (modalAddons.some((x) => x.name === a.name) ? " checked" : "") + "></label>"); }).join("") +
    '<label class="lbl" for="kitchenNote">Kitchen ke liye note</label>' +
    '<input class="field" id="kitchenNote" placeholder="Jaise: kam mirchi, bina pyaaz…" value="' + esc(modalNote) + '">' +
    '<div class="qty-row">' +
      '<button class="qty-btn" data-action="qty-minus" aria-label="Kam karo">' + icon("minus") + "</button>" +
      '<span class="qty-num">' + modalQty + "</span>" +
      '<button class="qty-btn" data-action="qty-plus" aria-label="Badhao">' + icon("plus") + "</button>" +
    "</div>" +
    '<button class="btn btn-orange btn-block pulse" id="addToCartBtn" data-action="add-to-cart">' +
      icon("cart", "sm") + " Cart mein daalo • " + money(modalUnitPrice() * modalQty) + "</button>"
  ));
  $$("#modalRoot [data-addon]").forEach((c) => c.onchange = () => {
    const a = ADDONS[parseInt(c.dataset.addon, 10)];
    modalAddons = c.checked ? modalAddons.concat([a]) : modalAddons.filter((x) => x.name !== a.name);
    modalNote = $("#kitchenNote").value;
    renderDishSheet();
  });
  $("#kitchenNote").addEventListener("input", (e) => { modalNote = e.target.value; });
}
function flyToCart(fromEl) {
  const rect = fromEl && fromEl.getBoundingClientRect ? fromEl.getBoundingClientRect() : fromEl;
  flyToCartRect(rect);
}
function flyToCartRect(a) {
  try {
    const bar = $("#cartBar");
    if (!a || !bar) return;
    const b = bar.getBoundingClientRect();
    const dot = document.createElement("div");
    dot.className = "fly-dot ember-spark";
    const x0 = a.left + a.width / 2 - 10, y0 = a.top + a.height / 2 - 10;
    const x1 = b.left + 34, y1 = b.top + 12;
    dot.style.left = x0 + "px";
    dot.style.top = y0 + "px";
    document.body.appendChild(dot);
    const dx = x1 - x0, dy = y1 - y0;
    if (dot.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const anim = dot.animate([
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: "translate(" + dx * 0.45 + "px," + (dy * 0.45 - 90) + "px) scale(.82)", opacity: 1, offset: 0.55 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.3)", opacity: 0.35 }
      ], { duration: 420, easing: "cubic-bezier(.3,.7,.4,1)" });
      anim.onfinish = () => dot.remove();
      setTimeout(() => dot.remove(), 650);
    } else {
      requestAnimationFrame(() => {
        dot.style.left = x1 + "px";
        dot.style.top = y1 + "px";
        dot.style.transform = "scale(.35)";
        dot.style.opacity = ".4";
      });
      setTimeout(() => dot.remove(), 700);
    }
  } catch (e) {}
}
function addLineToCart(d, qty, spice, addons, note) {
  const existing = cart.find((c) => c.dishId === d.id && c.spice === spice &&
    JSON.stringify(c.addons) === JSON.stringify(addons) && (c.note || "") === (note || ""));
  if (existing) {
    existing.qty += qty;
    existing.lineTotal = (existing.price + existing.addons.reduce((sum, a) => sum + a.price, 0)) * existing.qty;
    saveCart();
    cartJustAdded = true;
    renderAll();
    setTimeout(() => { cartJustAdded = false; const b = $("#cartBar"); if (b) b.classList.remove("bounce"); }, 600);
    return;
  }
  cart.push({
    key: uid("cart_"), dishId: d.id, name: d.name, emoji: d.emoji || "🍛", img: d.img || "",
    price: d.price, qty: qty, spice: spice, addons: addons.slice(), note: note || "",
    lineTotal: (d.price + addons.reduce((s, a) => s + a.price, 0)) * qty
  });
  saveCart();
  cartJustAdded = true;
  renderAll();
  setTimeout(() => { cartJustAdded = false; const b = $("#cartBar"); if (b) b.classList.remove("bounce"); }, 600);
}

let cartWarning = "";
function computeUpsells(cartLines, menu, grandTotal) {
  const inCart = (pred) => cartLines.some((c) => {
    const d = menu.find((x) => x.id === c.dishId);
    return d && pred(d);
  });
  const findDish = (name) => menu.find((d) => d.name === name && !d.soldOut &&
    !cartLines.some((c) => c.dishId === d.id));
  const drinkKeys = ["virgin-mojito", "cold-coffee", "sweet-lassi"];
  const hasCurry = inCart((d) => d.cat === "Main Course");
  const hasBread = inCart((d) => d.cat === "Breads");
  const hasTandoorOrMain = inCart((d) => d.cat === "Starters" || d.cat === "Main Course");
  const hasDrink = inCart((d) => drinkKeys.includes(d.imageKey));
  const hasDessert = inCart((d) => d.imageKey === "gulab-jamun");
  const out = [];
  if (cartLines.length && hasCurry && !hasBread) { const d = findDish("Garlic Naan"); if (d) out.push(d); }
  if (cartLines.length && hasTandoorOrMain && !hasDrink) { const d = findDish("Virgin Mint Mojito"); if (d) out.push(d); }
  if (cartLines.length && grandTotal > 900 && !hasDessert) { const d = findDish("Gulab Jamun (4 pc)"); if (d) out.push(d); }
  return out.slice(0, 3);
}
function upsellHtml(sub, gst) {
  const ups = computeUpsells(cart, state.menu, sub + gst);
  if (!ups.length) return "";
  return '<div class="upsell"><div class="upsell-title">' + icon("sparkles") + " Adhoora Lag Raha Hai</div>" +
    ups.map((d) =>
      '<div class="upsell-row">' + (d.img ? '<img src="' + esc(d.img) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : "") +
      '<div class="grow"><b>' + esc(d.name) + '</b><div class="cart-meta">' + money(d.price) + "</div></div>" +
      '<button class="btn-add upsell-add" data-action="upsell-add" data-id="' + d.id + '">' + icon("plus", "sm") + "Jod Do</button></div>"
    ).join("") + "</div>";
}
function openCart() { renderCartSheet(); }
function renderCartSheet() {
  const sub = cartSubtotal(), gst = Math.round(sub * GST_RATE), total = sub + gst;
  const lines = cart.length ? cart.map((c) =>
    '<div class="cart-line">' +
      (c.img ? '<img src="' + esc(c.img) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : "") +
      '<div class="grow"><b>' + esc(c.name) + "</b>" +
        '<div class="cart-meta">' + esc(c.spice || "") +
        (c.addons.length ? " • +" + c.addons.map((a) => esc(a.name)).join(", ") : "") +
        (c.note ? " • “" + esc(c.note) + "”" : "") +
        " • " + money(c.lineTotal / c.qty) + " / plate</div>" +
        '<span class="mini-qty">' +
          '<button data-action="cart-minus" data-key="' + c.key + '" aria-label="Kam karo">' + icon("minus", "sm") + "</button>" +
          "<b>" + c.qty + "</b>" +
          '<button data-action="cart-plus" data-key="' + c.key + '" aria-label="Badhao">' + icon("plus", "sm") + "</button>" +
        "</span></div>" +
      '<span class="line-total">' + money(c.lineTotal) + "</span></div>"
  ).join("") : '<p class="empty">Cart khali hai. Menu se kuch chuno!</p>';
  const tables = Array.from({ length: 12 }, (_, i) => i + 1).map((t) =>
    '<button class="table-btn' + (t === selectedTable ? " active" : "") + '" data-action="table" data-table="' + t + '">' + t + "</button>"
  ).join("");
  setSheetHtml(sheetWrap(
    "<h2>Tumhara Cart</h2>" +
    (cartWarning ? '<div class="cart-warning">' + esc(cartWarning) + "</div>" : "") + lines +
    (cart.length ? upsellHtml(sub, gst) : "") +
    (cart.length
      ? '<div class="opt-label">' + icon("utensils") + ' Khana kis table par chahiye?</div>' +
        '<div class="table-grid">' + tables + "</div>" +
        '<label class="lbl" for="custName">Tumhara naam</label>' +
        '<input class="field" id="custName" placeholder="Naam likho (optional)" value="' + esc(cartName) + '">' +
        '<label class="lbl" for="orderNote">Order ke liye note</label>' +
        '<input class="field" id="orderNote" placeholder="Jaise: jaldi chahiye, kam teekha…" value="' + esc(cartNote) + '">' +
        '<div class="bill-lines">' +
          '<div class="row"><span>Subtotal</span><span>' + money(sub) + "</span></div>" +
          '<div class="row"><span>CGST (2.5%)</span><span>' + money(billBreakdown(sub, gst).cgst) + "</span></div>" +
          '<div class="row"><span>SGST (2.5%)</span><span>' + money(billBreakdown(sub, gst).sgst) + "</span></div>" +
          '<div class="row grand"><span>Total</span><span>' + money(total) + "</span></div></div>" +
        '<div class="pay-note">' + icon("wallet") +
          "<span><b>Abhi paise nahi dene.</b> Pehle khao, restaurant se nikalte samay counter par payment karna.</span></div>" +
        '<button class="btn btn-orange btn-block pulse" data-action="place-order"' + (selectedTable ? "" : " disabled") + ">" +
          icon("send", "sm") + (selectedTable ? " Order Karo → Table " + selectedTable : " Pehle table number chuno") + "</button>"
      : "")
  ));
  const n = $("#custName"), nt = $("#orderNote");
  if (n) n.addEventListener("input", (e) => { cartName = e.target.value; });
  if (nt) nt.addEventListener("input", (e) => { cartNote = e.target.value; });
}
function changeCartQty(key, delta) {
  const line = cart.find((c) => c.key === key);
  if (!line) return;
  const unit = line.lineTotal / line.qty;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter((c) => c.key !== key);
  else line.lineTotal = unit * line.qty;
  saveCart(); renderCartSheet(); renderAll();
}
function recheckCart() {
  const problems = [];
  let changed = false;
  cart = cart.filter((c) => {
    const d = state.menu.find((x) => x.id === c.dishId);
    if (!d) { problems.push(c.name + " ab menu mein nahi hai, cart se hata diya"); changed = true; return false; }
    if (d.soldOut) { problems.push(d.name + " sold out ho gaya, cart se hata diya"); changed = true; return false; }
    const opts = categoryOptions(d);
    if (!opts.spice && c.spice) { c.spice = ""; changed = true; }
    const allowedAddons = c.addons.filter((a) => opts.addons.some((x) => x.name === a.name));
    if (allowedAddons.length !== c.addons.length) { c.addons = allowedAddons; changed = true; }
    const unit = d.price + c.addons.reduce((sum, a) => sum + a.price, 0);
    if (c.price !== d.price) {
      problems.push(d.name + " ka price badal gaya: " + money(c.price) + " → " + money(d.price));
      c.price = d.price; changed = true;
    }
    const newTotal = unit * c.qty;
    if (c.lineTotal !== newTotal) { c.lineTotal = newTotal; changed = true; }
    return true;
  });
  if (changed) saveCart();
  return problems;
}
function placeOrder() {
  if (!cart.length || !selectedTable) return;
  const problems = recheckCart();
  if (problems.length) {
    cartWarning = problems.join(". ") + ". Naya total dekh kar phir Order dabao.";
    renderCartSheet();
    renderAll();
    return;
  }
  cartWarning = "";
  const sub = cartSubtotal(), gst = Math.round(sub * GST_RATE);
  const order = {
    id: uid("ord_"),
    code: "ANG-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
    table: selectedTable,
    customerName: cartName.trim(), note: cartNote.trim(),
    items: cart.map((c) => ({
      dishId: c.dishId, name: c.name, emoji: c.emoji, img: c.img || "", price: c.price,
      qty: c.qty, spice: c.spice, addons: c.addons, note: c.note || "", lineTotal: c.lineTotal
    })),
    subtotal: sub, gst: gst, cgst: billBreakdown(sub, gst).cgst, sgst: billBreakdown(sub, gst).sgst, total: sub + gst,
    status: "new", customerToken: customerToken,
    createdAt: Date.now(), updatedAt: Date.now(), acceptedAt: null, processingMinutes: null, etaAt: null,
    readyAt: null, paymentPendingAt: null, paidAt: null
  };
  state.orders.push(order);
  cart = []; cartNote = ""; saveCart(); saveState();
  confetti();
  playChime("confirmed");
  setSheetHtml(sheetWrap(
    '<div class="success-box">' +
      '<div class="success-ring">' + icon("check") + "</div>" +
      "<h2>Order gaya!</h2>" +
      '<div class="order-code-big">' + esc(orderLabel(order)) + " • Table " + order.table + "</div>" +
      '<p class="note">Order seedha manager ke paas gaya hai. Staff accept karte hi tumhe processing time dikhega — khana kha ke jaate samay paise dena.</p>' +
      (SUPABASE_ON ? '<p class="sync-note" data-sync-status>' + esc(syncStatusText()) + "</p>" : "") +
      '<button class="btn btn-orange btn-block" data-action="success-ok" style="margin-top:18px">' +
        icon("package", "sm") + " Mera Order Dekho</button></div>"
  ));
  renderAll();
}

const SERVICE_DEBOUNCE_MS = 15000;
function serviceSentMap() {
  try { return JSON.parse(localStorage.getItem("angaara_svc_sent") || "{}"); } catch (e) { return {}; }
}
function canSendService(type, now) {
  const last = num(serviceSentMap()[type], 0);
  return (now || Date.now()) - last >= SERVICE_DEBOUNCE_MS;
}
function markServiceSent(type, now) {
  const map = serviceSentMap();
  map[type] = now || Date.now();
  try { localStorage.setItem("angaara_svc_sent", JSON.stringify(map)); } catch (e) {}
}
function openService(type) {
  serviceType = type;
  const tables = Array.from({ length: 12 }, (_, i) => i + 1).map((t) =>
    '<button class="table-btn' + (t === selectedTable ? " active" : "") + '" data-action="svc-table" data-table="' + t + '">' + t + "</button>"
  ).join("");
  setSheetHtml(sheetWrap(
    "<h2>" + SERVICE_LABEL[type] + "</h2>" +
    '<div class="opt-label">' + icon("utensils") + ' Apna table number chuno</div>' +
    '<div class="table-grid">' + tables + "</div>" +
    '<button class="btn btn-orange btn-block" data-action="svc-send" style="margin-top:20px"' + (selectedTable ? "" : " disabled") + ">" +
      icon("send", "sm") + (selectedTable ? " Bhejo → Table " + selectedTable : " Pehle table chuno") + "</button>"
  ));
}

/* ============================================================
   MANAGER / STAFF
   ============================================================ */
function pinGateHtml() {
  return '<header class="topbar"><div class="topbar-inner">' +
    '<div class="brand">' + icon("flame", "flame-icon") + " Angaara</div>" +
    '<span class="mode-pill manager">Manager / Staff</span>' +
    '<button class="btn btn-ghost" data-action="switch-mode">' + icon("arrowLeft", "sm") + ' Wapas</button>' +
    '</div></header>' +
    '<div class="pin-wrap">' +
      '<div class="pin-tile">' + icon("shield") + "</div>" +
      "<h2>Manager / Staff Mode</h2>" +
      '<p class="note">Andar jaane ke liye PIN daalo. Customer is dashboard ko nahi dekh sakta.</p>' +
      '<input class="pin-input" id="pinInput" type="password" inputmode="numeric" maxlength="8" placeholder="••••" autocomplete="off">' +
      (state.settings.pinIsDefault
        ? '<p class="pin-hint">Demo PIN: 1234 (manager andar jaakar badal sakta hai)</p>' : "") +
      '<p class="error hidden" id="pinError">Galat PIN hai, dobara try karo.</p>' +
      '<button class="btn btn-orange btn-block" data-action="pin-submit" style="margin-top:14px">' +
        icon("lock", "sm") + " Kholo</button>" +
    "</div>";
}

function ordersByStatus(statuses) {
  return state.orders
    .filter((o) => statuses.includes(o.status))
    .sort((a, b) => a.createdAt - b.createdAt);
}
function malikKpis() {
  const now = Date.now();
  const liveOrders = ordersByStatus(["new", "preparing", "ready"]);
  const liveTables = new Set(liveOrders.map((o) => o.table)).size;
  const todaySale = state.orders
    .filter((o) => o.status === "paid" && o.paidAt && isSameDay(o.paidAt, now))
    .reduce((sum, o) => sum + o.total, 0);
  const kitchen = state.orders.filter((o) => o.acceptedAt && o.readyAt && o.readyAt > o.acceptedAt);
  const avgKitchen = kitchen.length
    ? Math.round(kitchen.reduce((sum, o) => sum + (o.readyAt - o.acceptedAt) / 60000, 0) / kitchen.length)
    : state.settings.defaultMinutes;
  const unpaid = ordersByStatus(["payment_pending"]).reduce((sum, o) => sum + o.total, 0);
  return { liveTables: liveTables, todaySale: todaySale, avgKitchen: avgKitchen, unpaid: unpaid };
}
function mgrStatsHtml() {
  const k = malikKpis();
  const openReq = state.serviceRequests.filter((r) => r.status === "open").length;
  const kpi = (ic, n, l, delay, rollKey, rollVal) =>
    '<div class="stat kpi" style="animation-delay:' + delay + 'ms"><div class="num">' + icon(ic) +
    (rollKey ? '<span data-roll="' + rollKey + '" data-roll-value="' + rollVal + '">' + n + "</span>" : n) +
    '</div><div class="lbl">' + l + "</div></div>";
  return '<div class="malik-pulse"><div class="pulse-title">' + icon("flame") + " Malik Pulse" +
      (openReq ? '<span class="pulse-req">' + icon("bell", "sm") + " " + openReq + " open request</span>" : "") + "</div>" +
    '<div class="stats kpi-row">' +
    kpi("utensils", k.liveTables + "/12", "Live Tables", 0) +
    kpi("indianRupee", money(k.todaySale), "Aaj Ki Sale", 60, "sale", k.todaySale) +
    kpi("timer", k.avgKitchen + " min", "Avg Kitchen Time", 120) +
    kpi("wallet", money(k.unpaid), "Unpaid Bills", 180) +
    "</div></div>";
}
function mgrSettingsPanelsHtml() {
  return '<div class="panel-grid">' +
    '<div class="panel"><h3>' + icon("timer") + ' Default Average Time</h3>' +
      '<p class="note">Har naye order ko Accept karte samay ye time pehle se bhara milega. ' +
      "Kisi khaas order ke liye Accept karte samay alag time bhi daal sakte ho — customer ko wahi time countdown ke saath dikhega.</p>" +
      '<div class="inline-form">' +
        '<input class="field" id="defaultMins" type="number" min="1" max="180" value="' + state.settings.defaultMinutes + '">' +
        '<button class="btn btn-orange" data-action="save-default-mins">' + icon("check", "sm") + " Save Karo</button>" +
      "</div></div>" +
    '<div class="panel"><h3>' + icon("key") + ' Change PIN</h3>' +
      (state.settings.pinIsDefault
        ? '<p class="note">Abhi demo PIN chal raha hai. Asal restaurant mein lagane se pehle PIN zaroor badal lena.</p>'
        : '<p class="note">Manager PIN set hai. Badalna ho to naya PIN daal kar save karo.</p>') +
      '<div class="inline-form">' +
        '<input class="field" id="newPin" type="password" inputmode="numeric" maxlength="8" placeholder="Naya PIN (4-8 digit)">' +
        '<input class="field" id="newPin2" type="password" inputmode="numeric" maxlength="8" placeholder="Naya PIN dobara">' +
        '<button class="btn btn-orange" data-action="save-pin">' + icon("lock", "sm") + " PIN Badlo</button>" +
      "</div></div>" +
  "</div>";
}
function mgrOrderCard(o) {
  let actions = "";
  if (o.status === "new") {
    actions = '<div class="time-chips" role="group" aria-label="Processing time chuno">' +
      [10, 15, 20, 30].map((m) =>
        '<button class="time-chip' + (m === state.settings.defaultMinutes ? " active" : "") +
        '" data-action="accept-chip" data-id="' + o.id + '" data-mins="' + m + '">' + m + "m</button>").join("") + "</div>" +
      '<div class="accept-row">' +
      '<label class="mins-field">' + icon("timer") + " Processing time " +
        '<input type="number" min="1" max="180" value="' + state.settings.defaultMinutes + '" id="mins-' + o.id + '"> minute</label>' +
      '<button class="action-btn accept" data-action="accept" data-id="' + o.id + '">' + "Accept &amp; Fire 🔥</button>" +
      '<button class="action-btn cancel" data-action="cancel-order" data-id="' + o.id + '">' + icon("x", "sm") + " Cancel</button></div>" +
      '<p class="note" style="margin-top:10px">Default ' + state.settings.defaultMinutes +
      " minute hai — is order ke liye alag time chahiye to upar badal kar Accept dabao. Customer ko ye time bada-bada dikhega, countdown ke saath.</p>";
  } else if (o.status === "preparing") {
    actions = processingTimeBox(o) +
      '<div class="accept-row">' +
        '<label class="mins-field">' + icon("timer") + " Ab se kitne minute " +
          '<input type="number" min="1" max="180" value="' + (remainingMinutes(o) || o.processingMinutes) + '" id="updmins-' + o.id + '"> minute</label>' +
        '<button class="action-btn time" data-action="update-time" data-id="' + o.id + '">' + icon("refresh", "sm") + " Time Update Karo</button>" +
        '<button class="action-btn ready" data-action="ready" data-id="' + o.id + '">' + icon("bell", "sm") + " Khana Ready — Customer ko batao</button></div>";
  } else if (o.status === "ready") {
    actions = '<div class="accept-row"><button class="action-btn pending" data-action="to-pending" data-id="' + o.id + '">' +
      icon("wallet", "sm") + " Payment Pending mein bhejo</button></div>";
  } else if (o.status === "payment_pending") {
    actions = '<div class="accept-row"><button class="action-btn paid" data-action="paid" data-id="' + o.id + '">' +
      icon("receipt", "sm") + " Paid — Bill Save Karo (" + money(o.total) + ")</button></div>";
  }
  return '<article class="order-card status-border-' + o.status + '"><div class="order-head">' +
    '<span class="order-code">' + icon("utensils") + "Table " + o.table + " • " + esc(orderLabel(o)) +
      (isLate(o) ? ' <span class="late-flag">LATE</span>' : "") +
      (o.customerName ? " • " + esc(o.customerName) : "") + "</span>" +
    '<span class="status-pill ' + o.status + '">' + STATUS_LABEL[o.status] + "</span></div>" +
    '<div class="order-items">' + orderItemsHtml(o) + "</div>" +
    (o.note ? '<div class="cust-note">' + esc(o.note) + "</div>" : "") +
    ((o.status === "payment_pending" || o.status === "paid") ? billLinesHtml(o, o.status === "payment_pending") : "") +
    '<div class="order-total">Total: ' + money(o.total) +
    ' <span style="color:var(--dim);font-weight:600;font-size:14px">(GST ' + money(o.gst) + " sahit)</span></div>" + paidStampHtml(o) +
    '<div class="order-meta">Order: ' + fmtTime(o.createdAt) +
    (o.acceptedAt ? " • Accept: " + fmtTime(o.acceptedAt) + " • Processing: " + o.processingMinutes + " min" : "") +
    (o.readyAt ? " • Ready: " + fmtTime(o.readyAt) : "") +
    (o.paidAt ? " • Paid: " + fmtDate(o.paidAt) + " " + fmtTime(o.paidAt) : "") + "</div>" +
    actions + "</article>";
}
function serviceRequestsHtml() {
  const list = state.serviceRequests.slice().sort((a, b) => b.createdAt - a.createdAt);
  const open = list.filter((r) => r.status === "open");
  const done = list.filter((r) => r.status !== "open").slice(0, 5);
  if (!list.length) return "";
  const row = (r) =>
    '<div class="req-card">' + icon(SERVICE_ICON[r.type] || "bell") +
    "<div><b>" + esc(r.label || SERVICE_LABEL[r.type] || r.type) + " — Table " + r.table + "</b>" +
    '<div class="when">' + fmtDate(r.createdAt) + " " + fmtTime(r.createdAt) +
    (r.status === "done" ? " • Ho gaya" : " • Pending") + "</div></div>" +
    (r.status === "open"
      ? '<button class="done-btn" data-action="req-done" data-id="' + r.id + '">' + icon("check", "sm") + " Ho gaya</button>"
      : '<span class="done-tag">' + icon("check", "sm") + " Done</span>") +
    "</div>";
  return '<h3 class="section-title">' + icon("bell") + ' Service Requests</h3>' +
    (open.length ? open.map(row).join("") : '<p class="note">Koi open request nahi hai.</p>') +
    done.map(row).join("");
}
function mgrLiveHtml() {
  const all = ordersByStatus(["new", "preparing", "ready"]);
  const filters = [["sab", "Sab"], ["new", "Naya Order"], ["preparing", "Ban Raha"], ["ready", "Ready"]];
  const list = liveFilter === "sab" ? all : all.filter((o) => o.status === liveFilter);
  return serviceRequestsHtml() +
    '<h3 class="section-title">' + icon("flame") + ' Live Orders</h3>' +
    '<div class="bill-filters">' + filters.map(([v, l]) => {
      const n = v === "sab" ? all.length : all.filter((o) => o.status === v).length;
      return '<button class="chip' + (liveFilter === v ? " active" : "") + '" data-action="live-filter" data-filter="' + v + '">' +
        l + ' <span class="count">' + n + "</span></button>";
    }).join("") + "</div>" +
    (list.length ? list.map(mgrOrderCard).join("")
      : '<p class="empty">Abhi koi live order nahi hai. Customer order karega to yahan "NAYA ORDER" dikhega.</p>');
}
function mgrPendingHtml() {
  const list = ordersByStatus(["payment_pending"]);
  const byTable = {};
  list.forEach((o) => { (byTable[o.table] = byTable[o.table] || []).push(o); });
  const tables = Object.keys(byTable).map(Number).sort((a, b) => a - b);
  return '<h3 class="section-title">' + icon("wallet") + ' Payment Pending</h3>' +
    '<p class="note">Khana ho gaya, customer nikalte samay paise dega. Har table ka ek bill — paise milte hi har order par Paid dabao, bill save ho jayega.</p>' +
    (list.length ? tables.map((t) => {
      const orders = byTable[t];
      const total = orders.reduce((sum, o) => sum + o.total, 0);
      return '<div class="table-bill-head">' + icon("utensils") + " Table " + t +
        ' <span>' + orders.length + (orders.length === 1 ? " order" : " orders") +
        " • Kul bill " + money(total) + "</span></div>" +
        orders.map(mgrOrderCard).join("");
    }).join("") : '<p class="empty">Koi payment pending nahi hai.</p>');
}
function mgrBillsHtml() {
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
    .filter((o) => !q || (o.code + " table " + o.table + " " + (o.customerName || "") + " " +
      o.items.map((i) => i.name).join(" ")).toLowerCase().includes(q))
    .sort((a, b) => b.paidAt - a.paidAt);
  const total = bills.reduce((s, o) => s + o.total, 0);
  const filters = [["aaj", "Aaj"], ["kal", "Kal"], ["7din", "7 din"], ["30din", "30 din"], ["sab", "Sab"]];
  let lastDay = "", body = "";
  bills.forEach((o) => {
    const dayKey = fmtDate(o.paidAt);
    if (dayKey !== lastDay) {
      lastDay = dayKey;
      const dayTotal = bills.filter((b) => fmtDate(b.paidAt) === dayKey).reduce((s, b) => s + b.total, 0);
      body += '<div class="day-head">' + dayKey + "<span>" + money(dayTotal) + "</span></div>";
    }
    body += mgrOrderCard(o);
  });
  return '<h3 class="section-title">' + icon("receipt") + ' Bills Record</h3>' +
    '<div class="bill-filters">' + filters.map(([v, l]) =>
      '<button class="chip' + (billFilter === v ? " active" : "") + '" data-action="bill-filter" data-filter="' + v + '">' + l + "</button>"
    ).join("") + "</div>" +
    '<div class="search-box">' + icon("search") +
      '<input id="billSearch" type="search" placeholder="Bill search karo — code, table, naam ya dish…" value="' + esc(billSearch) + '"></div>' +
    '<div class="daily-total">' + icon("indianRupee") + " Is period ka total: " + money(total) +
      ' <span style="font-weight:700;font-size:15px">• ' + bills.length + " bill</span></div>" +
    (bills.length ? body : '<p class="empty">Is period mein koi bill nahi hai.</p>');
}
function mgrMenuHtml() {
  const editing = editingDishId ? state.menu.find((d) => d.id === editingDishId) : null;
  const form = '<div class="panel"><h3>' + icon(editing ? "pencil" : "plus") + " " +
      (editing ? "Dish Edit Karo" : "Nayi Dish Add Karo") + "</h3>" +
    '<label class="lbl" for="dishName">Dish ka naam</label>' +
    '<input class="field" id="dishName" placeholder="Jaise: Veg Kolhapuri" value="' + esc(editing ? editing.name : "") + '">' +
    '<div class="form-grid">' +
      '<div><label class="lbl" for="dishPrice">Price (₹)</label>' +
      '<input class="field" id="dishPrice" type="number" min="1" placeholder="249" value="' + (editing ? editing.price : "") + '"></div>' +
      '<div><label class="lbl" for="dishCat">Category</label>' +
      '<input class="field" id="dishCat" placeholder="Main Course" value="' + esc(editing ? editing.cat : "") + '"></div>' +
    "</div>" +
    '<div class="form-grid">' +
      '<div><label class="lbl" for="dishVeg">Veg / Non-veg</label>' +
      '<select class="field" id="dishVeg">' +
        '<option value="veg"' + (!editing || editing.veg ? " selected" : "") + ">Veg</option>" +
        '<option value="nonveg"' + (editing && !editing.veg ? " selected" : "") + ">Non-veg</option></select></div>" +
      '<div><label class="lbl" for="dishImg">Photo URL</label>' +
      '<input class="field" id="dishImg" placeholder="https://… (optional)" value="' + esc(editing ? editing.img || "" : "") + '"></div>' +
    "</div>" +
    '<label class="lbl" for="dishDesc">Description</label>' +
    '<input class="field" id="dishDesc" placeholder="Chhoti si description" value="' + esc(editing ? editing.desc : "") + '">' +
    '<div class="inline-form">' +
      '<button class="btn btn-orange" data-action="save-dish">' + icon("check", "sm") + " " +
        (editing ? "Changes Save Karo" : "Dish Add Karo") + "</button>" +
      (editing ? '<button class="btn btn-ghost" data-action="cancel-edit">Cancel</button>' : "") +
    "</div></div>";
  const rows = state.menu.map((d) =>
    '<div class="menu-edit-row">' +
      (d.img ? '<img src="' + esc(d.img) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : "") +
      '<div class="grow"><b>' + esc(d.name) + "</b>" +
      '<div class="meta">' + esc(d.cat) + " • " + (d.veg ? "Veg" : "Non-veg") +
      (d.bestseller ? " • Bestseller" : "") +
      (d.soldOut ? ' • <b style="color:#ff9a86">SOLD OUT</b>' : "") + "</div></div>" +
      '<input type="number" min="1" value="' + d.price + '" data-price="' + d.id + '" title="Price ₹" aria-label="Price">' +
      '<div><label class="switch" title="Sold out"><input type="checkbox" data-soldout="' + d.id + '"' +
        (d.soldOut ? " checked" : "") + "><i></i></label>" +
        '<div class="switch-label">SOLD OUT</div></div>' +
      '<button class="icon-btn" data-action="edit-dish" data-id="' + d.id + '" aria-label="Edit karo">' + icon("pencil", "sm") + "</button>" +
      '<button class="icon-btn danger" data-action="delete-dish" data-id="' + d.id + '" aria-label="Delete karo">' + icon("trash", "sm") + "</button>" +
    "</div>"
  ).join("");
  return '<h3 class="section-title">' + icon("clipboard") + ' Menu Manage Karo</h3>' + form +
    '<div style="height:18px"></div>' + rows +
    '<p class="note">Price badalte hi customer menu mein naya price dikhega. Switch ON = dish Sold Out.</p>' +
    mgrSettingsPanelsHtml() +
    '<div class="panel"><h3>' + icon("refresh") + ' Demo Data Reset</h3>' +
      '<p class="note">Saare orders, bills aur requests saaf ho jayenge, menu sample wala wapas aa jayega. PIN aur default time bacha rahega.</p>' +
      '<button class="btn" data-action="reset-demo" style="background:linear-gradient(135deg,#c0392b,#922b21);color:#fff;margin-top:12px">' +
      icon("trash", "sm") + " Reset Karo</button></div>";
}
function managerHtml() {
  const live = ordersByStatus(["new", "preparing", "ready"]).length;
  const pending = ordersByStatus(["payment_pending"]).length;
  const tabs = [
    ["live", "flame", "Live Orders", live],
    ["pending", "wallet", "Payment Pending", pending],
    ["bills", "receipt", "Bills Record", 0],
    ["menu", "clipboard", "Menu Manage Karo", 0]
  ];
  const content = mgrTab === "live" ? mgrLiveHtml()
    : mgrTab === "pending" ? mgrPendingHtml()
    : mgrTab === "bills" ? mgrBillsHtml()
    : mgrMenuHtml();
  return topbarHtml("manager") +
    '<div class="wrap">' +
      mgrStatsHtml() +
      '<div class="chips mgr-tabs">' + tabs.map(([v, ic, l, n]) =>
        '<button class="chip' + (mgrTab === v ? " active" : "") + '" data-action="mgr-tab" data-tab="' + v + '">' +
          icon(ic, "sm") + " " + l + (n ? ' <span class="count">' + n + "</span>" : "") + "</button>"
      ).join("") + "</div>" +
      content +
    "</div>";
}

/* Manager alerts: beep + vibrate + wake lock */
let audioCtx = null;
let wakeLock = null;
function ensureAudio() {
  if (soundMuted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch (e) {}
}
function playTone(freq, delay, dur, vol, type) {
  if (soundMuted) return;
  ensureAudio();
  if (!audioCtx) return;
  try {
    const t0 = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.type = type || "sine";
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.22));
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + (dur || 0.22) + 0.03);
  } catch (e) {}
}
function vibrate(pattern) {
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
}
function playChime(kind) {
  if (kind === "add") { playTone(660, 0, 0.14, 0.1); vibrate(10); }
  else if (kind === "confirmed") { playTone(784, 0, 0.24, 0.16); playTone(1046, 0.14, 0.32, 0.16); vibrate([30, 40, 30]); }
  else if (kind === "ready") { playTone(880, 0, 0.26, 0.18); playTone(1174, 0.16, 0.38, 0.18); vibrate([60, 50, 60]); }
  else if (kind === "paid") { playTone(784, 0, 0.22, 0.15); playTone(988, 0.13, 0.34, 0.15); }
  else if (kind === "bell") { playTone(988, 0, 0.3, 0.2, "triangle"); playTone(988, 0.34, 0.42, 0.2, "triangle"); }
}
function beepNewOrder() { playChime("bell"); }
document.addEventListener("pointerdown", function firstTapAudio() {
  ensureAudio();
  document.removeEventListener("pointerdown", firstTapAudio);
});
function requestWakeLock() {
  if (mode !== "manager" || !mgrUnlocked) return;
  if (!("wakeLock" in navigator)) return;
  navigator.wakeLock.request("screen").then((lock) => {
    wakeLock = lock;
    lock.addEventListener("release", () => { wakeLock = null; });
  }).catch(() => {});
}
function onNewOrdersArrived(newOrders) {
  if (mode === "manager" && mgrUnlocked) {
    beepNewOrder();
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    toast("Naya order aaya hai — Table " + newOrders[0].table);
  }
}

/* ============================================================
   RENDER + EVENTS + INIT
   ============================================================ */
function captureUiState() {
  const inputs = {};
  document.querySelectorAll("#app input, #app select, #app textarea").forEach((el) => {
    if (!el.id) return;
    inputs[el.id] = el.type === "checkbox" ? { checked: el.checked } : { value: el.value };
  });
  const rail = document.querySelector(".rail");
  const sheet = document.querySelector("#modalRoot .sheet");
  const active = document.activeElement;
  return {
    scrollY: window.scrollY,
    railLeft: rail ? rail.scrollLeft : null,
    sheetTop: sheet ? sheet.scrollTop : null,
    inputs: inputs,
    focusId: active && active.id ? active.id : null,
    selStart: active && typeof active.selectionStart === "number" ? active.selectionStart : null,
    selEnd: active && typeof active.selectionEnd === "number" ? active.selectionEnd : null
  };
}
function restoreUiState(ui) {
  Object.keys(ui.inputs).forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const saved = ui.inputs[id];
    if (el.type === "checkbox") el.checked = !!saved.checked;
    else if (document.activeElement !== el || el.value !== saved.value) el.value = saved.value;
  });
  const rail = document.querySelector(".rail");
  if (rail && ui.railLeft !== null) rail.scrollLeft = ui.railLeft;
  const sheet = document.querySelector("#modalRoot .sheet");
  if (sheet && ui.sheetTop !== null) sheet.scrollTop = ui.sheetTop;
  const topbar = document.querySelector(".topbar");
  if (topbar) document.documentElement.style.setProperty("--topbar-h", topbar.offsetHeight + "px");
  if (ui.focusId) {
    const el = document.getElementById(ui.focusId);
    if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")) {
      el.focus({ preventScroll: true });
      if (ui.selStart !== null) {
        try { el.setSelectionRange(ui.selStart, ui.selEnd); } catch (e) {}
      }
    }
  }
  window.scrollTo(0, ui.scrollY);
  updateSyncUi();
}
function renderAll() {
  const app = $("#app");
  const ui = captureUiState();
  if (mode === "chooser") app.innerHTML = chooserHtml();
  else if (mode === "customer") app.innerHTML = customerHtml();
  else if (mode === "pin") app.innerHTML = pinGateHtml();
  else if (mode === "manager" && mgrUnlocked) app.innerHTML = managerHtml();
  bindDynamicInputs();
  restoreUiState(ui);
  rollTotals();
  setupReveal();
}
function rollTotals() {
  document.querySelectorAll("[data-roll]").forEach((el) => {
    const key = el.dataset.roll;
    const target = num(el.dataset.rollValue, 0);
    const from = lastRollValues[key];
    lastRollValues[key] = target;
    if (from === undefined || from === target ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = money(target);
      return;
    }
    const t0 = performance.now(), dur = 380;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = money(from + (target - from) * eased);
      if (p < 1 && el.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
let revealObserver = null;
function setupReveal() {
  const cards = document.querySelectorAll(".dish.reveal:not(.in)");
  if (!cards.length) return;
  if (!("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    cards.forEach((c) => { c.classList.add("in"); if (c.dataset.dishId) revealedDishIds.add(c.dataset.dishId); });
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          if (en.target.dataset.dishId) revealedDishIds.add(en.target.dataset.dishId);
          revealObserver.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
  }
  cards.forEach((c) => revealObserver.observe(c));
}
function showMode(next) {
  mode = next;
  closeModal();
  renderAll();
  window.scrollTo({ top: 0 });
  if (next === "pin") setTimeout(() => { const p = $("#pinInput"); if (p) p.focus(); }, 60);
}
function bindDynamicInputs() {
  const s = $("#searchInput");
  if (s) s.addEventListener("input", (e) => { searchQuery = e.target.value; renderAll(); });
  const bs = $("#billSearch");
  if (bs) bs.addEventListener("input", (e) => { billSearch = e.target.value; renderAll(); });
  const pin = $("#pinInput");
  if (pin) pin.addEventListener("keydown", (e) => { if (e.key === "Enter") tryPin(); });
  $$("[data-price]").forEach((inp) => inp.onchange = () => {
    const d = state.menu.find((x) => x.id === inp.dataset.price);
    const v = parseInt(inp.value, 10);
    if (d && v > 0) { d.price = v; saveState({ menu: true }); renderAll(); toast(d.name + " ka price " + money(v) + " ho gaya"); }
  });
  $$("[data-soldout]").forEach((c) => c.onchange = () => {
    const d = state.menu.find((x) => x.id === c.dataset.soldout);
    if (d) {
      d.soldOut = c.checked; saveState({ menu: true }); renderAll();
      toast(c.checked ? d.name + " Sold Out" : d.name + " wapas available");
    }
  });
}
function tryPin() {
  const input = $("#pinInput");
  if (!input) return;
  if (input.value.trim() === String(state.settings.pin)) {
    mgrUnlocked = true;
    ensureAudio();
    showMode("manager");
    requestWakeLock();
    toast("Manager mode khul gaya");
  } else {
    const err = $("#pinError");
    if (err) err.classList.remove("hidden");
    input.value = "";
    input.classList.remove("shake");
    void input.offsetWidth;
    input.classList.add("shake");
    input.focus();
  }
}
function findOrder(id) { return state.orders.find((o) => o.id === id); }

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  const id = el.dataset.id;

  if (action === "toggle-mute") {
    soundMuted = !soundMuted;
    try { localStorage.setItem("angaara_muted", soundMuted ? "1" : "0"); } catch (e) {}
    renderAll();
    toast(soundMuted ? "Awaaz band ho gayi" : "Awaaz on ho gayi");
    if (!soundMuted) playChime("add");
  }
  else if (action === "morph-plus" || action === "morph-minus") {
    const d = state.menu.find((x) => x.id === id);
    if (!d || d.soldOut) return;
    if (action === "morph-plus") {
      const rect = el.getBoundingClientRect();
      addLineToCart(d, 1, categoryOptions(d).spice ? SPICE[1] : "", [], "");
      flyToCartRect(rect);
      playChime("add");
    } else {
      const lines = cart.filter((c) => c.dishId === d.id);
      const line = lines[lines.length - 1];
      if (line) {
        const unit = line.lineTotal / line.qty;
        line.qty -= 1;
        if (line.qty <= 0) cart = cart.filter((c) => c.key !== line.key);
        else line.lineTotal = unit * line.qty;
        saveCart(); renderAll();
      }
    }
  }
  else if (action === "upsell-add") {
    const d = state.menu.find((x) => x.id === id);
    if (d && !d.soldOut) {
      const rect = el.getBoundingClientRect();
      addLineToCart(d, 1, categoryOptions(d).spice ? SPICE[1] : "", [], "");
      renderCartSheet();
      flyToCartRect(rect);
      playChime("add");
      toast(d.name + " jod diya!");
    }
  }
  else if (action === "split-plus" || action === "split-minus") {
    const cur = clamp(Math.round(num(splitCounts[id], 2)), 1, 20);
    splitCounts[id] = clamp(cur + (action === "split-plus" ? 1 : -1), 1, 20);
    try { localStorage.setItem("angaara_split", JSON.stringify(splitCounts)); } catch (e) {}
    renderAll();
  }
  else if (action === "accept-chip") {
    const input = document.getElementById("mins-" + id);
    if (input) input.value = el.dataset.mins;
    const card = el.closest(".order-card");
    if (card) card.querySelectorAll(".time-chip").forEach((c) =>
      c.classList.toggle("active", c.dataset.mins === el.dataset.mins));
  }
  else if (action === "choose-customer") { custTab = "menu"; showMode("customer"); }
  else if (action === "choose-manager") showMode(mgrUnlocked ? "manager" : "pin");
  else if (action === "switch-mode") showMode("chooser");
  else if (action === "mgr-lock") { mgrUnlocked = false; showMode("chooser"); toast("Manager mode lock ho gaya"); }
  else if (action === "pin-submit") tryPin();
  else if (action === "cust-tab") { custTab = el.dataset.tab; renderAll(); window.scrollTo({ top: 0 }); }
  else if (action === "veg-toggle") { vegOnly = !vegOnly; renderAll(); }
  else if (action === "category") { activeCategory = el.dataset.cat; renderAll(); }
  else if (action === "customize") openDish(id);
  else if (action === "quick-add") {
    const d = state.menu.find((x) => x.id === id);
    if (d && !d.soldOut) {
      const rect = el.getBoundingClientRect();
      addLineToCart(d, 1, categoryOptions(d).spice ? SPICE[1] : "", [], "");
      flyToCartRect(rect);
      playChime("add");
      toast(d.name + " cart mein gaya!");
    }
  }
  else if (action === "spice") { modalSpice = el.dataset.spice; modalNote = ($("#kitchenNote") || {}).value || ""; renderDishSheet(); }
  else if (action === "qty-minus") { modalQty = Math.max(1, modalQty - 1); modalNote = ($("#kitchenNote") || {}).value || ""; renderDishSheet(); }
  else if (action === "qty-plus") { modalQty = Math.min(20, modalQty + 1); modalNote = ($("#kitchenNote") || {}).value || ""; renderDishSheet(); }
  else if (action === "add-to-cart") {
    if (!modalDish) return;
    const note = ($("#kitchenNote") || {}).value || "";
    const name = modalDish.name;
    const rect = el.getBoundingClientRect();
    addLineToCart(modalDish, modalQty, modalSpice, modalAddons, note.trim());
    closeModal();
    flyToCartRect(rect);
    playChime("add");
    toast(name + " cart mein gaya!");
  }
  else if (action === "open-cart") openCart();
  else if (action === "close-modal") closeModal();
  else if (action === "cart-plus") changeCartQty(el.dataset.key, 1);
  else if (action === "cart-minus") changeCartQty(el.dataset.key, -1);
  else if (action === "table") {
    selectedTable = parseInt(el.dataset.table, 10);
    localStorage.setItem(TABLE_KEY, String(selectedTable));
    cartName = ($("#custName") || {}).value || cartName;
    cartNote = ($("#orderNote") || {}).value || cartNote;
    renderCartSheet();
  }
  else if (action === "place-order") {
    cartName = ($("#custName") || {}).value || "";
    cartNote = ($("#orderNote") || {}).value || "";
    placeOrder();
  }
  else if (action === "success-ok") { closeModal(); custTab = "orders"; renderAll(); window.scrollTo({ top: 0 }); }
  else if (action === "service") openService(el.dataset.type);
  else if (action === "svc-table") {
    selectedTable = parseInt(el.dataset.table, 10);
    localStorage.setItem(TABLE_KEY, String(selectedTable));
    openService(serviceType);
  }
  else if (action === "svc-send") {
    if (!selectedTable || !serviceType) return;
    if (!canSendService(serviceType)) {
      closeModal();
      toast("Staff ko bata diya gaya hai ✓");
      return;
    }
    markServiceSent(serviceType);
    state.serviceRequests.push({
      id: uid("req_"), table: selectedTable, type: serviceType,
      label: SERVICE_LABEL[serviceType] || serviceType,
      status: "open", customerToken: customerToken, createdAt: Date.now(), updatedAt: Date.now()
    });
    saveState(); closeModal();
    playChime("add");
    toast("Staff ko bata diya gaya hai ✓");
    renderAll();
  }
  /* Manager */
  else if (action === "mgr-tab") { mgrTab = el.dataset.tab; renderAll(); }
  else if (action === "live-filter") { liveFilter = el.dataset.filter; renderAll(); }
  else if (action === "bill-filter") { billFilter = el.dataset.filter; renderAll(); }
  else if (action === "accept") {
    const o = findOrder(id);
    if (!o || o.status !== "new") return;
    const input = document.getElementById("mins-" + o.id);
    let mins = parseInt(input && input.value, 10);
    if (!mins || mins < 1) mins = state.settings.defaultMinutes;
    mins = Math.min(180, mins);
    o.status = "preparing"; o.acceptedAt = Date.now(); o.processingMinutes = mins;
    o.etaAt = o.acceptedAt + mins * 60000; touchOrder(o);
    saveState(); renderAll();
    toast("Accept ho gaya — customer ko " + mins + " minute dikh raha hai");
  }
  else if (action === "update-time") {
    const o = findOrder(id);
    if (!o || o.status !== "preparing") return;
    const input = document.getElementById("updmins-" + o.id);
    let mins = parseInt(input && input.value, 10);
    if (!mins || mins < 1) { toast("Sahi time daalo"); return; }
    mins = Math.min(180, mins);
    o.processingMinutes = mins;
    o.etaAt = Date.now() + mins * 60000;
    touchOrder(o);
    saveState(); renderAll();
    toast("Time update ho gaya — customer ko ab se " + mins + " minute dikh raha hai");
  }
  else if (action === "ready") {
    const o = findOrder(id);
    if (!o || o.status !== "preparing") return;
    o.status = "ready"; o.readyAt = Date.now(); touchOrder(o);
    saveState(); renderAll();
    toast("Customer ko Ready ka signal gaya");
  }
  else if (action === "to-pending") {
    const o = findOrder(id);
    if (!o || o.status !== "ready") return;
    o.status = "payment_pending"; o.paymentPendingAt = Date.now(); touchOrder(o);
    saveState(); renderAll();
    toast("Order Payment Pending mein gaya");
  }
  else if (action === "paid") {
    const o = findOrder(id);
    if (!o || o.status !== "payment_pending") return;
    o.status = "paid"; o.paidAt = Date.now(); touchOrder(o);
    saveState(); renderAll();
    playChime("paid");
    toast("Paid! Bill Bills Record mein save ho gaya");
  }
  else if (action === "cancel-order") {
    const o = findOrder(id);
    if (!o || o.status !== "new") return;
    if (!confirm("Order " + o.code + " (Table " + o.table + ") cancel karna hai?")) return;
    o.status = "cancelled"; touchOrder(o);
    saveState(); renderAll();
    toast("Order cancel ho gaya");
  }
  else if (action === "req-done") {
    const r = state.serviceRequests.find((x) => x.id === id);
    if (r) { r.status = "done"; r.updatedAt = Date.now(); saveState(); renderAll(); }
  }
  else if (action === "save-default-mins") {
    const v = parseInt(($("#defaultMins") || {}).value, 10);
    if (v >= 1 && v <= 180) {
      state.settings.defaultMinutes = v; saveState({ settings: true }); renderAll();
      toast("Default Average Time " + v + " minute set ho gaya");
    } else toast("1 se 180 ke beech ka time daalo");
  }
  else if (action === "save-pin") {
    const a = (($("#newPin") || {}).value || "").trim();
    const b = (($("#newPin2") || {}).value || "").trim();
    if (!/^\d{4,8}$/.test(a)) { toast("PIN 4-8 digit ka hona chahiye"); return; }
    if (a !== b) { toast("Dono PIN match nahi kar rahe"); return; }
    state.settings.pin = a; state.settings.pinIsDefault = false;
    saveState({ settings: true }); renderAll();
    toast("PIN badal gaya — naya PIN yaad rakhna!");
  }
  else if (action === "edit-dish") {
    editingDishId = id; renderAll();
    const f = $("#dishName"); if (f) { f.scrollIntoView({ behavior: "smooth", block: "center" }); f.focus(); }
  }
  else if (action === "cancel-edit") { editingDishId = null; renderAll(); }
  else if (action === "delete-dish") {
    const d = state.menu.find((x) => x.id === id);
    if (!d) return;
    if (!confirm(d.name + " menu se delete karna hai?")) return;
    state.menu = state.menu.filter((x) => x.id !== id);
    if (editingDishId === id) editingDishId = null;
    saveState({ menu: true }); renderAll();
    toast(d.name + " delete ho gayi");
  }
  else if (action === "save-dish") {
    const name = (($("#dishName") || {}).value || "").trim();
    const price = parseInt(($("#dishPrice") || {}).value, 10);
    if (!name || !price) { toast("Dish ka naam aur price zaroor daalo"); return; }
    const data = {
      name: name, price: price,
      cat: (($("#dishCat") || {}).value || "").trim() || "Main Course",
      veg: (($("#dishVeg") || {}).value || "veg") === "veg",
      img: (($("#dishImg") || {}).value || "").trim(),
      desc: (($("#dishDesc") || {}).value || "").trim() || "Chef special"
    };
    if (editingDishId) {
      const d = state.menu.find((x) => x.id === editingDishId);
      if (d) Object.assign(d, data);
      editingDishId = null;
      toast(name + " update ho gayi");
    } else {
      state.menu.push(Object.assign({
        id: uid("dish_"), emoji: "🍛", spicy: 0, imageKey: "custom",
        bestseller: false, soldOut: false,
        grad: "linear-gradient(135deg,#8a3a00,#e06500)"
      }, data));
      toast(name + " menu mein add ho gayi");
    }
    saveState({ menu: true }); renderAll();
  }
  else if (action === "reset-demo") {
    if (!confirm("Pakka reset karna hai? Saare orders aur bills saaf ho jayenge.")) return;
    const keepSettings = state.settings;
    state = defaultState();
    state.settings = keepSettings;
    state._resetAt = Date.now();
    state._menuUpdatedAt = Date.now();
    state._settingsUpdatedAt = Date.now();
    knownOrderIds = new Set();
    editingDishId = null; mgrTab = "live"; liveFilter = "sab";
    saveState({ menu: true, settings: true }); renderAll();
    toast("Demo reset ho gaya");
  }
});

/* Countdown ticker + halka status refresh */
setInterval(() => {
  document.querySelectorAll("[data-countdown]").forEach((el) => {
    const o = state.orders.find((x) => x.id === el.dataset.countdown);
    if (o && o.status === "preparing") el.textContent = countdownText(o);
  });
  document.querySelectorAll("[data-countdown-clock]").forEach((el) => {
    const o = state.orders.find((x) => x.id === el.dataset.countdownClock);
    if (o && o.status === "preparing") el.textContent = mmssText(o);
  });
  document.querySelectorAll("[data-ring]").forEach((el) => {
    const o = state.orders.find((x) => x.id === el.dataset.ring);
    if (!o) return;
    const c = 2 * Math.PI * 34;
    el.style.strokeDashoffset = (c * (1 - ringProgress(o))).toFixed(1);
  });
  document.querySelectorAll("[data-ring-text]").forEach((el) => {
    const o = state.orders.find((x) => x.id === el.dataset.ringText);
    if (o && o.status === "preparing") {
      const mins = remainingMinutes(o);
      el.textContent = mins === null ? "•" : "~" + mins + " min";
    }
  });
}, 1000);

/* QR entry: ?t=7 customer seedha, #manager PIN gate */
(function initEntry() {
  try {
    const params = new URLSearchParams(window.location.search);
    const t = parseInt(params.get("t") || "", 10);
    if (t >= 1 && t <= 12) {
      qrTableVisitor = true;
      selectedTable = t;
      localStorage.setItem(TABLE_KEY, String(t));
      mode = "customer";
      custTab = "menu";
    } else if (window.location.hash === "#manager") {
      mode = mgrUnlocked ? "manager" : "pin";
    }
  } catch (e) {}
})();
state.orders.forEach((o) => { knownOrderStatuses[o.id] = o.status; });
renderAll();
if (qrTableVisitor) {
  try {
    const key = "angaara_qr_toast_" + selectedTable;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      setTimeout(() => toast("Table " + selectedTable + " connected · Khush aamdeed"), 450);
    }
  } catch (e) {
    setTimeout(() => toast("Table " + selectedTable + " connected · Khush aamdeed"), 450);
  }
}
if (mode === "pin") setTimeout(() => { const p = $("#pinInput"); if (p) p.focus(); }, 60);
if (state._migrated) { delete state._migrated; saveState({ menu: true }); }
