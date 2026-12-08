# ✨ Mini Spectra - Digital Perfume Catalog & Fragrance Consultation Platform

A full-stack **MERN + TypeScript (MVC)** web application built for **[@ra_hvic](https://instagram.com)**, an independent reseller of **Mini Spectra.Ke** **18ml Pocket Eau de Parfum** fragrances.

Designed purely as a **digital fragrance catalog, marketing showcase, and scent consultation tool** (with **zero in-app payment transactions**), this platform helps fragrance lovers explore affordable 18ml designer-inspired scents, understand fragrance notes, find their signature scent via an interactive consultation guide, and connect directly via **WhatsApp** or **Instagram** for personalized recommendations and inquiries.

---

## 🎯 Core Purpose

1. **Interactive 18ml Perfume Catalog**: A clean, mobile-first showcase of Mini Spectra 18ml pocket perfumes featuring scent pyramids (Top, Heart, Base notes), designer inspiration references, wear occasions, and availability status.
2. **Guided Fragrance Consultation**: An interactive **Scent Finder Quiz** that recommends the best 18ml Spectra numbers based on a visitor's preferred scent family (Fresh, Sweet/Gourmand, Woody/Oud, Floral), gender preference, and occasion.
3. **Login-gated WhatsApp & open Instagram**: Anyone can browse the catalog and take the quiz without an account. To continue to a **WhatsApp** chat, visitors log in or sign up first, then get a one-click link that pre-fills their shortlist and quiz result. **Instagram (`@ra_hvic`)** stays a public link. No checkout or online payments.

---

## 🏗️ Tech Stack & Architecture

Built using a clean **MVC (Model–View–Controller)** architecture across both client and server for scalability and strict TypeScript safety.

### Front-End (`client/`)
* **Framework**: React 19 + Vite + TypeScript
* **Styling**: Tailwind CSS v4 via `@tailwindcss/vite` (theme tokens live in CSS, no config file)
* **State Management**: Zustand (Saved wishlist/shortlist & scent quiz state)
* **Routing**: React Router DOM
* **HTTP Client**: Axios
* **Icons**: Lucide React

### Back-End (`server/`)
* **Runtime & Framework**: Node.js + Express + TypeScript (`tsx`)
* **Database**: MongoDB + Mongoose ODM
* **Authentication**: JWT (`jsonwebtoken`) + `bcryptjs` (Reseller catalog management)
* **Middleware**: Helmet, CORS, rate limiting (login and consultations) & centralized error handling

---

## 📂 Project Structure (Monorepo MVC)

```text
designer-perfumes/
├── .gitignore                  # Unified ignore rules for client & server
├── README.md                   # Project documentation
├── client/                     # React + TypeScript MVC Front-End
│   ├── .env.example
│   └── src/
│       ├── models/             # [M] Perfume & Consultation TypeScript interfaces + API calls
│       ├── views/              # [V] Catalog pages, Scent Quiz UI, Layouts & Perfume Cards
│       ├── controllers/        # [C] Custom hooks & Zustand stores (Filtering, Shortlist, Quiz)
│       ├── services/           # Axios config & WhatsApp / Instagram link builders
│       └── utils/              # Scent note helpers & formatting utilities
└── server/                     # Express + MongoDB TypeScript MVC Back-End
    ├── .env.example
    └── src/
        ├── config/             # MongoDB connection logic
        ├── models/             # [M] Mongoose Schemas (Perfume, ConsultationInquiry, User)
        ├── controllers/        # [C] Catalog filtering, scent matching & admin CRUD
        ├── routes/             # RESTful API endpoints
        └── middlewares/        # Admin auth guard & global error handler
```

---

## 🌟 Key Features

### 1. Visual 18ml Designer Catalog
* **Filter & Search**: Browse by Spectra code/name, designer inspiration (e.g., *Sauvage, Good Girl, Baccarat Rouge 540*), gender (*Men, Women, Unisex*), or scent family.
* **Fragrance Note Breakdown**: Visual display of **Top**, **Heart (Middle)**, and **Base** notes plus longevity and best time to wear (Day/Night).
* **Availability Badges**: Clear *Available* or *Restocking Soon* indicators without e-commerce cart clutter.

### 2. Digital Scent Consultant
* **Scent Match Quiz**: Visitors answer 3–4 quick questions about their style and occasion to get tailored 18ml Mini Spectra recommendations.
* **Scent Layering Tips**: Educational guides on combining two 18ml pocket perfumes to create a unique signature aroma.

### 3. My Scent Shortlist & Direct Inquiry
* **Wishlist / Shortlist Drawer**: Visitors can bookmark 18ml perfumes they are interested in while browsing.
* **Login-Gated WhatsApp Consultation**: After signing in, the visitor is sent to WhatsApp with a pre-filled message containing their name, shortlisted perfumes and quiz result. The WhatsApp number is held by the server and only released to logged-in users.
* **Instagram Showcase Integration**: Direct profile links to **`@ra_hvic`** for reels, customer reviews, and new arrival updates.

### 4. Reseller Admin Panel
* Add, edit and delete 18ml Mini Spectra numbers, toggle stock status, review popular consultation requests, see who signed up and who started a WhatsApp chat (and about which perfumes), and (owner only) manage admin accounts.

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18+)
* **MongoDB** (Local or MongoDB Atlas)

