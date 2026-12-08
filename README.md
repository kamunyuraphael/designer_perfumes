# ✨ Mini Spectra 18ml — Digital Perfume Catalog & Fragrance Consultation Platform

A full-stack **MERN + TypeScript (MVC)** web application built for **[@ra_hvic](https://instagram.com)**, an independent reseller of **Mini Spectra.Ke** **18ml Pocket Eau de Parfum** fragrances.

Designed purely as a **digital fragrance catalog, marketing showcase, and scent consultation tool** (with **zero in-app payment transactions**), this platform helps fragrance lovers explore affordable 18ml designer-inspired scents, understand fragrance notes, find their signature scent via an interactive consultation guide, and connect directly via **WhatsApp** or **Instagram** for personalized recommendations and inquiries.

---

## 🎯 Core Purpose

1. **Interactive 18ml Perfume Catalog**: A clean, mobile-first showcase of Mini Spectra 18ml pocket perfumes featuring scent pyramids (Top, Heart, Base notes), designer inspiration references, wear occasions, and availability status.
2. **Guided Fragrance Consultation**: An interactive **Scent Finder Quiz** that recommends the best 18ml Spectra numbers based on a visitor's preferred scent family (Fresh, Sweet/Gourmand, Woody/Oud, Floral), gender preference, and occasion.
3. **Direct Social & WhatsApp Engagement**: Seamless one-click **WhatsApp (`+254 742 250 184`)** and **Instagram (`@ra_hvic`)** deep links that pre-fill the user's selected scents or consultation results for instant personal follow-up—no checkout or online payments required.

---

## 🏗️ Tech Stack & Architecture

Built using a clean **MVC (Model–View–Controller)** architecture across both client and server for scalability and strict TypeScript safety.

### Front-End (`client/`)
* **Framework**: React 18 + Vite + TypeScript
* **Styling**: Tailwind CSS (Clean, editorial fragrance showcase aesthetic)
* **State Management**: Zustand (Saved wishlist/shortlist & scent quiz state)
* **Routing**: React Router DOM
* **HTTP Client**: Axios
* **Icons**: Lucide React

### Back-End (`server/`)
* **Runtime & Framework**: Node.js + Express + TypeScript (`tsx`)
* **Database**: MongoDB + Mongoose ODM
* **Authentication**: JWT (`jsonwebtoken`) + `bcryptjs` (Reseller catalog management)
* **Middleware**: CORS & centralized error handling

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
* **One-Click WhatsApp Consultation**: Generates a pre-filled WhatsApp message to **`0742250184`** containing the user's shortlisted perfumes or quiz results so you can advise them directly.
* **Instagram Showcase Integration**: Direct profile links to **`@ra_hvic`** for reels, customer reviews, and new arrival updates.

### 4. Reseller Admin Panel
* Easily add new 18ml Mini Spectra numbers, update fragrance descriptions, toggle stock status, and review popular consultation requests.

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
CLIENT_URL=http://localhost:5173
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
VITE_WHATSAPP_NUMBER=254742250184
VITE_INSTAGRAM_HANDLE=ra_hvic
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
