# Six Seasons Restaurant — Key Features Overview (`KEY_FEATURES.md`)

**Six Seasons Restaurant (সিক্স সিজনস)** — Dhanmondi, Dhaka-এর জন্য তৈরি সম্পূর্ণ ফুল-স্ট্যাক রেস্টুরেন্ট ওয়েবসাইট, অনলাইন অর্ডারিং সিস্টেম, কিচেন ডিসপ্লে এবং অ্যাডমিন ম্যানেজমেন্ট প্ল্যাটফর্মের মূল ফিচারগুলোর তালিকা:

---

## ১. ভিজ্যুয়াল, ৩ডি ও কাস্টমার এক্সপেরিয়েন্স (Frontend & Design)
- **Warm Cream & Maroon-Gold Luxury Theme:** কাস্টম ডিজাইন করা ক্রিম, মেরুন ও গোল্ড থিম—ডেস্কটপ ও মোবাইলে ৬০fps স্মুথ পারফরম্যান্স।
- **3D Hero Stage & Spotlight Ring:** রেস্টুরেন্ট হিরো সেকশনে ৩ডি কালিনারি স্টেজ, ঘূর্ণায়মান জ্যামিতিক গোল্ড রিং এবং কাস্টম মেরুন-গোল্ড SVG ডাইনিং ব্যাজ (`CustomDiningBadges.tsx`)।
- **Rotating 6-Dish Platter & 3D Cylinder Carousel:** স্ক্রল করলে বেরিয়ে আসা ঘূর্ণায়মান ৬-ডিশ প্লেট শোকেস এবং হাত দিয়ে/মাউস দিয়ে ঘোরানো যায় এমন ৩ডি সিলিন্ডার ডিশ রিং (সরাসরি অর্ডারে যোগ করার সুবিধাসহ)।
- **Bilingual Support (English / বাংলা):** এক ক্লিকে পুরো নেভিগেশন ও মূল কন্টেন্ট ইংরেজি ও বাংলায় পরিবর্তন করার সুবিধা।
- **One-Time Session Intro Splash & Font Scale Toggle:** সেশন প্রতি মাত্র একবার স্মুথ ইন্ট্রো অ্যানিমেশন, এবং ন্যাভবারে টেক্সট সাইজ ছোট/বড় (`A / A+ / A−`) করার কন্ট্রোল।

---

## ২. ডিজিটাল মেনু, অর্ডারিং ও চেকআউট
- **190+ Dish Interactive Digital Menu:** ক্যাটাগরি, ঝালের মাত্রা (*No Spice* থেকে *Extra Spicy*), সার্ভিং সাইজ (*1:1*, *1:2*, *1:3*), ১০০% হালাল ব্যাজ, এবং সার্চ শর্টকাট (`/`)।
- **3-Step Combo / Platter Builder:** কাস্টমাররা নিজেরাই ১টি রাইস/নুডলস বেজ + ২টি মেইন ডিশ + ১টি ড্রিঙ্ক/ডেজার্ট বেছে কাস্টম প্ল্যাটার বানিয়ে কার্টে যোগ করতে পারবেন।
- **Print / Save PDF Menu:** `/menu` পেজ থেকেই পুরো মেনু A4 সাইজে ব্র্যান্ডেড হেডারসহ PDF হিসেবে সেভ বা প্রিন্ট করা যায়।
- **Smart Cart Drawer:** স্লাইড-আউট কার্ট ড্রয়ারে আইটেমপ্রতি স্পেশাল নোট (*"extra spicy"*, *"no onions"*), **"Complete Your Meal"** আপসেল সাজেশন, লাইভ কুপন ভ্যালিডেশন, এবং ১-ক্লিক WhatsApp অর্ডার।
- **Scheduled Pre-Orders:** *ASAP* ছাড়াও *Lunch (1:30 PM)*, *Iftar / Evening (6:00 PM)*, *Dinner (7:30 PM)* বা কাস্টম সময়ে প্রি-অর্ডার করার সুবিধা।
- **One-Tap "Order Again" & Saved Guest Info:** কাস্টমারের নাম, ফোন, ঠিকানা ও শেষ ৩টি অর্ডার ব্রাউজারে সেভ থাকে—ফলে এক ক্লিকেই পুরনো অর্ডার রি-অর্ডার করা যায়।
- **Multi-Channel & Multi-Payment Checkout:** Direct / Foodpanda / Pathao চ্যানেল, Delivery Zone অটো-ফি, Dine-In Table QR ডিটেকশন, এবং **SSLCommerz / bKash / Nagad / Cash on Delivery** সাপোর্ট।
- **Live Order Tracker (`/order` & `/track`):** অর্ডার প্লেস করার পর রিয়েল-টাইম স্ট্যাটাস (*Order Placed → Preparing → Out for Delivery → Delivered*)।

