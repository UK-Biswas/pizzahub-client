# 🍕 PizzaHub — Client

A premium, full-stack pizza ordering marketplace built with Next.js 16, React 19, TypeScript, Tailwind CSS v4 and shadcn/ui. PizzaHub connects hungry customers with local pizza kitchens and gives vendors and admins their own polished dashboards.

> This repository contains the **Next.js client**. The Express + MongoDB API lives in the companion [`pizzahub-server`](../pizzahub-server) repository.

---

## ✨ Features

### Public
- Editorial landing page with hero, featured slices, categories, testimonials and vendor CTA
- Browse the full menu with text search, category, location and price sorting plus pagination
- Menu item details with image gallery, vendor info, ratings, reviews and related items
- Light / dark theme toggle, responsive navigation and a custom SVG brand logo

### Authentication
- Email + password sign up / sign in powered by Better Auth
- Google OAuth sign in
- Role selection at sign up (Customer or Vendor), protected admin accounts
- Session-aware header, avatars and guarded dashboards

### Customer
- Dashboard with order stats, monthly activity chart and recent orders
- Place orders with delivery date, address and a message for the kitchen
- Order history with status filters, timeline and cancellation
- Leave a star rating and written review after an order is accepted
- Profile settings with avatar upload

### Vendor
- Overview with menu/order stats, order chart and plan usage
- Full menu management: create, edit, delete, toggle availability
- Image uploads (ImgBB) and URL-based images, up to 5 per dish
- Order management: accept or reject requests with an order timeline
- Premium subscription page with Stripe Checkout and billing history
- Free plan enforcement (3 active menu items), Premium unlimited + featured placement

### Admin
- Platform overview: users, vendors, customers, menu items, revenue and blocked accounts
- User management with search, role filters and block/unblock
- Menu moderation queue with approve, reject and delete
- Read-only transaction ledger with status filters and search
- Profile settings

---

## 🧱 Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui (base-nova), custom brand tokens |
| Auth client | Better Auth React client |
| State | React hooks + context |
| Charts | Recharts |
| Animation | Motion |
| Notifications | Sonner |
| Icons | Lucide React |
| Fonts | Fraunces (display) + Outfit (sans) |

---

## 🎨 Brand palette

Defined in `app/globals.css`:

| Token | Value | Usage |
| --- | --- | --- |
| `--primary` | `#7B1E2B` | Primary actions, headings accents |
| `--background` | `#FAF3E8` | Page background |
| `--foreground` | `#30201C` | Body text |
| `--accent` | `#E5A83B` | Highlights, Premium badges |
| `--secondary` | `#849477` | Success states, calm accents |

Both light and dark themes are fully themed.

---

## 🚀 Getting started

### 1. Requirements
- Node.js 20+
- npm 10+
- A running PizzaHub API (see `pizzahub-server/README.md`)

### 2. Install

```bash
npm install
```

### 3. Environment

Copy `.env.example` to `.env` and adjust:

```env
API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`API_URL` is the Express server origin. All `/api/*` requests are rewritten to it by `next.config.ts`, so the browser stays on the Next.js origin and Better Auth cookies + Google OAuth callbacks work correctly.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The API must be running at `API_URL` for auth, data and uploads to work.

---

## 🔐 First-run accounts

PizzaHub no longer ships with demo data. Run the setup script in the server project once to create the required MongoDB collections, indexes and the admin account:

```bash
npm run setup
```

The admin email and password come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in the server `.env`. Customers and vendors create their own accounts from the sign-up page.

To load the optional demo marketplace for local presentations (demo vendors, menu items, orders and a transaction), run the seed script with demo mode enabled:

```bash
# PowerShell
$env:SEED_DEMO_DATA="true"; npm run seed

# macOS / Linux
SEED_DEMO_DATA=true npm run seed
```

---

## 🗂️ Project structure

```
app/
├── (site)/                 # Public layout with header + footer
│   ├── page.tsx            # Landing page
│   ├── menu/               # Browse + item details
│   ├── signin|signup/      # Authentication
│   └── payment/            # Stripe success + cancel
├── dashboard/              # Authenticated app shell
│   ├── vendor/             # Overview, menu, orders, subscription, settings
│   ├── customer/           # Overview, orders, settings
│   └── admin/              # Overview, users, menu moderation, transactions
├── error.tsx               # Global error boundary
├── loading.tsx             # Route-level loader
└── not-found.tsx           # Custom 404
components/
├── auth/                   # Auth shell + Google icon
├── brand/                  # Logo + mark
├── dashboard/              # Shell, sidebar, stat cards, charts, forms
├── layout/                 # Site header, footer, theme toggle
├── menu/                   # Browser, cards, stars
├── orders/                 # Status badges
├── providers/              # Auth provider
├── shared/                 # Empty state, page loader, section heading
└── ui/                     # shadcn components
lib/
├── api.ts                  # Typed fetch wrapper + JWT token cache
├── auth-client.ts          # Better Auth React client
├── constants.ts            # Categories, sort options, statuses
├── format.ts               # Currency/date helpers
└── types.ts                # Shared TypeScript models
```

---

## 🧪 Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |

---

## ☁️ Deployment

### Vercel (client)

1. Import the repository into Vercel.
2. Set `API_URL` to your deployed API origin (e.g. `https://pizzahub-api.onrender.com`).
3. Set `NEXT_PUBLIC_APP_URL` to the Vercel domain.
4. Deploy.

### Server env pairing

On the API deployment, set:

```env
CLIENT_URL=https://your-client.vercel.app
BETTER_AUTH_URL=https://your-client.vercel.app
INTERNAL_API_URL=https://your-api.onrender.com
```

`BETTER_AUTH_URL` must be the **client** origin because Google redirects back through the proxied `/api/auth/callback/google` route.

Add the production callback URL in Google Cloud Console:

```
https://your-client.vercel.app/api/auth/callback/google
```

And create a Stripe webhook pointing at:

```
https://your-api.onrender.com/api/stripe/webhook
```

---

## 📄 License

Built for the PizzaHub assignment. Free to use and adapt.
