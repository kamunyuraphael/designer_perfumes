# SpectraGuide client

React 19 + Vite + TypeScript + Tailwind CSS v4, built from the Figma design (cream and burgundy, Italiana + DM Sans).

```bash
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5173 (start the server first)
npm run build            # type-checks, then builds to dist/
npm run lint
```

## Structure (MVC)
| Folder | Role |
|---|---|
| `src/models/` | Types and the API calls for perfumes, accounts, the quiz and chat |
| `src/controllers/` | Zustand stores (auth, shortlist, catalog, quiz, contact, toast) and the `useWhatsAppChat` hook |
| `src/views/` | `layouts/` (header, footer, shortlist drawer), `sections/` (home page blocks), `pages/`, `components/` |
| `src/services/api.ts` | Axios instance, auth header, session-expiry handling, error messages |
| `src/utils/` | Scent labels and tints, safe localStorage |

## Routes
`/` home (hero, catalog, scent finder, story) · `/perfume/:code` · `/login` · `/register` · `/account` · `/setup` (first-run owner creation, closes once an owner exists)

### Admin panel (`/admin`, owner and admins only)
| Page | What it does | Who |
|---|---|---|
| Overview | New leads, scent count, customers, quiz takers, latest leads, most recommended | Owner, admin |
| Catalog | Add, edit and delete scents; switch In stock / Featured on the spot; search and stock filters | Owner, admin |
| Leads | Every WhatsApp chat started, with the shortlist, note and message. Set new, contacted or closed; filter by status | Owner, admin |
| Customers | Sign-ups with phone numbers (tap to open WhatsApp). Reset a password or remove an account | View: both. Reset and remove: owner |
| Quiz insights | Popular families, occasions and genders, most recommended scents, recent results | Owner, admin |
| Team | Add admins, reset their passwords, remove them | Owner |

Customers who open `/admin` see a "team only" message, and logged-out visitors are sent to the login page.

Design tokens (colours, fonts) live in `src/index.css` under `@theme`.

## Photos

Staff add photos in **Admin > Catalog > Add/Edit scent > Photos** (up to 4, first = cover, "Make cover" to reorder). Large phone photos are shrunk in the browser before upload. The shop shows the cover on cards, all photos on the scent page, and small crops in the shortlist, quiz results and admin table; scents without photos keep the drawn bottle.

Delivery URLs get `f_auto,q_auto` so each device receives a small, modern image format.

**Photo guidelines:** portrait about 4:5, bottle centred, plain light background, soft daylight, at least 1200 px tall, under 10 MB each (Cloudinary free plan limit). Take the cover shot straight on; use the other three for angle, box and scale.

## Prices and comments

- **Prices:** every scent card, the scent page and the shortlist show the price of its collection. While the offer runs, the offer price is shown with the regular price crossed out and an offer badge on the scent page. Owners and admins change prices, the offer name and the last day in **Admin > Prices**.
- **Comments:** each scent page has a comments section. Anyone can read; posting needs a login. People can delete their own comments, and staff moderate everything in **Admin > Comments**.
- **Countdown:** while an offer has a last day, a banner above the header and the scent page show a live countdown. When it reaches zero the banner disappears and prices go back to normal.
