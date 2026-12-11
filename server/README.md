# SpectraGuide API

Express 5 + MongoDB (Mongoose) + TypeScript. Base path: `/api`. All responses are JSON with `success: boolean`; errors add `message` (and `details` for validation).

## Run
```bash
cp .env.example .env      # set MONGO_URI and JWT_SECRET (32+ chars in production)
npm install
npm run seed              # catalog (+ owner if ADMIN_EMAIL/ADMIN_PASSWORD set)
npm run dev               # http://localhost:5000
npm run build && npm start
```
Tests: `npm test` runs the unit tests; set `TEST_MONGO_URI` (a throwaway database, it is wiped) to also run the API integration tests.

Seed modes: `seed` (add missing), `seed:update` (overwrite from dataset), `seed:fresh` (wipe perfumes first).

## Auth
`Authorization: Bearer <token>`. Roles: `owner` > `admin` > `customer`. A password change invalidates older tokens.

## Endpoints
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/health` | public | DB status |
| GET | `/contact` | public | Instagram handle; WhatsApp only says `requiresLogin` |
| GET | `/auth/setup-status` | public | `needsSetup`, `requiresSetupKey` |
| POST | `/auth/setup` | public, once | `{name,email,password,setupKey?}` creates owner |
| POST | `/auth/register` | public | `{name,email,password,phone?}` creates customer |
| POST | `/auth/login` | public | `{email,password}` -> `{token,user}` |
| GET/PUT/DELETE | `/auth/me` | logged in | PUT `{name?,email?,phone?}`; DELETE `{password}` (not owner) |
| PUT | `/auth/password` | logged in | `{currentPassword,newPassword}` -> fresh token |
| GET | `/perfumes` | public | Filters: `gender`, `includeUnisex=true`, `family`, `occasion`, `line`, `inStock`, `featured`, `search` |
| GET | `/perfumes/:idOrCode` | public | ObjectId or 3-digit code, e.g. `057` |
| POST/PUT/DELETE | `/perfumes[/:idOrCode]` | admin | PUT merges note tiers |
| POST | `/consultations` | public | `{family,gender,occasion}` -> top 3 `recommendations` + `inquiryId` |
| GET | `/consultations`, `/consultations/popular` | admin | Recent inquiries; quiz analytics |
| POST | `/chat/whatsapp` | logged in | `{perfumeCodes?,consultationId?,note?}` -> `{url}` (wa.me link), records a lead |
| GET | `/leads`, `/customers` | admin | `?page=&limit=`; leads also `?status=new\|contacted\|closed` |
| PATCH | `/leads/:id` | admin | `{status}`: `new`, `contacted` or `closed` |
| GET/POST | `/users` | owner | List staff; create admin |
| PUT | `/users/:id/password` | owner | `{newPassword}` |
| DELETE | `/users/:id` | owner | Not the owner account |

Enums (`src/constants/perfume.ts`): lines `Gold|White|Standard`; genders `Men|Women|Unisex`; families `Fresh & Citrus|Woody & Spicy|Oriental & Oud|Floral & Sweet`; occasions `Office & Daily|Date Night|Events & Party|Hot Weather`.

## Photos (Cloudinary)

Photos are stored on Cloudinary; MongoDB only keeps `{ publicId, url }` per photo (max 4, the first is the cover).

1. Create a free account at cloudinary.com, then open **Settings > API Keys** and copy the **API environment variable**.
2. Put it in `.env` (never commit it):
   ```
   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
   CLOUDINARY_FOLDER=spectraguide/perfumes   # optional
   ```
3. Restart the server. Without the keys everything else works; the upload endpoint answers 503 with a clear message.

How it works: `POST /api/uploads/sign` (staff only) returns a short-lived signature, the browser uploads the file straight to Cloudinary, and the admin form saves the resulting URL with the perfume. Only URLs from your own Cloudinary account are accepted. Photos removed from a perfume (or a deleted perfume) are deleted from Cloudinary on a best-effort basis.

**Attaching the photos already in Cloudinary:** `npm run photos:attach` links the uploaded `spectra_guide` photos to their perfumes by number (add `-- --force` to replace existing photos). Edit the `PHOTOS` list in `src/seed/attachPhotos.ts` when you upload more.

## Prices and comments

| Method | Path | Who | What |
|---|---|---|---|
| GET | `/api/pricing` | anyone | Prices per line as shoppers see them now (`price`, `salePrice`, active offer) |
| GET | `/api/pricing/settings` | staff | Raw prices and offer settings for the editor |
| PUT | `/api/pricing` | staff | Save prices and the offer (`prices`, `promo: { active, label, prices, endsAt }`) |
| GET | `/api/perfumes/:code/comments` | anyone | Comments on a scent, newest first (`?page=&limit=`) |
| POST | `/api/perfumes/:code/comments` | logged in | Add a comment (2 to 500 characters, max 3 per person per scent) |
| DELETE | `/api/comments/:id` | author or staff | Delete a comment |
| GET | `/api/comments` | staff | All comments, for moderation |

**Prices** are per collection in whole KES. Defaults on a fresh database: Gold 1,200 (Christmas offer 1,000), White 1,000 (offer 900), Standard has no price until you set one in **Admin > Prices**. The default offer runs through 10 January 2027. An offer needs a lower price than the regular one. `endsAt` is a date such as `2026-12-31` and means the end of that day in Nairobi time; after it the offer disappears by itself. Collections without a price show no price in the shop.

**Comments** show only the first name and last initial publicly. They are removed when their scent or their author's account is deleted.
