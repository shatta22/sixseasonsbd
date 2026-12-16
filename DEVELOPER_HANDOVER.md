# Six Seasons Restaurant — Developer Handover & Technical Guide (`DEVELOPER_HANDOVER.md`)

এই ডকুমেন্টটি **Six Seasons Restaurant (সিক্স সিজনস)**-এর সম্পূর্ণ ফুল-স্ট্যাক ওয়েব অ্যাপ্লিকেশনের টেকনিক্যাল ব্লুপ্রিন্ট। ভবিষ্যতে যেকোনো ডেভেলপার খুব দ্রুত প্রজেক্টের কাঠামো, ডেটাবেজ, API ও সেফটি নিয়মাবলি বুঝতে এটি ব্যবহার করতে পারবেন।

---

## ১. Folder & File Structure (প্রজেক্ট কাঠামো)

```text
sixseasonsbd-main/
├── package.json                      # Root scripts: install:all, dev, build, start, test
├── render.yaml                       # Render.com ডিপ্লয়মেন্ট ও Persistent Disk কনফিগ
├── ARCHITECTURE.mmd                  # End-to-End অর্ডার, নোটিফিকেশন ও ইনভয়েস ফ্লো চার্ট
├── DEVELOPER_HANDOVER.md             # টেকনিক্যাল ডেভেলপার গাইড (এই ফাইল)
├── ADMIN_USER_MANUAL.md              # স্টাফ ও ম্যানেজারদের জন্য নন-টেকনিক্যাল ম্যানুয়াল
│
├── server/                           # Express + Node.js + SQLite (node:sqlite) ব্যাকএন্ড
│   ├── package.json
│   ├── test/api.test.js              # ৮টি অটোমেটেড ইন্টিগ্রেশন টেস্ট
│   └── src/
│       ├── index.js                  # Express অ্যাপ এন্ট্রি, স্ট্যাটিক ফাইল, হেলথ ও SPA ফলব্যাক
│       ├── config/paths.js           # DB ও Uploads ডিরেক্টরি পাথ রিজলভার (Render `/data` সাপোর্ট)
│       ├── auth/auth.js              # scrypt পাসওয়ার্ড হ্যাশিং, HMAC-SHA256 টোকেন ও HttpOnly কুকি
│       ├── middleware/security.js    # Helmet/CSP হেডার, CORS, এবং Rate Limiting
│       ├── utils/sanitize.js         # XSS ও SSRF প্রোটেকশন (cleanText, isSafeAssetUrl)
│       ├── db/
│       │   ├── database.js           # SQLite স্কিমা, অটো-মাইগ্রেশন (ensureColumn) ও সিডিং
│       │   └── seedMenu.js           # ১৯০+ ডিফল্ট মেনু আইটেম, গ্যালারি ও প্রাথমিক রিভিউ
│       ├── adapters/
│       │   ├── deliveryAdapters.js   # Foodpanda ও Pathao Food API অ্যাডাপ্টার
│       │   ├── paymentAdapters.js    # SSLCommerz পেমেন্ট গেটওয়ে ইনিশিয়েশন ও ভ্যালিডেশন
│       │   ├── notificationAdapters.js # কাস্টমার SMS/WhatsApp ও শেফ কিচেন অটো-ওয়েবহুক
│       │   └── sheetsSync.js         # Google Sheets / Excel দৈনিক (11:10 PM BD) অটো-সিঙ্ক স্ক্রিপ্ট
│       └── routes/
│           ├── public.js             # পাবলিক API: মেনু, অর্ডার, কুপন, রিজার্ভেশন, রিভিউ, কনফিগ
│           └── admin.js              # প্রোটেক্টেড স্টাফ API (owner/cashier/kitchen RBAC)
│
└── client/                           # React 19 + TypeScript + Vite + Tailwind CSS v4 ফ্রন্টএন্ড
    ├── public/media/                 # ডিফল্ট ব্র্যান্ড ইমেজ, ভিডিও ও গ্যালারি অ্যাসেট
    └── src/
        ├── App.tsx                   # রাউটিং, গ্লোবাল প্রোভাইডার ও অ্যানিমেশন মাউন্ট
        ├── api.ts                    # টাইপ-সেইফ API ক্লায়েন্ট ও গেট ক্যাশে
        ├── types.ts                  # টাইপস্ক্রিপ্ট ইন্টারফেস
        ├── index.css                 # থিম ভেরিয়েবল, গ্লাস ইফেক্ট, ৩ডি ও কীফ্রেম অ্যানিমেশন
        ├── context/
        │   ├── ConfigContext.tsx     # লাইভ রেস্টুরেন্ট কনফিগ, SEO ও CSS থিম ভেরিয়েবল
        │   ├── CartContext.tsx       # কার্ট স্টেট, কুপন ডিসকাউন্ট ও লোকাল স্টোরেজ সিঙ্ক
        │   └── LanguageContext.tsx   # ইংরেজি / বাংলা (EN / বাংলা) বাইলিঙ্গুয়াল সাপোর্ট
        ├── fx/
        │   ├── EffectsCanvas.tsx     # পারফরম্যান্স গভর্নর (PerfGate, isPerfCapable)
        │   └── GsapFx.tsx            # GSAP ScrollTrigger ও কাউন্টার অ্যানিমেশন
        ├── utils/
        │   ├── printReceipt.ts       # ৮০মিমি কাস্টমার রিসিট, কিচেন KOT ও A4 মেনু PDF প্রিন্টার
        │   ├── whatsapp.ts           # ১-ক্লিক WhatsApp অর্ডার মেসেজ বিল্ডার
        │   └── scroll.ts             # Lenis স্মুথ স্ক্রল (শুধু ডেস্কটপ)
        ├── components/
        │   ├── Navbar.tsx            # গ্লাস ন্যাভিগেশন বার, ফন্ট স্কেল ও কার্ট বাটন
        │   ├── CartDrawer.tsx        # স্লাইড-আউট কার্ট, আপসেল স্ট্রিপ, কুপন ও নোটস
        │   ├── ComboPlatterBuilder.tsx # ৩-ধাপের ইন্টারঅ্যাক্টিভ প্ল্যাটার বিল্ডার
        │   ├── CustomDiningBadges.tsx  # কাস্টম মেরুন-গোল্ড SVG আইকন ও ব্যাজ
        │   ├── CylinderCarousel.tsx  # ৩ডি ড্র্যাগেবল সিলিন্ডার ডিশ শোকেস
        │   ├── HeroCulinaryStage3D.tsx # হিরো ৩ডি স্টেজ ও ফ্লোটিং স্পাইস ইলাস্ট্রেশন
        │   ├── RotatingPlateShowcase.tsx # ঘূর্ণায়মান ৬-ডিশ প্লেট শোকেস
        │   ├── AdminCustomizerTabs.tsx # সাইট কাস্টমাইজার, মিডিয়া ও মেনু এডিটর ট্যাব
        │   ├── AdminSalesReportTab.tsx # ডেইলি সেলস, ভ্যাট ও রিকনসিলিয়েশন রিপোর্ট
        │   └── AdminOpsPanels.tsx    # মিসিং ফটো, বাল্ক প্রাইস, টেবিল QR ও অডিট লগ
        └── pages/
            ├── HomePage.tsx          # ল্যান্ডিং পেজ (হিরো, ৩ডি রিং, প্লেট, রিভিউ, গ্যালারি)
            ├── MenuPage.tsx          # ডিজিটাল মেনু, প্ল্যাটার বিল্ডার ও PDF প্রিন্ট
            ├── OrderPage.tsx         # চেকআউট, শিডিউল অর্ডার, Order Again ও লাইভ ট্র্যাকার
            ├── KitchenPage.tsx       # কিচেন ডিসপ্লে সিস্টেম (`/kitchen`)
            ├── AdminPage.tsx         # প্রোটেক্টেড স্টাফ পোর্টাল (`/staff-portal`)
            └── ReservationsPage.tsx, GalleryPage.tsx, AboutPage.tsx, FaqsPage.tsx, ContactPage.tsx
```

