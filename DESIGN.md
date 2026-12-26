# DESIGN.md — Momodex Design System

Design source of truth for `momodex-ui`. It records the look the app already has, so new screens match it. Section 9 lists where the current code differs.

---

## 1. DESIGN PHILOSOPHY

A night-time street food guide: near-black blue background, warm amber and orange like a lit momo stall, heavy type, big scores.

- **The score is the hero.** On a card or a spot page it is the first thing the eye finds.
- **Two voices, never mixed.** The critic score and the audience score always appear as separate, labelled figures.
- **Amber means Momodex.** Use it for scores, the main action, active choices and small icons, not for long text.
- **Dark only.** There is no light theme.
- **Plain, playful words.** Use the local names: achar, jhol, kothey, C-momo, buff. The 🥟 is the logo; do not scatter it.

---

## 2. COLOR

Colors are Tailwind's built-in palette classes. `globals.css` defines only `--background` (`#020617`, same as `slate-950`) and `--foreground` (`#f8fafc`, same as `slate-50`). Do not write hex values in components; brand logos such as Google's are the exception.

| Use | Class |
|---|---|
| Page | `bg-slate-950 text-slate-100` |
| Card, modal | `bg-slate-900` with `border border-slate-800` |
| Input, or panel inside a card | `bg-slate-950` with `border border-slate-800` |
| Heading | `text-white` |
| Body text | `text-slate-300` |
| Supporting text | `text-slate-400` |
| Placeholder, faint icon | `text-slate-500` |
| Accent text and icons | `text-amber-400`, `text-amber-500` |
| Accent chip | `bg-amber-500/10 border border-amber-500/20 text-amber-400` |
| Main action | `bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950` |

### Critic score badge

Defined by `criticColor` in `src/lib/score.ts`:

| Score | Color |
|---|---|
| 4.5 and up | `bg-emerald-500` |
| 4.0 to 4.4 | `bg-amber-500` |
| 3.0 to 3.9 | `bg-orange-500` |
| Below 3.0 | `bg-slate-700` |

The number is always printed, so color is never the only signal. The audience score is always amber.

---

## 3. TYPOGRAPHY

The device's own sans-serif font.

| Use | Class |
|---|---|
| Home headline | `text-4xl sm:text-6xl font-black tracking-tight` |
| Page title | `text-3xl font-black` |
| Section title | `text-2xl font-black` |
| Card title | `text-xl font-bold` |
| Large score | `text-2xl font-black` |
| Body | `text-sm` |
| Label, caption, button | `text-xs`, bold for buttons |
| Small caps label | `text-[10px] uppercase font-bold` |

Do not go below 10px. Use `text-sm` for anything longer than a line or two.

---

## 4. LAYOUT & SPACING

| Page | Width |
|---|---|
| Home, directory, navbar | `max-w-7xl` |
| Spot detail | `max-w-5xl` |
| Add spot form | `max-w-2xl` |

- Page gutter: `px-4 sm:px-6 lg:px-8`, centered with `mx-auto`.
- Spot grid: one column, `sm:grid-cols-2`, `lg:grid-cols-3`, `gap-6`.
- Card padding `p-5`; large panels `p-6 sm:p-8`.
- Home sections are `space-y-16` apart; form fields `space-y-4`.
- Write mobile classes first, then add `sm:`, `md:` and `lg:`.

---

## 5. SHAPE & DEPTH

| Element | Radius |
|---|---|
| Modal, large panel | `rounded-3xl` |
| Card, map, inner panel | `rounded-2xl` |
| Button, input, score badge | `rounded-xl` |
| Chip, avatar | `rounded-full` |

Borders separate surfaces. Keep `shadow-2xl` for modals and large panels, and the soft `shadow-amber-500/20` glow for main buttons.

---

## 6. COMPONENTS

- **Navbar:** sticky, `h-16`, translucent `bg-slate-950/80 backdrop-blur-md`. Logo left; Momo Spots, Add Spot (admin), bell and account right. On phones the labels hide and only icons stay, so it fits 390px.
- **Spot card (`MomoSpotCard`):** specialty, name, critic badge, address, two-line description, both scores, price range, link. Pass `rank` only for the top list. Always reuse it; do not build a second card.
- **Main button:** the amber to orange gradient, dark text, `font-extrabold`. One per form or panel.
- **Secondary button:** `bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-white`.
- **Input:** `bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500`, with a visible label above.
- **Score slider:** `accent-amber-500`, 0 to 5 in steps of 0.5, with the value beside it as `★ 4.5`.
- **Choice chips:** selected is `bg-amber-500 text-slate-950` with a ✓; unselected is `bg-slate-950 text-slate-400` with a +.
- **Modal:** `bg-black/80 backdrop-blur-sm` behind, panel `bg-slate-900 rounded-3xl p-6`, `max-h-[90vh] overflow-y-auto`, X at the top right.
- **Map (`MomoMap`):** at least 400px high, `rounded-2xl`, centered on Kathmandu at zoom 13. Popups are light because Leaflet draws them so. `LocationPicker` is the small one with a pin to drag.
- **Ratings:** newest first. One that no longer counts is faded and says so in words.
- **Icons:** `lucide-react`, `w-4 h-4` inline, `w-6 h-6` beside section titles.

---

## 7. STATES

| State | Treatment |
|---|---|
| Loading | `bg-slate-900/50 animate-pulse` blocks in the shape of the content |
| Empty | One plain sentence in a bordered `bg-slate-900/50` panel |
| Error | Say what failed, near where it happened. Never show it as an empty list |
| Submitting | Button disabled and its text changes ("Saving Spot...") |
| Hover | Lighter gradient, amber border or amber text, with a short transition |
| Focus | Amber border on inputs; a visible ring on buttons and links |

---

## 8. DO AND DON'T

**Do**

- Label every score as critic or audience.
- Check each screen at 390px and on a laptop.
- Give icon-only buttons an `aria-label`, and tie each `label` to its input.
- Keep tap targets at least 44px high on phones.

**Don't**

- Add a second accent color or a new gradient.
- Animate anything that is not loading.
- Use stock photos in place of real spots.
- Show an admin action to people who cannot use it.

---

## 9. WHERE THE CODE DIFFERS TODAY

Fix these when working on the screen in question; do not copy them.

- Main buttons use several variants: `to-orange-400`, `from-amber-500` and plain `bg-amber-500`.
- Some labels in `MomoSpotCard` are 9px.
- The "Nepal's Premier Momo Rating Platform" chip on Home pulses all the time.
- `layout.tsx` loads the Geist fonts, but nothing uses them.
- Buttons have no designed focus style, icon-only buttons lack an `aria-label`, and labels are not tied to inputs.
- Many buttons and inputs are shorter than 44px on phones.
