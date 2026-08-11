# VOGUE.IX — Production Fashion & Apparel E-Commerce Store

**VOGUE.IX** is a full-stack, production-quality fashion & apparel e-commerce store built with **React 18 + Vite + TypeScript** and backed by **Supabase (Postgres, Auth, Storage)**.

---

## Technical Stack

- **Frontend Framework:** React 18, Vite, TypeScript
- **Design Tokens & Styling:** Tailwind CSS with a custom token system (`ink`, `paper`, `sand`, `mist`, `ash`), `Playfair Display` + `Inter` typography
- **Routing:** React Router v6 with `ProtectedRoute` and `AdminRoute` layout guards
- **Server State & Data Fetching:** TanStack Query (React Query v5)
- **Client & Cart State:** Zustand with `localStorage` persistence
- **Forms & Validation:** `react-hook-form` + `zod` schema validation
- **Backend Infrastructure:** Supabase Postgres, Row Level Security (RLS), Supabase Auth, Supabase Storage (`product-images`, `avatars` buckets)
- **Payment Method:** Flexible Checkout supporting **Cash on Delivery (COD)** and **Direct Bank Transfer** (schema ready for future Stripe integration)

---

## Key Features

### 🛍️ Customer Storefront
1. **Editorial Home Page:** Hero banner, curated category cards, featured arrivals grid, atelier brand values.
2. **Interactive Catalog:** Filter by category, gender, size, color swatches, and price; search with debounced autocomplete.
3. **Product Detail View:** Multi-image gallery with color filtering, per-variant stock selector, low-stock warnings, size guide modal, customer reviews breakdown, and related products carousel.
4. **Slide-Out & Page Cart:** Quantity controls, variant swatches, subtotal & free shipping calculator.
5. **3-Step Checkout:** Saved or new shipping address, order review, payment method selection (COD / Bank Transfer), and instant order placement.
6. **Customer Account Portal:** Profile management, saved shipping addresses CRUD, order history with **live status tracking timeline** (`pending → confirmed → processing → shipped → delivered`), and saved wishlist.

### 🛡️ Protected Admin Dashboard (`profiles.role = 'admin'`)
1. **Overview & Analytics:** Real-time KPI metrics (total revenue, total orders, pending alerts, low-stock counts).
2. **Product Catalog Management:** Create, edit, archive/unarchive products; manage variant size/color/SKU/stock grid matrix; upload product imagery directly to Supabase Storage.
3. **Category Tree:** Create and manage parent/child categories.
4. **Order Fulfillment Center:** Filter all store orders, advance status through fulfillment lifecycle, and mark COD/bank payments as received.
5. **Inventory Control:** Monitor per-variant stock levels with real-time stock update controls and low-stock warning indicators.
6. **Review Moderation:** Moderate customer reviews with show/hide toggles.

---

## Database Setup & Supabase Migration Instructions

1. **Environment Configuration:**
   Create a `.env.local` file inside `vogueix-store/`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

2. **Database Migration & Seed:**
   - Run the SQL contents of [`supabase/migrations/20260811000000_initial_schema.sql`](file:///d:/Sam/vogueix-store/supabase/migrations/20260811000000_initial_schema.sql) in your Supabase SQL Editor. This sets up all 12 tables, enum types, RLS policies, and storage buckets.
   - Run [`supabase/seed.sql`](file:///d:/Sam/vogueix-store/supabase/seed.sql) to populate categories, products, color/size variants, stock quantities, and high-res imagery.

---

## Running Locally

```bash
cd vogueix-store
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Deploying with Docker

The app is a static single-page app once built, served by nginx inside the container. Supabase itself
is not containerized here — it stays as your existing hosted Supabase project; the container only serves
the frontend and talks to Supabase over the network, same as in local dev.

**Important:** Vite inlines `VITE_*` environment variables into the JS bundle at *build* time, not at
container start time. That means your Supabase URL and anon key must be passed as **build arguments**,
and a new image must be built if either value changes. (The anon key is a public key, safe to bake into
a client bundle — it's not a secret. Access control is enforced by Postgres Row Level Security, not by
hiding this key.)

### Option A — `docker compose` (recommended)

```bash
docker compose --env-file .env.local up --build
```

This reads `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` from your existing `.env.local` and builds them
into the image. The app will be available at [http://localhost:8080](http://localhost:8080).

Run in the background with `-d`, and stop it with `docker compose down`.

### Option B — plain `docker build` / `docker run`

```bash
docker build \
  --build-arg VITE_SUPABASE_URL=https://your-project.supabase.co \
  --build-arg VITE_SUPABASE_ANON_KEY=your-anon-key \
  -t vogueix-store .

docker run -p 8080:80 vogueix-store
```

Either way, open [http://localhost:8080](http://localhost:8080).

### Deploying to a server / registry

Push the built image to any container registry (Docker Hub, GHCR, ECR, etc.) and run it on any host that
can reach your Supabase project — a VM, ECS/Cloud Run, a Kubernetes cluster, or a simple `docker run` on a
VPS behind a reverse proxy for TLS. Since everything is baked in at build time, the running container has
no required environment variables — it's just a static site behind nginx.