---

## ২. Core Features & Architecture (মূল ফিচারসমূহ)

- **মেনু ম্যানেজমেন্ট ও প্ল্যাটার বিল্ডার:** ১৯০+ ডিশ SQLite-এর `menu_items` টেবিলে থাকে। প্রতিটি আইটেমে `is_halal`, `spice_level`, `serving_size` এবং প্রাইমারি/সেকেন্ডারি পোরশন প্রাইস থাকে। `ComboPlatterBuilder.tsx` আসল মেনু আইটেম থেকেই ১টি বেজ + ২টি মেইন + ১টি ড্রিঙ্ক/ডেজার্ট বেছে কার্টে যোগ করে।
- **কার্ট ও চেকআউট ফ্লো:** `CartContext.tsx` কার্টের আইটেম লোকালি সংরক্ষণ করে, কিন্তু **অর্ডার প্লেস করার সময় `server/src/routes/public.js` (`POST /api/orders`) সার্ভার সাইডে সব আইটেমের দাম, কুপন, ভ্যাট (৫%) ও ডেলিভারি জোন ফি পুনরায় হিসাব করে**—তাই ক্লায়েন্ট দিক থেকে দাম ম্যানিপুলেট করা সম্ভব নয়।
- **ইনভয়েস, KOT ও মেনু PDF জেনারেট:** `client/src/utils/printReceipt.ts`-এ ৩টি প্রিন্ট টেমপ্লেট আছে:
  1. `printKitchenKOT()` — শেফের জন্য বড় ফন্টে কিচেন অর্ডার টিকিট।
  2. `printCustomerReceipt80mm()` — থার্মাল ৮০মিমি প্রিন্টারের জন্য ক্রেস্ট লোগোযুক্ত কাস্টমার বিল।
  3. `printMenuPdf()` — A4 সাইজে সম্পূর্ণ ডিজিটাল মেনু PDF সেভ/প্রিন্ট করার টেমপ্লেট।
