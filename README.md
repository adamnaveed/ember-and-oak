# Ember & Oak: wood-fired bakery and coffee house

A concept website for a fictional neighbourhood café, with real table booking. Guests browse the menu, create an account, pick a day, party size and time from live availability, and manage or cancel their bookings.

> Ember & Oak is an invented brand made for a portfolio. Names, address, phone number and menu are demo data.

![Home page](docs/screenshots/desktop/01-home.png)

## Highlights

- **Live table availability.** Each half-hour slot holds 24 covers. The booking page shows what's left for your party size, marks full and past slots, and knows the café is closed on Mondays.
- **Safe double-booking protection.** The capacity check and insert run in one `BEGIN IMMEDIATE` transaction, so two guests can't take the last table at once.
- **Accounts.** Sign-up and sign-in with scrypt-hashed passwords, database-backed sessions, session rotation on sign-in, CSRF tokens on every form and a sign-in throttle.
- **My bookings.** Upcoming and past bookings, one-click cancellation, and a loyalty card.
- **Menu from the database,** grouped by section with dietary tags.
- **Contact form** with validation, a spam honeypot, and messages saved to the database.
- **Works without JavaScript.** Everything is server-rendered; the small script only adds the mobile menu and instant availability refresh.
- **Accessible and responsive.** Semantic HTML, labelled fields with inline errors, skip link, visible focus, reduced-motion support, layouts for phone to desktop.

## Stack

| Layer | Choice |
| --- | --- |
| Server | Node.js 22.13+ and Express 5 |
| Database | SQLite through Node's built-in `node:sqlite` (no native build step) |
| Auth | `crypto.scrypt` password hashes, sessions in SQLite, CSRF tokens |
| Views | Server-rendered HTML with a tiny auto-escaping template helper (`lib/html.js`) |
| Styling | Hand-written CSS, self-hosted Fraunces and Inter fonts |
| Tests | `node:test` end-to-end tests |

The only runtime dependency is Express.

## Run it

```bash
npm install
npm start            # http://localhost:3001
npm test             # 6 end-to-end tests
npm run reset-db     # start again with fresh demo data
```

Demo account: `demo@emberandoak.test` / `emberdemo` (it already has a few bookings). The database is created and seeded on first start in `data/`.

## Pages

| Page | Path | Notes |
| --- | --- | --- |
| Home | `/` | Hero, house favourites from the menu, story, hours and map |
| Menu | `/menu` | Sections and dietary tags from the database |
| Our story | `/about` | Story, values, team and numbers |
| Contact | `/contact` | Validated form saved to `messages` |
| Book a table | `/book` | Day picker, party size, live slot availability |
| Sign in / Create account | `/login`, `/signup` | Redirects back to the booking you were making |
| My bookings | `/account` | Upcoming, history, cancel, loyalty card |

## Data model

```
users       id, name, email (unique), password_hash, created_at
sessions    id, user_id -> users, csrf, flash, expires_at
menu_items  id, category, name, description, price_cents, tags, featured, sort
bookings    id, user_id -> users, guest_name, date, time, party (1-8), notes, status, created_at
messages    id, name, email, topic, body, created_at
```

## Project layout

```
server.js          routes and booking logic
src/db.js          schema and seed data
src/views.js       page templates
lib/               shared helpers: app setup, auth, sessions, forms, dates
public/            CSS, fonts, images, small progressive-enhancement script
test/              end-to-end tests
tools/capture.mjs  real-browser screenshots and video (Playwright)
docs/              screenshots and walkthrough video
design/            SVG sources for the illustrations
```

## Screenshots

Every page at desktop (1440px) and mobile (390px) widths is in [`docs/screenshots`](docs/screenshots). A walkthrough video is at [`docs/walkthrough.mp4`](docs/walkthrough.mp4).

| Book a table | My bookings |
| --- | --- |
| ![Booking](docs/screenshots/desktop/09-book-a-table-signed-in.png) | ![Account](docs/screenshots/desktop/11-my-bookings.png) |

| Menu | Mobile home |
| --- | --- |
| ![Menu](docs/screenshots/desktop/02-menu.png) | ![Mobile](docs/screenshots/mobile/01-home.png) |

The screenshots were rendered from the running app with an HTML/CSS rendering engine (no browser was available where this was built). The walkthrough video is assembled from those renders: it pauses on each view, shows the cursor clicking the real buttons and typing into the real fields, follows each click to the page the app actually returns, shows the mobile layout inside a phone, and has original background music composed in code (no third-party audio). For real Chrome screenshots and a screen recording, start the app, run `npx playwright install chromium` once, then `npm run capture`.

## Notes

- Illustrations are original SVGs drawn for this project (sources in `design/`).
- Fonts are self-hosted under the SIL Open Font License.
- Set `NODE_ENV=production` behind HTTPS to mark the session cookie `Secure`.
