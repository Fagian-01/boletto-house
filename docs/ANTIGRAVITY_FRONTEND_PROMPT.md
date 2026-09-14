# BOLETTO HOUSE — ANTIGRAVITY FRONTEND MASTER PROMPT

## 1. PROJECT OVERVIEW

Build the frontend for **Boletto House**, a modern, professional, production-oriented **multi-tenant SaaS event ticketing platform**.

Boletto House is NOT a ticketing website for only one organization. The platform is designed so multiple organizers can create and manage their own events, while customers can discover events, purchase tickets, and use digital tickets for entry.

The current MVP focuses on:
- Event discovery
- Authentication
- Ticket purchasing
- Digital tickets
- Organizer event management
- Ticket type management
- Gate staff check-in
- Platform admin role/request concepts

The backend already exists and is working. **Your task is FRONTEND ONLY.**

---

# 2. CRITICAL RULES

## DO NOT modify the Laravel backend

Do NOT:
- change Laravel routes
- change API endpoints
- change migrations
- change database structure
- change models
- change controllers
- add backend endpoints
- modify authentication logic
- modify seeders
- modify `.env` in the backend
- create a second backend
- replace Laravel with another backend

If you believe a backend change is necessary, STOP and explain the exact reason before making any backend modification.

The existing Laravel backend is the source of truth.

## DO NOT invent API endpoints

Use ONLY the API routes documented in this file.

If a frontend feature cannot be implemented with the existing API:
1. do not invent an endpoint
2. do not fake a backend implementation
3. explain the limitation
4. implement the best possible frontend behavior using existing APIs

## Work inside the existing Next.js frontend

The existing project is already created.

Do NOT rebuild the project from scratch.

Preserve the existing:
- Next.js setup
- TypeScript setup
- Tailwind setup
- package manager configuration
- project structure unless a change is genuinely useful

Use the existing `frontend/` directory.

---

# 3. CURRENT PROJECT STRUCTURE

The repository contains:

```text
boletto-house/
├── backend/
│   └── Laravel API
│
├── frontend/
│   └── Next.js application
│
└── docs/
    └── ANTIGRAVITY_FRONTEND_PROMPT.md
```

The frontend uses:

- Next.js
- React
- TypeScript
- Tailwind CSS

Use modern Next.js conventions and keep the code maintainable.

---

# 4. BACKEND API BASE URL

The Laravel backend runs locally.

Default development backend:

```text
http://127.0.0.1:8000
```

API prefix:

```text
/api
```

Therefore the API base URL is:

```text
http://127.0.0.1:8000/api
```

Do not hardcode the API base URL throughout the application.

Create a centralized API client/configuration so it can later be changed through an environment variable.

Recommended frontend environment variable:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

If the frontend `.env.local` does not exist, create a safe example file if useful:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

Never expose backend secrets or database credentials in the frontend.

---

# 5. USER ROLES

Boletto House currently has four roles:

```text
customer
organizer
gate_staff
platform_admin
```

## Customer

Customers can:
- register
- login
- view published events
- view event ticket types
- create orders
- pay an order in the current MVP flow
- view their orders
- view their digital tickets
- view ticket details

## Organizer

Organizers can:
- login
- view their own events
- create events
- view event details
- update events
- delete events
- create ticket types
- view ticket types
- update ticket types
- delete ticket types

## Gate Staff

Gate staff can:
- login
- perform ticket check-in
- scan/use a ticket QR token through the frontend
- receive clear success/error feedback

The current backend does NOT provide a dedicated endpoint for listing assigned events or staff dashboards. Do not invent one.

## Platform Admin

The role exists in the backend.

The MVP database also contains role request support.

However, there is currently NO complete API for platform-admin role request management documented below.

Do not invent admin endpoints.

If an admin dashboard cannot be fully implemented with the available APIs, keep it as a clearly marked future-ready area or implement only functionality supported by existing APIs.

---

# 6. AUTHENTICATION

The backend uses Laravel Sanctum personal access tokens.

## Register