- **অটোমেটেড ওয়েবহুক (শেফ ও কাস্টমার):** অর্ডার তৈরি বা স্ট্যাটাস আপডেট হলে `notificationAdapters.js` ব্যাকগ্রাউন্ডে `chef_webhook_url` (শেফের টেলিগ্রাম/WhatsApp/n8n/Slack) ও `order_webhook_url` (কাস্টমার SMS/WhatsApp)-এ JSON পেলোড পাঠায়।
- **Google Sheets ও Excel দৈনিক অটো-সিঙ্ক:** `server/src/adapters/sheetsSync.js` সার্ভার চালু হলে প্রতি ১৫ মিনিটে ঢাকা সময় চেক করে এবং প্রতিদিন রাত ১১:১০ PM-এর পর `sheets_webhook_url`-এ সারাদিনের সেলস, ভ্যাট, পেমেন্ট ও টপ ডিশের সামারি পাঠায়।

---

## ৩. Where to Change What (কুইক এডিট ম্যাপ)

| কী পরিবর্তন করতে চান | কোড ছাড়াই (অ্যাডমিন প্যানেল) | কোডে কোথায় বদলাবেন |
| :--- | :--- | :--- |
| **খাবারের দাম বা নাম** | `/staff-portal` → *Menu Editor* বা *Bulk Price* | `server/src/db/seedMenu.js` (শুধু নতুন DB-র জন্য) |
| **ভ্যাট (%) বা সার্ভিস চার্জ** | `/staff-portal` → *Site Customizer* (`vat_rate`, `service_charge_rate`) | `server/src/routes/public.js` (`buildRestaurantInfo`) |
| **ডেলিভারি জোন ও চার্জ** | `/staff-portal` → *Site Customizer* (`delivery_zones` JSON) | `server/src/db/database.js` (`seedDefaults`) |
| **খোলা-বন্ধের সময়** | `/staff-portal` → *Site Customizer* (`opening_hours`) | `server/src/routes/public.js` (`openingHour24`, `closingHour24`) |
| **রিজার্ভেশনের সময়সীমা** | — | `server/src/routes/public.js` (`POST /api/reservations`) |
| **ব্যানার, ছবি, লোগো, ভিডিও** | `/staff-portal` → *Media, Logos & Video* | `client/public/media/` + `ConfigContext.tsx` |
| **কালার থিম** | `/staff-portal` → *Site Customizer* (`theme_*`) | `client/src/index.css` (`:root`) ও `public.js` (`buildMediaAndTheme`) |
| **৮০মিমি রিসিট বা KOT ডিজাইন** | — | `client/src/utils/printReceipt.ts` |
| **স্টাফ পোর্টালের URL পাথ** | `.env` → `VITE_STAFF_PORTAL_PATH` | `client/src/App.tsx` (ডিফল্ট `/staff-portal`) |

---

## ৪. Database Schema & State Management

ব্যাকএন্ডে `node:sqlite` (`WAL` মোড) ব্যবহৃত হয়েছে। `database.js`-এ `ensureColumn()` থাকার কারণে সার্ভার স্টার্ট হলেই নতুন কলাম স্বয়ংক্রিয়ভাবে যোগ হয়।

- **`settings`**: কী-ভ্যালু পেয়ার (`restaurant_name`, `vat_rate`, `theme_*`, `sslcommerz_*`, `chef_webhook_url`, `order_webhook_url` ইত্যাদি)।
- **`menu_items`**: ১৯০+ খাবার, ক্যাটাগরি, দাম, ছবি, `is_halal`, `spice_level`, `serving_size`, `is_featured`, `is_available`।
- **`orders`**: `order_code`, `customer_name`, `customer_phone`, `order_type`, `channel`, `items_json`, `subtotal`, `discount_amount`, `vat_amount`, `delivery_fee`, `total_amount`, `table_number`, `scheduled_for`, `status`, `payment_method`, `payment_status`।
- **`coupons`**: প্রোমো কোড, টাইপ (`percent` বা `fixed`), ন্যূনতম অর্ডার, মেয়াদ ও `is_active`।
- **`reservations`**, **`reviews`** (`is_approved`, `is_featured`, `is_flagged`, `admin_reply`), **`contact_messages`**, **`gallery_items`**, **`menu_pages`**।
- **`staff_users`**: ইউজারনেম, `scrypt` পাসওয়ার্ড হ্যাশ, রোল (`owner`, `cashier`, `kitchen`)।
- **`audit_log`**: লগইন, অর্ডার আপডেট ও সেটিংস পরিবর্তনের অডিট রেকর্ড।