### 1. Clone the Repository
```bash
git clone https://github.com
cd designer-perfumes
```

### 2. Back-End Setup (`server/`)
```bash
cd server
npm install
cp .env.example .env
```
Configure `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/minispectra_catalog
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# First account (the owner). Either set these and run `npm run seed`,
# or leave them empty and use the first-run setup screen in the app
ADMIN_NAME=Admin
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=use_a_strong_password

# Recommended in production: the first-run setup must then send this key
ADMIN_SETUP_KEY=

# Contact details. The WhatsApp number (digits only, with country code) is only
# handed out to logged-in customers. Instagram is public.
WHATSAPP_NUMBER=254742250184
INSTAGRAM_HANDLE=ra_hvic

# Reverse proxies in front of the API (1 on Render, Railway, Heroku), 0 if none
TRUST_PROXY=0
```
Seed the catalog (18 perfumes) and, if ADMIN_EMAIL and ADMIN_PASSWORD are set, the owner account:
```bash
npm run seed          # adds missing perfumes only, never overwrites admin edits
npm run seed:update   # overwrites existing perfumes with the dataset values
npm run seed:fresh    # deletes all perfumes, then re-inserts the dataset
```
Start the back-end server:
```bash
npm run dev
```

### 3. Front-End Setup (`client/`)
Open a second terminal:
```bash
cd client
npm install
cp .env.example .env
```
Configure `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the front-end client:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 📡 API Endpoints

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verify API server and database status | Public |
| `GET` | `/api/contact` | Instagram link, and whether WhatsApp is available (the number is not included) | Public |
| `GET` | `/api/perfumes` | Fetch 18ml catalog. Filters: `gender`, `includeUnisex=true`, `family`, `occasion`, `line`, `inStock`, `featured`, `search` | Public |
| `GET` | `/api/perfumes/:id` | Full scent profile. `:id` is a Mongo id or a 3 digit Spectra code (e.g. `057`) | Public |
| `POST` | `/api/consultations` | Save scent quiz answers (`family`, `gender`, `occasion`) and return up to 3 matched perfumes | Public |
| `POST` | `/api/auth/register` | Customer sign-up (`name`, `email`, `password`, optional `phone`) | Public |
| `POST` | `/api/auth/login` | Log in (customers, admins and the owner), returns a JWT and the role | Public |
| `GET` | `/api/auth/setup-status` | Tells the client whether the one-time owner setup screen is needed | Public |
| `POST` | `/api/auth/setup` | Create the owner account (only works while no owner exists) | Public, first run only |
| `POST` | `/api/chat/whatsapp` | Record the lead and return the pre-filled `wa.me` link. Body: optional `perfumeCodes`, `consultationId`, `note` | Logged in |
| `GET` | `/api/auth/me` | Current account profile | Logged in |
| `PUT` | `/api/auth/me` | Update own name, email or phone | Logged in |
| `PUT` | `/api/auth/password` | Change own password (needs the current one) | Logged in |
| `DELETE` | `/api/auth/me` | Delete own account and its chat history (needs the password). Not available to the owner | Logged in |
| `POST` | `/api/perfumes` | Add a new 18ml Mini Spectra perfume to the catalog | Admin |
| `PUT` | `/api/perfumes/:id` | Update perfume details, stock status or featured flag | Admin |
| `DELETE` | `/api/perfumes/:id` | Remove a perfume from the catalog | Admin |
| `GET` | `/api/consultations` | Most recent consultation requests | Admin |
| `GET` | `/api/consultations/popular` | Popular families, occasions, genders and most recommended perfumes | Admin |
| `GET` | `/api/customers` | Customers who signed up (`?page=&limit=`) | Admin |
| `GET` | `/api/leads` | Who started a WhatsApp chat, and about which perfumes (`?page=&limit=`) | Admin |
| `GET` | `/api/users` | List staff accounts (owner and admins) | Owner |
| `POST` | `/api/users` | Create an admin account | Owner |
| `PUT` | `/api/users/:id/password` | Reset an admin's or customer's password | Owner |
| `DELETE` | `/api/users/:id` | Remove an admin or customer account | Owner |

### Accounts & access

* **Browsing needs no account.** The catalog, filters, perfume details and the scent quiz are open to everyone.
* **Chatting on WhatsApp needs a customer account.** Visitors sign up (name, email, password, optional phone) or log in, then the server returns a pre-filled `wa.me` link and records the lead. Instagram stays public.
* **Customer**: can use the chat link and manage their own profile, password and account. No access to anything admin.
* **Admin**: created by the owner. Manages the catalog and views consultations, customers and leads, but cannot manage accounts.
* **Owner**: the first staff account, created through the setup screen or the seed. Manages admins and can reset or remove customers. There is only one owner, and it cannot be deleted.
* The owner setup closes as soon as an owner exists, and customer sign-ups never block it. Set `ADMIN_SETUP_KEY` in production so nobody else can claim the owner account first.
* There is no email service, so a forgotten password is reset by the owner (customers can reach out on Instagram).
* Changing or resetting a password signs out every older session. Requests send `Authorization: Bearer <token>`.

--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verify API server and database status | Public |
| `GET` | `/api/perfumes` | Fetch 18ml catalog. Filters: `gender`, `includeUnisex=true`, `family`, `occasion`, `line`, `inStock`, `featured`, `search` | Public |
| `GET` | `/api/perfumes/:id` | Full scent profile. `:id` is a Mongo id or a 3 digit Spectra code (e.g. `057`) | Public |
| `POST` | `/api/perfumes` | Add a new 18ml Mini Spectra perfume to the catalog | Admin |
| `PUT` | `/api/perfumes/:id` | Update perfume details, stock status or featured flag | Admin |
| `DELETE` | `/api/perfumes/:id` | Remove a perfume from the catalog | Admin |
| `POST` | `/api/consultations` | Save scent quiz answers (`family`, `gender`, `occasion`) and return up to 3 matched perfumes | Public |
| `GET` | `/api/consultations` | Most recent consultation requests | Admin |
| `GET` | `/api/consultations/popular` | Popular families, occasions, genders and most recommended perfumes | Admin |
| `GET` | `/api/auth/setup-status` | Tells the client whether the one-time setup screen is needed | Public |
| `POST` | `/api/auth/setup` | Create the owner account (only works while no account exists) | Public, first run only |
| `POST` | `/api/auth/login` | Log in, returns a JWT | Public |
| `GET` | `/api/auth/me` | Current account profile | Admin |
| `PUT` | `/api/auth/me` | Update own name or email | Admin |
| `PUT` | `/api/auth/password` | Change own password (needs the current one) | Admin |
| `GET` | `/api/users` | List accounts | Owner |
| `POST` | `/api/users` | Create an admin account | Owner |
| `PUT` | `/api/users/:id/password` | Reset an admin's password | Owner |
| `DELETE` | `/api/users/:id` | Remove an admin account | Owner |

### Accounts & access

* **Visitors need no account.** Browsing the catalog, filters, perfume details and the scent quiz are open to everyone. Login is only for managing the system.
* **Owner**: the first account, created through the setup screen or the seed. Manages the catalog and the admin accounts. There is only one owner, and it cannot be deleted.
* **Admin**: created by the owner. Manages the catalog and views consultation insights, but cannot manage accounts.
* There is no public sign-up. The first-run setup closes as soon as one account exists. Set `ADMIN_SETUP_KEY` in production so nobody can claim the owner account before you do.
* Changing or resetting a password signs out every older session. Admin requests send `Authorization: Bearer <token>`.

--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verify API server and database status | Public |
| `GET` | `/api/perfumes` | Fetch 18ml catalog. Filters: `gender`, `includeUnisex=true`, `family`, `occasion`, `line`, `inStock`, `featured`, `search` | Public |
| `GET` | `/api/perfumes/:id` | Full scent profile. `:id` is a Mongo id or a 3 digit Spectra code (e.g. `057`) | Public |
| `POST` | `/api/perfumes` | Add a new 18ml Mini Spectra perfume to the catalog | Admin |
| `PUT` | `/api/perfumes/:id` | Update perfume details or availability status | Admin |
| `POST` | `/api/consultations` | Save scent quiz answers (`family`, `gender`, `occasion`) and return up to 3 matched perfumes | Public |
| `GET` | `/api/consultations` | Most recent consultation requests | Admin |
| `GET` | `/api/consultations/popular` | Popular families, occasions, genders and most recommended perfumes | Admin |
| `POST` | `/api/auth/login` | Admin login, returns a JWT | Public |
| `GET` | `/api/auth/me` | Current admin profile | Admin |

Admin requests send `Authorization: Bearer <token>`. There is no public sign-up: the admin is created by the seed script.

--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verify API server status | Public |
| `GET` | `/api/perfumes` | Fetch 18ml catalog (supports `?gender=`, `?family=`, `?occasion=`, `?search=`) | Public |
| `GET` | `/api/perfumes/:id` | Get full scent profile & notes for a specific 18ml perfume | Public |
| `POST` | `/api/perfumes` | Add a new 18ml Mini Spectra perfume to the catalog | Admin |
| `PUT` | `/api/perfumes/:id` | Update perfume details or availability status | Admin |
| `POST` | `/api/consultations` | Save scent quiz responses & return matched recommendations | Public |

---

## 📱 Connect & Consult
* **WhatsApp**: [Chat on WhatsApp (+254 742 250 184)](https://wa.me)
* **Instagram**: [@ra_hvic](https://instagram.com)

---

## 📄 Disclaimer
*This web application serves strictly as an informational fragrance catalog and scent consultation platform for **Mini Spectra (18ml)** perfumes curated by **@ra_hvic**. No financial transactions are processed on this site. Designer fragrance names are referenced solely to describe scent profiles.*