```http
POST /api/register
```

Request:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

Response contains:

```json
{
  "message": "Registrasi berhasil.",
  "user": {},
  "token": "..."
}
```

All newly registered users receive:

```text
role = customer
```

## Login

```http
POST /api/login
```

Request:

```json
{
  "email": "customer@boletto.test",
  "password": "..."
}
```

Response:

```json
{
  "message": "Login berhasil.",
  "user": {},
  "token": "..."
}
```

## Current User

```http
GET /api/me
Authorization: Bearer {token}
```

Response:

```json
{
  "user": {}
}
```

## Logout

```http
POST /api/logout
Authorization: Bearer {token}
```

Response:

```json
{
  "message": "Logout berhasil."
}
```

---

# 7. AUTH STATE

Create a centralized authentication system.

Recommended approach:

- Auth context/provider or an equivalent clean state solution
- centralized API client
- token storage
- current-user state
- automatic Authorization header
- protected route handling
- role-based navigation

For this MVP, localStorage may be used for the Sanctum token if necessary for the browser frontend.

Do not store passwords.

Handle:
- login
- register
- logout
- token persistence
- `/api/me`
- unauthorized responses

When a token is invalid or expired:
- clear the token
- clear user state
- redirect to login when appropriate

Do not create insecure authentication shortcuts.

---

# 8. PUBLIC EVENTS

Public event listing:

```http
GET /api/public/events
```

No authentication required.

Response:

```json
{
  "events": []
}
```

Each event includes ticket types through the backend relationship.

Create a polished public event discovery page.

Recommended route:

```text
/
```

or

```text
/events
```

The landing page should feel like a real ticketing SaaS platform rather than a school CRUD project.

---

# 9. EVENT MANAGEMENT API — ORGANIZER

All organizer event endpoints require:

```http
Authorization: Bearer {token}
```

## List organizer events

```http
GET /api/events
```

Only the authenticated organizer's events are returned.

## Create event

```http
POST /api/events
```

Request:

```json
{
  "title": "Boletto Music Festival",
  "description": "A modern music festival.",
  "location": "Cianjur Convention Hall",
  "event_date": "2026-12-20 19:00:00",
  "poster": "poster.jpg",
  "status": "draft"
}
```

Allowed status:

```text
draft
published
```

## Show event

```http
GET /api/events/{event}
```

## Update event

```http
PUT /api/events/{event}
```

or:

```http
PATCH /api/events/{event}
```

Allowed status:

```text
draft
published
cancelled
finished
```

## Delete event

```http
DELETE /api/events/{event}
```

---

# 10. TICKET TYPE API — ORGANIZER

Nested under events.

## List ticket types

```http
GET /api/events/{event}/ticket-types
```

## Create ticket type

```http
POST /api/events/{event}/ticket-types
```

Request:

```json
{
  "name": "VIP",
  "description": "VIP access.",
  "price": 300000,
  "quota": 100,
  "sale_start": "2026-09-15 00:00:00",
  "sale_end": "2026-12-20 18:00:00"
}
```

The backend initializes:

```text
sold = 0
```

Do not ask the frontend user to manually set `sold`.

## Show ticket type

```http
GET /api/events/{event}/ticket-types/{ticket_type}
```

## Update ticket type

```http
PUT /api/events/{event}/ticket-types/{ticket_type}
```

or:

```http
PATCH /api/events/{event}/ticket-types/{ticket_type}
```

## Delete ticket type

```http
DELETE /api/events/{event}/ticket-types/{ticket_type}
```

---

# 11. CUSTOMER ORDER API

## List customer orders

```http
GET /api/orders
Authorization: Bearer {token}
```

Only the authenticated user's orders are returned.

## Create order

```http
POST /api/orders
Authorization: Bearer {token}
```

Request:

```json
{
  "items": [
    {
      "ticket_type_id": 1,
      "quantity": 2
    }
  ]
}
```

Multiple ticket types may be included:

```json
{
  "items": [
    {
      "ticket_type_id": 1,
      "quantity": 2
    },
    {
      "ticket_type_id": 2,
      "quantity": 1
    }
  ]
}
```

The backend handles:
- quota checking
- sale period checking
- total calculation
- order creation
- stock reservation

Do not duplicate business logic unnecessarily in the frontend.

## Show order

```http
GET /api/orders/{order}
Authorization: Bearer {token}
```

## Pay order

```http
POST /api/orders/{order}/pay
Authorization: Bearer {token}
```

This is an MVP simulated payment flow.

There is no external payment gateway in the current backend.

Do NOT create a fake real payment integration.

The frontend can provide a clear:

```text
"Bayar Sekarang"
```

button that calls the existing endpoint.

After successful payment, the backend:
- marks order completed
- marks payment as paid
- generates tickets

---

# 12. CUSTOMER TICKETS

## List tickets

```http
GET /api/tickets
Authorization: Bearer {token}
```

## Show ticket

```http
GET /api/tickets/{ticket}
Authorization: Bearer {token}
```

Tickets contain:
- ticket code
- QR token
- status
- check-in information
- event information
- ticket type
- order information

Create a beautiful digital ticket UI.

The ticket should visually resemble a real modern event ticket.

Include:
- event name
- ticket type
- ticket code
- QR code
- ticket status
- event date
- event location

Use the `qr_token` as the QR content.

Do not expose unnecessary internal database information in the UI.

---

# 13. GATE STAFF CHECK-IN

Endpoint:

```http
POST /api/check-in
```

Authentication required.

Request:

```json
{
  "qr_token": "..."
}
```

The backend validates:
- ticket exists
- ticket is valid
- staff is assigned to the event
- ticket has not already been used

Successful response:

```json
{
  "message": "Check-in berhasil.",
  "ticket": {}
}
```

Possible errors:
- ticket not found
- ticket already used
- ticket invalid
- staff not assigned to event

Create a dedicated gate staff interface.

Recommended features:
- QR scanner area
- manual QR token input fallback
- large check-in button
- success state
- failure state
- ticket/event information after successful scan

For QR scanning, use a browser-compatible QR scanning library only if it can be added cleanly to the existing project.

If camera permissions or scanner support are unavailable, the manual QR-token fallback MUST still work.

Do not require a camera to demonstrate the feature.

---

# 14. ROLE-BASED NAVIGATION

Create navigation appropriate to the authenticated user's role.

## Customer navigation

Example:

```text
Home
Events
My Orders
My Tickets
Profile
Logout
```

## Organizer navigation

Example:

```text
Dashboard
My Events
Create Event
Profile
Logout
```

## Gate staff navigation

Example:

```text
Check-in
Profile
Logout
```

## Platform admin

Only expose features actually supported by the backend.

Do not create fake admin functionality.

---

# 15. RECOMMENDED PAGE STRUCTURE

Create a clean route structure.

Example:

```text
/
├── login
├── register
├── events
│   └── [id or slug]
├── orders
│   ├── page
│   └── [id]
├── tickets
│   └── [id]
├── organizer
│   ├── dashboard
│   ├── events
│   ├── events/new
│   └── events/[id]
├── gate
│   └── check-in
└── profile
```

You may adjust the exact route structure if there is a better Next.js architecture, but preserve clean separation by role.

---

# 16. DESIGN DIRECTION

The interface must look like a **real modern SaaS product**.

Avoid:
- generic Bootstrap-looking layouts
- excessive gradients
- childish colors
- overly rounded everything
- giant unnecessary text
- template-like dashboard designs
- excessive animations
- clutter
- fake statistics
- fake functionality

Target feeling:

```text
modern
premium
clean
confident
professional
event-focused
SaaS
```

Use a coherent visual system:
- typography
- spacing
- buttons
- cards
- forms
- badges
- dialogs
- navigation
- tables
- empty states
- loading states

Responsive design is required.

The application must work well on:
- desktop
- tablet
- mobile

---

# 17. LANDING PAGE

The public landing page should communicate Boletto House immediately.

