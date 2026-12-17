# DHOHSS · NSS Unit 301 School Library Website

**Our Mission:** DHOHSS, NSS Unit 301 provides Malayalam & English school library books for our neighbours in the surrounding community, delivered directly by NSS Volunteers.

Full-stack platform built with **React (Vite + TypeScript)**, **NestJS (TypeORM + JWT)**, **PostgreSQL**, and **Docker**.

## Folder Structure

- `frontend/` — React public book catalogue, enquiry modal popup, JWT login, and Admin Dashboard
- `backend/` — NestJS REST API, TypeORM entities, PostgreSQL migrations (`src/migrations/`), JWT auth, and Excel import/template endpoints
- `docker-compose.yml` — PostgreSQL 16 + NestJS Backend (runs migrations on startup) + Nginx-served React Frontend

## Key Features

- **Public Catalogue (No Login Required):** Visitors immediately see books, filter by Malayalam/English, Category Number, and Availability, and click **Enquiry** to submit **Name**, **Phone Number**, **Place**, and optional **Landmark**.
- **JWT Auth & User Management:** A main `SUPER_ADMIN` account is seeded automatically (`admin@library.local` / `Admin@123` by default via `.env`), and can create/manage additional admin/staff users.
- **2 Separate Excel Uploads:** Admin can upload one `.xlsx` file for **Malayalam books** and a second `.xlsx` file for **English books**, plus download sample Excel templates.
- **Manual Book Entry with Category by Number:** Categories have unique numbers (`1`–`10` seeded by migration, editable/extendable). When adding a book manually, admins can select or type the category number.
- **Enquiry Approval & NSS Volunteer Delivery Workflow:**
  1. A resident in the school's nearby locality submits an enquiry (`PENDING`) without needing to log in.
  2. Admin clicks **Approve** → book is automatically marked **Not Available**.
  3. Admin passes the book to an **NSS Volunteer** (`ASSIGNED_TO_STUDENT`) with the requester's place and landmark.
  4. Admin marks **Delivered** when the NSS volunteer hands the book to the person in the locality, and **Returned** when back (which marks the book **Available** again).

## Quick Start with Docker

```bash
cp .env.example .env
docker compose up --build -d
```

- **Website:** http://localhost:8090
- **Backend API:** http://localhost:3010/api/health
- **PostgreSQL (host port):** localhost:5435
- **Default Super Admin Login:** `admin@library.local` / `Admin@123` (change in `.env`)

## Local Development

1. Start PostgreSQL (or run `docker compose up -d postgres`).
2. Backend:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run migration:run
   npm run start:dev
   ```
3. Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Hero images (`images/hero/`)

| File | Size | Use |
|---|---|---|
| `patha-hero-desktop-16x9-navy.webp` | 1920×1080 | Desktop hero (navy fade on the left for text) |
| `patha-hero-desktop-16x9.webp` | 1920×1080 | Desktop hero, no tint |
| `patha-hero-desktop-wide.webp` | 2400×1000 | Wide desktop banner |
| `patha-hero-mobile-9x16.webp` | 1080×1920 | Mobile hero |
| `patha-hero-mobile-4x5.webp` | 1080×1350 | Mobile cards / social |

Each also has a `.jpg` fallback.

```html
<picture>
  <source media="(max-width: 768px)" srcset="images/hero/patha-hero-mobile-9x16.webp">
  <img src="images/hero/patha-hero-desktop-16x9-navy.webp" alt="Speaker at Patha"
       style="width:100%;height:100%;object-fit:cover;object-position:right center;">
</picture>
```
