# Mini Spectra client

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
`/` home (hero, catalog, scent finder, story) · `/perfume/:code` · `/login` · `/register` · `/account`

Design tokens (colours, fonts) live in `src/index.css` under `@theme`.