Recommended sections:

## Hero

Headline example:

```text
Your next unforgettable event starts here.
```

Subtext should explain that Boletto House helps people discover and manage event tickets.

Primary CTA:

```text
Explore Events
```

Secondary CTA:

```text
Create an Event
```

Do not use fake claims such as "10 million users" or fake company statistics.

## Featured events

Use actual events returned by:

```http
GET /api/public/events
```

## How it works

Explain:

```text
Discover
Choose your ticket
Get your digital ticket
Enter the event
```

## Organizer CTA

Explain that organizers can create and manage events.

---

# 18. EVENT DISCOVERY

Create:
- event cards
- poster
- title
- date
- location
- ticket price range where possible
- status/availability indicators

Use actual backend data.

Do not invent event information.

Handle:
- loading
- empty events
- API errors

---

# 19. EVENT DETAIL

Show:
- poster
- title
- description
- date
- location
- organizer information if available
- ticket types
- price
- remaining quota
- sale period

Ticket purchase UI should allow:
- selecting ticket type
- selecting quantity
- reviewing order
- creating order

Display:

```text
quota - sold
```

as available tickets where appropriate.

Do not allow quantity greater than available quota in the UI, while still relying on the backend as the final authority.

---

# 20. ORDER EXPERIENCE

The customer flow should be:

```text
Browse event
↓
Choose ticket
↓
Select quantity
↓
Create order
↓
Order detail
↓
Pay
↓
Payment success
↓
Digital ticket generated
```

After successful payment, clearly direct the customer to their tickets.

Use clear status badges:

```text
pending
completed
cancelled
expired
```

Payment status:

```text
pending
paid
failed
expired
```

---

# 21. DIGITAL TICKET EXPERIENCE

Make digital tickets one of the strongest parts of the UI.

The ticket should look polished and useful.

Recommended layout:

```text
┌───────────────────────────────┐
│ BOLETTO HOUSE                 │
│                               │
│ EVENT NAME                    │
│                               │
│ VIP                           │
│                               │
│ DATE       LOCATION           │
│                               │
│         [ QR CODE ]           │
│                               │
│ TKT-XXXXXXXXXX                │
│ VALID                         │
└───────────────────────────────┘
```

The QR code should encode the real backend `qr_token`.

If the QR library cannot render a QR code for any reason, provide the token as a fallback.

---

# 22. ORGANIZER DASHBOARD

Create a professional organizer dashboard.

Use actual API data only.

Useful sections:
- total organizer events
- published events
- draft events
- upcoming events
- recent events

Do not fabricate ticket sales statistics because the current backend does not expose an organizer analytics endpoint.

If a metric cannot be calculated accurately from available APIs, omit it.

Organizer event table/card should support:
- view
- edit
- delete
- status
- event date
- location

---

# 23. EVENT MANAGEMENT

Organizer should be able to:

Create:

```text
Title
Description
Location
Event date
Poster
Status
```

Edit the same information.

Show validation errors clearly.

After successful mutation:
- update the UI
- show success feedback
- avoid unnecessary full-page reloads when possible

---

# 24. TICKET TYPE MANAGEMENT

For each event, organizer should be able to manage:

```text
Name
Description
Price
Quota
Sale start
Sale end
```

Display:

```text
Quota
Sold
Available
```

Available can be calculated as:

```text
quota - sold
```

Do not allow confusing negative values in the UI.

---

# 25. ERROR HANDLING

The frontend must handle Laravel validation responses gracefully.

Common status codes:

```text
200 = success
201 = created
401 = unauthenticated
403 = forbidden
404 = not found
422 = validation/business error
500 = server error
```

Show human-readable messages.

Do not expose raw stack traces to users.

For validation errors, show errors next to the relevant fields whenever possible.

---

# 26. LOADING STATES

Every API-driven page should have a proper loading state.

Examples:
- skeleton cards
- skeleton tables
- spinner inside buttons
- disabled submit buttons while processing

Avoid blank screens while waiting for API responses.

---

