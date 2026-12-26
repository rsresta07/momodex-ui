# 🥟 Momodex UI

Modern web application for **Momodex** — Nepal's premier One Bite Momo rating platform, built with **Next.js 16 (App Router)**, **React 19**, **TailwindCSS v4**, and **OpenStreetMap (Leaflet)**.

---

## 🌟 Features

- **Dual-Score Display**:
  - **Critic Score (0.0 - 5.0)**: Official admin review score along with sub-ratings for Achar, Size & Filling, and Value.
  - **Audience Rating (0.0 - 5.0)**: Average of each person's newest rating.
- **Multi-Select Tag Filters**:
  - Select multiple **Momo Types** (`Steam Momo`, `Kothey Momo`, `C-Momo`, `Jhol Momo`, `Open Momo`, `Fried Momo`, `Sadheko Momo`).
  - Select multiple **Meat / Fillings** (`Buff`, `Chicken`, `Pork`, `Veg`, `Paneer`, `Mutton`).
- **OpenStreetMap & Automatic Location Geocoding**:
  - Search location via OpenStreetMap API.
  - Pin to drag to the exact door.
  - Auto-extracts city/area (`Kathmandu`, `Lalitpur`, `Bhaktapur`, `Pokhara`) directly from geocoded address.
  - Interactive Leaflet map with custom pin popups.
- **Authentication & User Profiles**:
  - **Google sign-in**; the API decides who is admin.
  - Role-protected forms (Admins create spots, users rate and comment).
- **Clean UI / UX**: Sleek dark mode design system built with custom Tailwind CSS v4 components.

---

## 🏗️ Project Structure

```
momodex-ui/
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout with fonts & metadata
│   │   ├── page.tsx           # Home page with Map, Leaderboard, and Directory
│   │   ├── spots/
│   │   │   ├── page.tsx       # Full Momo spot directory page
│   │   │   ├── [id]/page.tsx  # Spot detail page with dual scores & comment form
│   │   │   └── new/page.tsx   # Add Momo spot form (Admin only)
│   ├── components/
│   │   ├── Navbar.tsx         # Sticky header with user profile & auth trigger
│   │   ├── AuthModal.tsx      # Google sign-in modal
│   │   ├── MomoMap.tsx        # OpenStreetMap Leaflet component
│   │   ├── MomoSpotCard.tsx   # Card component displaying dual 0-5 scores
│   │   └── AddReviewUpdateModal.tsx
│   ├── lib/
│   │   └── api.ts             # REST API helpers & auth token management
│   └── types/
│       └── index.ts           # TypeScript interfaces (MomoSpot, Comment, User)
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18.x** or higher installed
- Running instance of [Momodex API](../momodex-api)

### 1. Installation

```bash
cd momodex-ui
npm install
```

### 2. Point it at the API

Nothing to set for local work: `/api` is forwarded to `http://localhost:8080`. If the API runs elsewhere, set `API_ORIGIN` in `.env.local`. Google sign-in is configured in the API.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

---

## 🛠️ Build & Production

To create an optimized production build:

```bash
npm run build
npm run start
```

---

## 📄 License

MIT License © 2026 Momodex