---

## ৩. টেবিল রিজার্ভেশন, রিভিউ ও ইন্টারেকশন
- **Table Reservation (11 AM – 11 PM):** সময় যাচাইসহ টেবিল বুকিং এবং বুকিং কনফার্মেশন কোড।
- **Guest Reviews & Contact Box:** ইমেইলসহ রিভিউ সাবমিশন, গ্যালারি শোকেস, FAQ এবং ১-ক্লিক WhatsApp সাপোর্ট।

---

## ৪. স্টাফ পোর্টাল, কিচেন ডিসপ্লে ও অটোমেশন (`/staff-portal` & `/kitchen`)
- **Role-Based Access Control (RBAC):** `owner`, `cashier` এবং `kitchen`—তিনটি আলাদা স্টাফ রোল ও `scrypt` + `HttpOnly` কুকি সিকিউরিটি।
- **Live Orders & Sound Alerts:** নতুন অর্ডার এলে সাউন্ড অ্যালার্ট, এক ক্লিকে স্ট্যাটাস পরিবর্তন, এবং bKash/Nagad/SSLCommerz পেমেন্ট ভেরিফিকেশন।
- **Dedicated Kitchen Display System (`/kitchen`):** রান্নাঘরের টিভি বা ট্যাবলেটের জন্য বড় ফন্টের লাইভ অর্ডার বোর্ড।
- **1-Click Kitchen KOT & 80mm Crest Receipt:** Six Seasons ক্রেস্ট লোগোযুক্ত থার্মাল ৮০মিমি কাস্টমার বিল এবং শেফের জন্য স্পেশাল-নোটসহ Kitchen KOT প্রিন্ট।
- **Automated Chef & Customer Webhooks:** অর্ডার আসার সাথে সাথে শেফের Telegram/WhatsApp/Slack/n8n-এ অটোমেটিক কিচেন টিকিট এবং কাস্টমারের ফোনে SMS/WhatsApp কনফার্মেশন পাঠানো।
- **Google Sheets & Excel Daily Auto-Sync:** প্রতিদিন রাত ১১:১০ PM (Dhaka Time)-এ সারাদিনের সেলস, ৫% ভ্যাট, পেমেন্ট ও টপ ডিশের হিসাব অটোমেটিক Google Sheet বা Excel-এ সিঙ্ক হয় (সাথে ম্যানুয়াল সিঙ্ক ও CSV এক্সপোর্ট)।
- **Full Site Customizer, Media Manager & Ops Tools:** কোডিং ছাড়াই যেকোনো টেক্সট, কালার থিম, লোগো, ফ্যাভিকন, হিরো/গ্যালারি/ডিশ ছবি, কুপন, বাল্ক প্রাইস, টেবিল QR কার্ড, সেলস রিপোর্ট, অডিট লগ এবং SQLite ডেটাবেস ব্যাকআপ।

---

## ৫. সিকিউরিটি ও ডিপ্লয়মেন্ট রেডি
- সার্ভার-সাইড প্রাইস ও কুপন ভ্যালিডেশন, XSS/SSRF স্যানিটাইজেশন, Helmet/CSP সিকিউরিটি হেডার, CORS রেস্ট্রিকশন, Rate Limiting, এবং Render-এ `/data` Persistent Disk সাপোর্ট (`render.yaml`)।