# 27. EMPTY STATES

Create useful empty states.

Examples:

```text
Belum ada event.
```

```text
Belum ada order.
```

```text
Belum ada tiket.
```

```text
Belum ada event yang kamu buat.
```

Include useful CTAs where appropriate.

---

# 28. API CLIENT

Do not scatter `fetch()` calls throughout random components.

Create a centralized API layer.

Example conceptual structure:

```text
src/
├── lib/
│   ├── api.ts
│   ├── auth.ts
│   └── ...
├── types/
├── components/
├── hooks/
└── app/
```

The exact structure can be improved if needed.

API client responsibilities:
- base URL
- Authorization header
- JSON handling
- error handling
- token management

Keep API code separate from presentation components.

---

# 29. TYPESCRIPT TYPES

Create reusable types/interfaces for:

```text
User
Role
Event
TicketType
Order
OrderItem
Ticket
API error
Authentication response
```

Avoid using `any` unless absolutely necessary.

Use accurate backend response shapes.

---

# 30. SECURITY / DATA HANDLING

Never commit:
- `.env`
- secrets
- database passwords
- API secrets
- private keys

Never display:
- user passwords
- Sanctum token unnecessarily
- internal database credentials

Do not put secrets in public Next.js environment variables.

Only variables intentionally prefixed with `NEXT_PUBLIC_` should be considered browser-visible.

---

# 31. CURRENT DEMO DATA

The backend has seeded demo users.

Known demo emails:

```text
admin@boletto.test
organizer@boletto.test
staff@boletto.test
customer@boletto.test
```

The backend also has seeded event/ticket data.

Do not hardcode these users into the application logic.

They are for development/demo testing only.

Do not display their passwords in the public UI.

---

# 32. CORS / LOCAL DEVELOPMENT

The frontend and backend run separately.

Typical setup:

```text
Frontend:
http://localhost:3000

Backend:
http://127.0.0.1:8000
```

If API requests fail because of CORS, do NOT rewrite the backend automatically.

Report the exact issue first.

---

# 33. IMPORTANT BUSINESS LOGIC

The backend is authoritative for:
- authentication
- permissions
- event ownership
- ticket quota
- sale periods
- order totals
- payment state
- ticket generation
- ticket validity
- gate staff assignment
- check-in

The frontend may provide UX validation, but must not assume it is the final authority.

---

# 34. KNOWN MVP LIMITATIONS

The following are intentionally NOT fully implemented in the current API:

- real payment gateway
- refunds
- promo codes
- notifications
- favorites
- advanced analytics
- platform admin CRUD/API
- complete role-request API
- advanced multi-tenant organization management
- audit logs

Do not invent backend APIs for these features.

The project is intentionally starting as a clean MVP that can evolve later.

---

# 35. CODE QUALITY

Write maintainable code.

Prefer:
- reusable components
- small focused components
- reusable form components
- centralized API calls
- typed data
- clear naming
- consistent formatting
- accessible interactive elements

Avoid:
- huge monolithic components
- duplicated API logic
- duplicated UI logic
- unnecessary dependencies
- unnecessary state complexity
- hardcoded fake data

---

# 36. ACCESSIBILITY

Use:
- semantic HTML
- labels for form inputs
- keyboard-accessible controls
- visible focus states
- useful button labels
- sufficient contrast
- meaningful alt text for images

Do not rely on color alone to communicate status.

---

# 37. PERFORMANCE

Keep the frontend reasonably lightweight.

Avoid:
- unnecessary libraries
- huge client-side bundles
- unnecessary API requests
- unnecessary polling
- excessive animations

Use Next.js features appropriately.

Do not over-engineer the MVP.

---

# 38. DO NOT BREAK EXISTING BACKEND WORK

The backend has already been manually tested.

Working flows include:

```text
Register
Login
Get current user
Logout
Create event
List organizer events
Create ticket type
List ticket types
Create order
Pay order
View tickets
Check-in
Public event listing
```

Preserve compatibility with these flows.

---