---

## ৫. API Routes & Integrations

- **Public (`/api/*`):**
  - `GET /api/health`, `GET /api/config`
  - `GET /api/menu`, `GET /api/menu/pages`, `GET /api/gallery`, `GET /api/reviews`
  - `POST /api/coupons/validate`, `POST /api/orders`, `GET /api/orders/:orderCode`
  - `POST /api/reservations`, `POST /api/reviews`, `POST /api/contact`
  - `ALL /api/payments/sslcommerz/(success|fail|cancel)/:orderCode`
- **Admin (`/api/admin/*` — Auth Cookie/Bearer Token প্রয়োজন):**
  - `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`, `POST /api/admin/change-password`
  - `GET /api/admin/dashboard`, `PATCH /api/admin/orders/:id`, `GET /api/admin/reports`, `GET /api/admin/audit`, `GET /api/admin/backup`
  - `PUT /api/admin/settings`, `POST /api/admin/test-webhook`, `POST /api/admin/sheets-sync`, `POST /api/admin/upload-asset`
  - `POST/PATCH/DELETE` ফর `/menu-items`, `/menu-pages`, `/gallery`, `/coupons`, `/staff`, `/reviews/:id`, `/reservations/:id`

---

## ৬. Setup & Environment Variables

### লোকাল রান:
```bash
npm run install:all
npm test
npm run build
npm start
```

### প্রয়োজনীয় `.env` ভেরিয়েবল (আসল সিক্রেট ছাড়া):
- `PORT`: সার্ভার পোর্ট (ডিফল্ট `5050`)
- `NODE_ENV`: `production` বা `development`
- `ADMIN_PASSWORD`: প্রাথমিক Owner লগইন পাসওয়ার্ড (অন্তত ৮ অক্ষরের শক্তিশালী পাসওয়ার্ড দিন)
- `AUTH_SECRET`: সেশন টোকেন সাইন করার র‍্যান্ডম ৩২+ অক্ষরের সিক্রেট
- `ALLOWED_ORIGIN`: প্রোডাকশন ডোমেইন URL (CORS-এর জন্য)
- `DATA_DIR`: প্রোডাকশনে Persistent Disk পাথ (যেমন Render-এ `/data`)
- `VITE_STAFF_PORTAL_PATH`: ফ্রন্টএন্ড বিল্ডের সময় কাস্টম স্টাফ পোর্টাল রুট (ডিফল্ট `/staff-portal`)
- গেটওয়ে ও ডেলিভারি কী (চাইলে `.env` বা `/staff-portal` থেকে দেওয়া যায়): `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, `SSLCOMMERZ_SANDBOX`, `FOODPANDA_API_KEY`, `PATHAO_CLIENT_ID`, `PATHAO_CLIENT_SECRET`

---

## ৭. Gotchas, Don'ts & Troubleshooting

1. **কখনোই কার্টে ভুয়া নেগেটিভ ID (`id <= 0`) পাঠাবেন না:** `POST /api/orders` সার্ভার সাইডে `menu_items` টেবিল থেকে প্রতিটি আইটেম যাচাই করে। আইটেম DB-তে না থাকলে `400 Menu item is unavailable` এরর দেবে।
2. **`printReceipt.ts` এডিট করার সময় `escapeHtml()` বাদ দেবেন না:** কাস্টমারের নাম বা কিচেন নোট HTML ইনজেকশন (XSS) থেকে সুরক্ষিত রাখতে এটি জরুরি।
3. **`ALLOWED_SETTING_KEYS` ও `URL_SETTING_KEYS` ছাড়া নতুন সেটিং কাজ করবে না:** অ্যাডমিন সেটিংসে নতুন কী যোগ করলে `server/src/routes/admin.js`-এর এই দুটি লিস্টে অবশ্যই যোগ করতে হবে।
4. **কমন এরর `EADDRINUSE: address already in use :::5050`:** আগে থেকে পোর্ট ৫০৫০ চালু থাকলে `lsof -ti :5050 | xargs kill -9` দিয়ে বন্ধ করে পুনরায় `npm start` দিন।
5. **Render-এ ডিপ্লয়ের পর ডেটা হারানো এড়াতে:** `render.yaml`-এ `/data` পারসিস্টেন্ট ডিস্ক ও `DATA_DIR=/data` সেট করা আছে কিনা নিশ্চিত করুন।
