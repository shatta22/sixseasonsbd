# Six Seasons Restaurant — Dhanmondi, Dhaka

Full-stack restaurant website & kitchen operations platform for **Six Seasons Restaurant (সিক্স সিজনস)** at **Level-5, Concord Lily Heights, Plot-8, Road-16 (Old-27), Dhanmondi, Dhaka-1209** (Open daily **11:00 AM – 11:00 PM** · **0% Service Charge** · **5% VAT**).

---

## Features

- **Public Storefront:** 190 digitized menu items with Halal, Spice Level & Serving Size tags, Quick-View modal, Scanned Menu Card viewer, 3D Brand & VIP Flip Card showcase, Hero ember canvas, Bilingual **EN / বাংলা** switcher, Reservations, Gallery, FAQs, Google Map, and Customer Reviews.
- **Cart & Checkout:** Slide-out drawer + Haptic-style feedback toast, per-dish kitchen notes, live coupon codes, 1-click WhatsApp ordering, **SSLCommerz** online payment selector, and **4-stage Live Order Tracker**.
- **Restaurant Admin Console (`/admin`):** Live Orders with audio chime, 1-click payment verification (`Mark Paid`), **1-click Kitchen KOT & 80mm thermal receipts**, Sales & 5% VAT reconciliation report + CSV export, Reviews moderation & official replies, Coupon Manager, Website Title/Favicon/SEO customizer, Theme/Image/Video uploader, and 1-click SQLite database backup.

---

## Local Development

Requires **Node.js 22.5+ / 24** (uses built-in `node:sqlite` — no external database needed).

```bash
npm run install:all
cp .env.example .env
npm run dev
```

- **Frontend (Vite):** `http://localhost:5173`
- **Backend API (Express + SQLite):** `http://localhost:5050`
- **Tests:** `npm test`
- **Single-Server Production Test:**
  ```bash
  npm run build
  npm start
  ```

---

## Hosting on GitHub (Clean & Safe)

`.gitignore` automatically excludes `.env`, `node_modules/`, `client/dist/`, `server/uploads/`, and SQLite `*.db*` files so secrets and customer orders are never pushed.

```bash
git init
git add .
git commit -m "Initial commit: Six Seasons Restaurant website"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Every push to `main` automatically runs **GitHub Actions CI** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) to verify tests and the production TypeScript/Vite build.

> **Note on Video Asset Size:** `client/public/media/brand/walkthrough.mp4` is ~75 MB (under GitHub's 100 MB file limit, though GitHub prints a >50 MB advisory). For ultra-fast clones/deploys, you can optionally host the walkthrough MP4 on Cloudflare R2 / S3 / Bunny CDN and paste its URL in **Admin → Media, Logos & Video**.

---

## Deploying to Production

### Option 1: 1-Click Render.com Blueprint (`render.yaml`)
1. Push this repository to GitHub.
2. In **Render Dashboard → New → Blueprint**, connect your GitHub repo.
3. `render.yaml` automatically configures:
   - Node build & start (`npm run build` → `npm start`)
   - Health check at `/api/health`
   - Persistent disk mounted at `/data` (`DATA_DIR=/data`) so orders, reviews, custom images, and settings survive redeploys
   - Auto-generated strong `ADMIN_PASSWORD`

### Option 2: Docker / DigitalOcean / Any Cloud VPS (`Dockerfile` + `docker-compose.yml`)
1. Copy `.env.example` to `.env` and set a strong `ADMIN_PASSWORD` and your HTTPS domain in `CLIENT_ORIGIN=https://yourdomain.com`.
2. Start with a single command:
   ```bash
   docker compose up -d --build
   ```
3. Put **Nginx / Caddy / Cloudflare** in front of port `5050` with HTTPS enabled (`trust proxy` is already enabled in Express so SSLCommerz callbacks and OpenGraph URLs use `https://` automatically).

### Option 3: Railway / Fly.io
- Attach a persistent volume at `/data` and set environment variables:
  - `NODE_ENV=production`
  - `DATA_DIR=/data`
  - `ADMIN_PASSWORD=<strong-password>`
  - `CLIENT_ORIGIN=https://<your-domain>`

---

## Activating SSLCommerz, Foodpanda, Pathao & Social Links

Paste your credentials either in your host's environment variables (`.env`) **or** live inside **`/admin` → `Payments, Foodpanda & Socials`**:
- **SSLCommerz:** `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, `SSLCOMMERZ_IS_SANDBOX` (`0` for live)
- **Foodpanda / Pathao:** `FOODPANDA_API_KEY`, `FOODPANDA_STORE_ID`, `PATHAO_CLIENT_ID`, `PATHAO_CLIENT_SECRET`, `PATHAO_STORE_ID`
- **Social & WhatsApp:** `FACEBOOK_PAGE_URL`, `INSTAGRAM_PAGE_URL`, `WHATSAPP_NUMBER`