# 39. IMPLEMENTATION PRIORITY

Work in this order:

## Phase 1 — Foundation

1. Inspect the existing frontend
2. Understand current Next.js setup
3. Create API client
4. Create TypeScript types
5. Create authentication state
6. Create role-aware navigation
7. Create global UI primitives where useful

## Phase 2 — Public / Customer

1. Landing page
2. Event listing
3. Event detail
4. Login
5. Register
6. Customer dashboard/home
7. Order creation
8. Order detail
9. Payment flow
10. Digital tickets

## Phase 3 — Organizer

1. Organizer dashboard
2. Event list
3. Create event
4. Edit event
5. Event detail
6. Ticket type management

## Phase 4 — Gate Staff

1. Gate staff dashboard
2. QR check-in
3. Manual QR token fallback
4. Success/error states

## Phase 5 — Polish

1. Responsive behavior
2. Loading states
3. Empty states
4. Error handling
5. Accessibility
6. UI consistency
7. Remove dead code
8. Run lint/type checks
9. Test all major flows

---

# 40. DEMO FLOW

The final frontend should make this flow easy to demonstrate:

## Customer

```text
Open Boletto House
↓
Browse event
↓
Open event
↓
Choose ticket
↓
Create order
↓
Open order
↓
Pay
↓
Ticket generated
↓
Open digital ticket
↓
Show QR code
```

## Organizer

```text
Login as organizer
↓
Open organizer dashboard
↓
Create event
↓
Create ticket types
↓
Publish event
↓
View event
```

## Gate Staff

```text
Login as gate staff
↓
Open check-in
↓
Scan QR / enter QR token
↓
Check ticket
↓
Success / error result
```

---

# 41. TESTING CHECKLIST

Before considering the frontend complete, verify:

## Authentication

- [ ] Register works
- [ ] Login works
- [ ] Current user loads
- [ ] Logout works
- [ ] Protected routes work
- [ ] Role-based navigation works

## Customer

- [ ] Public events load
- [ ] Event detail loads
- [ ] Ticket types display
- [ ] Order creation works
- [ ] Order detail works
- [ ] Payment works
- [ ] Tickets load
- [ ] Ticket detail works
- [ ] QR code renders

## Organizer

- [ ] Organizer events load
- [ ] Create event works
- [ ] Edit event works
- [ ] Delete event works
- [ ] Ticket type creation works
- [ ] Ticket type editing works
- [ ] Ticket type deletion works

## Gate Staff

- [ ] Check-in page loads
- [ ] QR scanning works if camera available
- [ ] Manual token fallback works
- [ ] Successful check-in displays correctly
- [ ] Already-used ticket displays correctly
- [ ] Invalid ticket displays correctly

## UI

- [ ] Desktop responsive
- [ ] Mobile responsive
- [ ] Loading states
- [ ] Empty states
- [ ] Error states
- [ ] Form validation
- [ ] No console errors
- [ ] No obvious TypeScript errors
- [ ] No unnecessary fake data

---

# 42. GIT / FILE SAFETY

Do not modify or delete the root Git configuration.

Do not remove:

```text
.gitignore
```

Do not commit:

```text
.env
.env.local
node_modules/
.next/
```

Do not overwrite the backend.

All frontend changes should remain inside:

```text
frontend/
```

unless documentation changes are explicitly needed under:

```text
docs/
```

---

# 43. FINAL INSTRUCTION

Before coding:

1. Inspect the existing frontend.
2. Inspect its package.json.
3. Inspect existing source files.
4. Understand the current configuration.
5. Do not rebuild unnecessarily.
6. Follow this document as the source of truth for frontend requirements.

Then implement the frontend in a clean, professional, production-oriented way.

The most important goal is:

> **Make Boletto House feel like a real modern event-ticketing SaaS product while remaining fully compatible with the existing Laravel API.**

Do not sacrifice backend compatibility for visual design.

Do not invent functionality that the backend does not support.

Build the frontend carefully, test the major user flows, and leave the Laravel backend untouched.
