# Boletto House — Frontend Implementation Plan

Build a complete, production-quality Next.js frontend for the **Boletto House** multi-tenant SaaS event ticketing platform. The existing Laravel backend is untouched. This plan follows the spec in [ANTIGRAVITY_FRONTEND_PROMPT.md](file:///c:/xampp/htdocs/boletto%20house/docs/ANTIGRAVITY_FRONTEND_PROMPT.md) as the source of truth.

## Current State

- **Next.js 16.3.5** with React 19, TypeScript, Tailwind CSS v4 (via `@tailwindcss/postcss`)
- The `src/app/` directory contains only the default Next.js starter page — no application code exists yet
- Backend is a fully working Laravel Sanctum API at `http://127.0.0.1:8000/api`

---

## Proposed Changes

### Phase 1 — Foundation

#### [NEW] [.env.local](file:///c:/xampp/htdocs/boletto%20house/frontend/.env.local)
Environment variable for the API base URL:
```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

---

#### [NEW] `src/types/index.ts`
TypeScript interfaces for all backend models:
- `User` (id, name, email, role)
- `Event` (id, organizer_id, title, slug, description, location, event_date, poster, status, organizer?, ticket_types?)
- `TicketType` (id, event_id, name, description, price, quota, sold, sale_start, sale_end)
- `Order` (id, user_id, order_code, total_amount, status, payment_status, expires_at, order_items?)
- `OrderItem` (id, order_id, ticket_type_id, quantity, price, subtotal, ticket_type?, tickets?)
- `Ticket` (id, order_item_id, ticket_code, qr_token, status, checked_in_at, checked_in_by, order_item?)
- `ApiError`, `AuthResponse`, `Role` type union

---

#### [NEW] `src/lib/api.ts`
Centralized API client wrapping `fetch()`:
- Reads `NEXT_PUBLIC_API_URL`
- Automatically attaches `Authorization: Bearer {token}` from localStorage
- JSON request/response handling
- Typed helper methods: `api.get<T>()`, `api.post<T>()`, `api.put<T>()`, `api.patch<T>()`, `api.delete<T>()`
- 401 response → clear token + redirect to `/login`

---

#### [NEW] `src/lib/auth.ts`
Auth-specific API functions:
- `login(email, password)`
- `register(name, email, password, password_confirmation)`
- `logout()`
- `getMe()`
- Token get/set/clear in localStorage

---

#### [NEW] `src/contexts/AuthContext.tsx`
React Context + Provider:
- `user`, `token`, `loading` state
- `login()`, `register()`, `logout()` actions
- On mount: check localStorage token → call `/api/me` → set user or clear
- Wraps the entire app via root layout

---

#### [NEW] `src/components/Navbar.tsx`
Role-aware responsive navigation:
- **Public**: Home, Events, Login, Register
- **Customer**: Home, Events, My Orders, My Tickets, Profile, Logout
- **Organizer**: Dashboard, My Events, Create Event, Profile, Logout
- **Gate Staff**: Check-in, Profile, Logout
- **Platform Admin**: same as customer (no admin-specific API exists)
- Mobile hamburger menu

---

#### [NEW] `src/components/ui/` (shared primitives)
- `Button.tsx` — primary/secondary/danger variants, loading state
- `Input.tsx` — with label, error message support
- `Badge.tsx` — status badges (draft, published, pending, paid, valid, used, etc.)
- `Card.tsx` — consistent card component
- `Modal.tsx` — confirmation dialog (for deletes, etc.)
- `Spinner.tsx` — loading spinner
- `EmptyState.tsx` — icon + message + optional CTA
- `Skeleton.tsx` — skeleton loaders for cards/tables

---

#### [MODIFY] [globals.css](file:///c:/xampp/htdocs/boletto%20house/frontend/src/app/globals.css)
Replace starter CSS with a coherent design system:
- Dark-mode-first color palette (deep navy/charcoal background, vibrant accent)
- Color tokens: `--brand-primary`, `--brand-accent`, `--surface-*`, `--text-*`
- Typography scale using Inter from Google Fonts
- Consistent spacing, border-radius, shadow tokens
- Tailwind v4 `@theme` tokens

---

#### [MODIFY] [layout.tsx](file:///c:/xampp/htdocs/boletto%20house/frontend/src/app/layout.tsx)
- Update metadata (title: "Boletto House", description)
- Switch font to Inter
- Wrap children with `<AuthProvider>` and `<Navbar />`

---

### Phase 2 — Public & Customer Pages

#### [MODIFY] [page.tsx](file:///c:/xampp/htdocs/boletto%20house/frontend/src/app/page.tsx) — Landing Page
- **Hero section**: headline, subtext, CTAs (Explore Events / Create an Event)
- **Featured Events**: fetches `GET /api/public/events`, renders event cards
- **How It Works**: 4-step visual flow (Discover → Choose → Get Ticket → Enter)
- **Organizer CTA**: section encouraging organizers to sign up

#### [NEW] `src/app/login/page.tsx`
Login form → `POST /api/login` → store token → redirect by role

#### [NEW] `src/app/register/page.tsx`
Registration form → `POST /api/register` → store token → redirect to home

#### [NEW] `src/app/events/page.tsx`
Public event listing — grid of event cards from `GET /api/public/events`, with loading/empty states

#### [NEW] `src/app/events/[id]/page.tsx`
Public event detail:
- Event info (poster, title, description, date, location)
- Ticket types table with price, availability (quota − sold), sale period
- Ticket selection UI → quantity picker → "Create Order" button → `POST /api/orders`
- Redirects to order detail on success

#### [NEW] `src/app/orders/page.tsx`
Customer order list — `GET /api/orders`, status badges, click to view detail

#### [NEW] `src/app/orders/[id]/page.tsx`
Order detail:
- Order code, status, payment status, total, items breakdown
- If pending: "Bayar Sekarang" button → `POST /api/orders/{id}/pay`
- On payment success: show success state, link to tickets

#### [NEW] `src/app/tickets/page.tsx`
Customer ticket list — `GET /api/tickets`, digital ticket cards

#### [NEW] `src/app/tickets/[id]/page.tsx`
Digital ticket detail — the signature UI:
- Boletto House branding header
- Event name, ticket type, date, location
- QR code rendered from `qr_token` (using `qrcode` npm package)
- Ticket code, status badge
- Polished ticket-card design with tear line

---

### Phase 3 — Organizer Pages

#### [NEW] `src/app/organizer/dashboard/page.tsx`
Organizer dashboard — derived from `GET /api/events`:
- Total events count, published count, draft count
- Upcoming events list
- Quick action: Create Event

#### [NEW] `src/app/organizer/events/page.tsx`
Organizer event list — table/cards with view/edit/delete actions

#### [NEW] `src/app/organizer/events/new/page.tsx`
Create event form → `POST /api/events`

#### [NEW] `src/app/organizer/events/[id]/page.tsx`
Event detail + edit:
- Event info form (pre-filled) → `PUT /api/events/{id}`
- Ticket types section below: list, create, edit, delete
  - `GET /api/events/{id}/ticket-types`
  - `POST /api/events/{id}/ticket-types`
  - `PUT /api/events/{id}/ticket-types/{tt}`
  - `DELETE /api/events/{id}/ticket-types/{tt}`
- Shows quota / sold / available for each ticket type

---

### Phase 4 — Gate Staff

#### [NEW] `src/app/gate/check-in/page.tsx`
Gate staff check-in interface:
- Large manual QR token input field
- "Check In" button → `POST /api/check-in`
- Success state: green confirmation, ticket/event info displayed
- Error states: red alert with specific message (not found, already used, not assigned)
- Optional: browser QR camera scanner (using `html5-qrcode` library) with graceful fallback

---

### Phase 5 — Profile & Shared

#### [NEW] `src/app/profile/page.tsx`
Simple profile page — displays current user info from `GET /api/me` (name, email, role). No edit API exists, so read-only.

---

### Route Protection

#### [NEW] `src/components/ProtectedRoute.tsx`
HOC / wrapper component:
- Checks auth context
- Optionally checks role(s)
- Redirects to `/login` if unauthenticated
- Redirects to `/` if wrong role

Used by: organizer pages, gate pages, orders, tickets, profile

---

### Dependencies to Install

| Package | Purpose |
|---|---|
| `qrcode.react` | Render QR codes for digital tickets |
| `html5-qrcode` | Optional camera QR scanner for gate staff |

> [!NOTE]
> Only 2 lightweight dependencies added. `qrcode.react` is essential for the digital ticket feature. `html5-qrcode` is for the optional camera scanner with a manual fallback always available.

---

## Design Direction

- **Dark-mode default** with light accents — deep charcoal (`#0f1117`) background, clean white text, vibrant teal/cyan accent (`#06b6d4`)
- **Typography**: Inter (Google Fonts) — clean, modern, professional
- **Cards**: subtle borders, soft shadows, hover lift micro-animations
- **Buttons**: solid primary, ghost secondary, clear disabled states
- **Status badges**: semantic colors (green=valid/paid, amber=pending, red=cancelled/expired, blue=draft)
- **Responsive**: mobile-first approach, hamburger nav on small screens
- **No fake data**, no fake statistics, no placeholder images (real API data only)

---

## Verification Plan

### Automated Tests
```bash
cd frontend && npm run build
cd frontend && npx tsc --noEmit
cd frontend && npm run lint
```

### Manual Verification
- Start dev server (`npm run dev`) and walk through all demo flows:
  1. **Customer**: Browse → Event detail → Order → Pay → View ticket with QR
  2. **Organizer**: Login → Dashboard → Create event → Add ticket types → Publish
  3. **Gate Staff**: Login → Check-in page → Enter QR token → Success/error
- Verify responsive behavior at mobile/tablet/desktop breakpoints
- Verify loading, empty, and error states render correctly
- Confirm no console errors or TypeScript issues

---

## Open Questions

> [!IMPORTANT]
> **Tailwind CSS version**: The project uses Tailwind v4 with `@tailwindcss/postcss`. The spec says to use Tailwind — I will use Tailwind v4 as already configured. Please confirm this is acceptable, or should I switch to vanilla CSS as per the system defaults?

> [!IMPORTANT]
> **Language**: The backend returns Indonesian messages (e.g. "Registrasi berhasil."). Should the frontend UI text also be in Indonesian (Bahasa Indonesia) to match, or English? The spec has a mix — empty states are in Indonesian, section titles are in English. I'll default to **Indonesian for user-facing UI text** to match the backend, with English for developer-facing code. Please confirm.

> [!IMPORTANT]
> **Event poster images**: The backend stores a `poster` field as a string (filename), but there's no file upload endpoint. For the MVP, should I display a placeholder/fallback when no poster URL is available, or skip poster display entirely?
