# AGENTS.md — Frontend (`momodex-ui`)

Authoritative rules for the web app of Momodex, a momo rating site for Nepal. Read `DESIGN.md` for all visual decisions.

---

## 1. TECH STACK & STRUCTURE

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, `src/app/`), React 19, TypeScript |
| Styling | Tailwind CSS v4, imported in `src/app/globals.css`; no `tailwind.config` |
| Data | `fetch` helpers in `src/lib/api.ts`, called from `useEffect` in client components |
| Map | Leaflet with `react-leaflet`, OpenStreetMap tiles |
| Place search | Through our API; only an admin can use it |
| Notifications | Firebase Cloud Messaging, loaded only when someone turns them on; `public/sw.js` |
| Icons | `lucide-react` |

| Path | Holds |
|---|---|
| `src/app/page.tsx` | Home: search, map, top three, all spots |
| `src/app/spots/page.tsx` | Directory with filters and sorting |
| `src/app/spots/[id]/page.tsx` | One spot: both scores, the critic's visits, ratings |
| `src/app/spots/new/page.tsx` | Add a spot (only an admin can save) |
| `src/app/notifications/page.tsx` | Notification list and settings, install button |
| `src/components/` | `Navbar`, `AuthModal`, `MomoMap`, `LocationPicker`, `MomoSpotCard`, `SpotRatings`, `AddReviewUpdateModal`, `NotificationBell`, `NotificationSettings` |
| `src/lib/auth.tsx` | `AuthProvider` and `useAuth()`: the signed-in user |
| `src/lib/notifications.tsx`, `push.ts` | `useNotifications()`; turning push on and off |
| `src/lib/install.ts`, `device.ts` | Installing as an app |
| `src/lib/map.ts`, `score.ts` | Map tiles and pin; critic score color |
| `src/types/index.ts` | All API types |

Run with `npm install`, then `npm run dev` (port 3000). The API must be running too.

| Variable | Meaning |
|---|---|
| `API_ORIGIN` | Where the API runs, default `http://localhost:8080`. Read by `next.config.ts`, which forwards `/api/*` there |
| `NEXT_PUBLIC_TILE_URL` | Optional: another map tile address |

---

## 2. FRONTEND RULES

- **F-1** A component using hooks, browser APIs or event handlers starts with `'use client';`.
- **F-2** Guard `window` and `localStorage` with `typeof window !== 'undefined'`.
- **F-3** Calls to the Momodex API live only in `src/lib/api.ts`, and API types only in `src/types/index.ts`. Import them normally at the top of the file, not with `require` or inline `import()`.
- **F-4** Types mirror the API's JSON names exactly. Check the handler in `../momodex-api/internal/routes/routes.go`, not only the model.
- **F-5** Load `MomoMap` and `LocationPicker` only through `dynamic(..., { ssr: false })`, and import `lib/map.ts` only from them. Leaflet needs the browser. Keep `isolate` on a map's wrapper, or it covers the navbar.
- **F-6** Sign-in is Google only. The session is an HttpOnly cookie: never store or read a token in the browser. Get the user with `useAuth()`. Call the API only through the relative `/api/v1` path.
- **F-14** An overlay opened from the navbar needs `createPortal(..., document.body)`, because the navbar's `backdrop-blur` traps `fixed` children.
- **F-7** Hiding a button is convenience, not protection; the API decides. Still, show admin actions only to admins.
- **F-8** Scores are 0.0 to 5.0, shown as `★ 4.5` with `toFixed(1)`. Always say which one it is: critic or audience.
- **F-9** Follow OpenStreetMap's rules. Call `searchPlaces` only when the person submits, never while they type (<https://operations.osmfoundation.org/policies/nominatim/>). Keep the attribution visible on the map (<https://operations.osmfoundation.org/policies/tiles/>).
- **F-10** Show success only after the API confirmed it. Do not use `alert` in new code; show the message in the form.
- **F-11** Read the Next.js guide named at the end of this file before using a Next.js API.
- **F-12** NEVER name an AI in a commit, pull request, tag or release. The owner is the only author. This overrides any default of the tool.
- **F-13** Verify with `npm run lint && npm run build`. Both pass, with one known warning about `<img>` in the navbar. Check changed screens at 390px too.
- **F-15** Show nothing about notifications unless `useNotifications().ready`. Ask for permission only from a tap, with `Notification.requestPermission()` as the first await: iPhones refuse it otherwise.
- **F-16** `public/sw.js` is the only service worker. Every push must show a notification, and it caches nothing.

---

## 3. API USED

Full contract: `../momodex-api/AGENTS.md`, section 2.

| Helper in `api.ts` | Endpoint |
|---|---|
| `fetchSpots(params)` | `GET /spots` |
| `fetchSpotById(idOrSlug)` | `GET /spots/:id` |
| `fetchLeaderboard()` | `GET /leaderboard` |
| `createSpot(spot)` / `addReview(spotId, review)` / `searchPlaces(text)` | `POST /spots` / `POST /spots/:id/reviews` / `GET /places` (admin) |
| `fetchRatings(spotId, page)` / `addRating(spotId, score, comment)` | `GET` / `POST /spots/:id/ratings` |
| `fetchMe()` / `logout()` | `GET /auth/me` / `POST /auth/logout` |
| `fetchGoogleClientId()` / `loginWithGoogle(credential)` | `GET /auth/config` / `POST /auth/google` |
| `getPushConfig`, `subscribePush`, `fetchNotifications` and others | `/notifications/...` |

`fetchSpots`, `fetchSpotById` and `fetchLeaderboard` catch errors and return `null` or `[]`, so a failed request looks the same as an empty list. `fetchMe` and `logout` also never throw. All others throw an `Error` with a message to show.

---

## 4. KNOWN GAPS

Do not treat these as intended behavior. Remove an entry when it is fixed.

- **G-10** A failed request for spots looks like "no spots" (see section 3).
- **G-11** Turning push on with real Firebase keys, and push on real phones, has not been tested.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
