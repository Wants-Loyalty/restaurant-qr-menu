# 🔥 Angaara — Restaurant QR Menu

Customer QR scan karke menu dekhe, order kare; manager/staff order accept kare
processing time ke saath; khana khao pehle, **paise restaurant se nikalte samay** do.
Plain HTML/CSS/JS — koi build step nahi, GitHub Pages par seedha chalta hai.

## Features

**Do mode (shuru mein chuno):**

- **🍽️ Customer Mode** — photo/gradient menu cards, search, category chips, veg filter,
  dish par quantity + spice level + add-ons, cart mein table number (1–12) chuno,
  GST (5%) ke saath total, order karo. Customer ko **sirf apna order** dikhta hai
  (browser mein save customer token se), dusre ka kabhi nahi.
  Staff accept karte hi customer ko bada banner dikhta hai:
  **"👨‍🍳 Khana ban raha hai — processing time X minute, lagbhag Y minute aur"**
  live countdown ke saath. Ready signal, Payment Pending bill, aur
  waiter/paani/bill ki service request bhi hai.
- **👨‍🍳 Manager/Staff Mode** (PIN protected, demo PIN **1234**, andar se badal sakte ho) —
  Live Orders ("NAYA ORDER"), Accept karte samay default average time
  (Settings mein set karo, default 20 minute) ya us order ke liye alag processing time,
  Ready signal, phir order **Payment Pending** mein, Paid dabate hi **Bills Record**
  mein save (Aaj / Kal / 7 din / 30 din filter, search, period total).
  Menu manage (price badlo, sold-out toggle, nayi dish add), service requests,
  aaj ki kamai — sab ek dashboard mein.

## GitHub Pages par online karo

1. Is folder ki saari files ek GitHub repository ke **root** mein push karo
   (`index.html` root mein hona chahiye).
2. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions** chuno.
   Saath di gayi `.github/workflows/pages.yml` har push par site deploy kar degi.
3. Link milega: `https://<username>.github.io/<repo-name>/`
   Ye link seedha browser mein khulega — koi app nahi chahiye.
4. Isi link ka QR code bana kar har table par laga do
   (free QR generator se, ya browser ke "Create QR code" option se).

## Data sync — do options

### Option A: Same-device demo (default, kuch set nahi karna)

`config.js` khali chhodo. Data browser ke `localStorage` mein rehta hai aur
`BroadcastChannel` + storage events se **ek hi device/browser ke alag tabs**
mein live sync hota hai. Demo dikhane ke liye perfect hai:
ek tab Customer Mode, dusra tab Manager Mode.

> ⚠️ Is mode mein customer ke mobile ka order manager ke **alag mobile** par
> nahi dikhega. Uske liye Option B lagao.

### Option B: Cross-device live sync (Supabase, free)

Customer ka mobile → manager ka mobile, sach mein live. 5 minute ka setup:

1. [supabase.com](https://supabase.com) par free account banao, naya project banao.
2. Project → **SQL Editor** mein ye SQL chalao (table + demo RLS policies):

```sql
create table if not exists public.app_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

-- Demo policies: anon key se padhna/likhna allowed.
-- Ye DEMO-grade hai — neeche wali warning zaroor padho.
create policy "demo read"   on public.app_state
  for select to anon using (true);
create policy "demo insert" on public.app_state
  for insert to anon with check (true);
create policy "demo update" on public.app_state
  for update to anon using (true) with check (true);
```

3. Project → **Settings → API** se **Project URL** aur **anon public key** copy karo.
4. `config.js` mein bharo aur push kar do:

```js
window.ANGAARA_CONFIG = {
  supabaseUrl: "https://xxxxxxxxxxxx.supabase.co",
  supabaseAnonKey: "eyJhbGciOi...",
  supabaseTable: "app_state",
  pollMs: 3000
};
```

Bas. App poora state ek JSON row (`id = 'main'`) mein rakhti hai, har change par
save karti hai aur har 3 second mein dusre device ke changes poll karke le aati hai.
Customer aur manager dono ko **wahi ek link** kholna hai — ek Customer Mode mein,
dusra Manager Mode (PIN) mein.

## ⚠️ Security ki sachai (demo-grade hai)

- Manager PIN browser mein check hota hai. Ye **demo/shop-owner ko dikhane** ke
  liye hai — koi technical banda browser tools se data dekh/badala sakta hai.
  Asal restaurant mein lagane se pehle PIN zaroor badlo, aur serious use ke liye
  proper backend auth (Supabase Auth + per-restaurant RLS) lagana hoga.
- Supabase anon key public hoti hai; upar wali policies ke saath jiske paas link
  hai woh state padh/likh sakta hai. Demo ke liye theek hai, production ke liye nahi.
- Customer privacy (sirf apna order) UI + customer token se hai; data ek hi
  JSON blob mein hai, isliye ye bhi demo-grade hai.

## Files

| File | Kaam |
|---|---|
| `index.html` | Page structure — mode chooser, customer, manager |
| `styles.css` | Mobile-first design + animations |
| `app.js` | Poora app logic — menu, cart, orders, countdown, bills, sync |
| `config.js` | Supabase settings (khali = same-device demo) |
| `.github/workflows/pages.yml` | GitHub Pages auto-deploy |

Local test: `python3 -m http.server 8000` chala kar `http://localhost:8000` kholo.
(File ko seedha `file://` se kholne par kuch browsers mein sync kaam nahi karega.)
