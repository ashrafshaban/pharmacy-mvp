# Pharmacy Management System MVP

A complete, production-like Pharmacy Management MVP for small pharmacies. Built with React + TypeScript (frontend) and Node.js + Express + TypeScript (backend), using SQLite for data storage.

## Features

- **Dashboard** — medicines, stock alerts, today's sales, customers, recent transactions
- **Medicine Management** — full CRUD with search, filter, pagination, sorting
- **Categories** — CRUD for medicine categories
- **Customers** — CRUD for customer records
- **Sales (POS)** — create sales, tax calculation, automatic inventory deduction
- **Inventory Alerts** — low stock, out of stock, expired, near expiry warnings
- **Reports** — daily/weekly/monthly sales, inventory reports, CSV export
- **Authentication** — JWT with Admin and Pharmacist roles

## Two Modes

| Mode | Env Variable | Backend Required |
|------|-------------|------------------|
| **Mock** | `VITE_APP_MODE=mock` | No |
| **API** | `VITE_APP_MODE=api` | Yes |

Switch modes by changing **one** environment variable — no code changes needed.

## Prerequisites

- Node.js 20+
- npm 9+

## Quick Start (Mock Mode)

No backend required. Runs entirely in the browser with MSW.

```bash
cd frontend
cp .env.example .env
npm install
npx msw init public --save
npm run dev
```

Open http://localhost:5173 and login with:
- **Admin:** `admin` / `admin123`
- **Pharmacist:** `pharmacist` / `pharma123`

## Full Stack (API Mode)

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

API runs at http://localhost:5000  
Swagger docs at http://localhost:5000/api/docs

### Frontend

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:
```env
VITE_APP_MODE=api
VITE_API_URL=http://localhost:5000/api
```

```bash
npm install
npx msw init public --save
npm run dev
```

## Running Tests

```bash
# Frontend
cd frontend && npm test

# Backend
cd backend && npm test
```

## Project Structure

```
pharmacy-mvp/
├── frontend/          # React + Vite + MUI + MSW
│   └── src/
│       ├── app/       # App shell, theme, config
│       ├── features/  # Feature-based pages
│       ├── services/  # API service abstraction
│       ├── mocks/     # MSW handlers + mock data
│       └── shared/    # Types, utils, components
├── backend/           # Express + SQLite API
│   ├── database/      # schema.sql, seed.sql
│   └── src/modules/   # Feature modules
└── .github/workflows/ # CI/CD
```

## Deployment

### GitHub Pages (Frontend — Mock Mode)

Push to `main` triggers automatic deployment via GitHub Actions. The frontend builds with `VITE_APP_MODE=mock` — no backend needed.

Enable GitHub Pages in repository settings: **Source → GitHub Actions**.

Live URL: `https://<username>.github.io/pharmacy-mvp/`

### Backend CI

Backend CI runs on push/PR to `main`: install → lint → test → build.

## Database

SQLite database is auto-created on first backend start at `backend/database/pharmacy.db` (powered by sql.js — no native build tools required).

**Seed data includes:**
- 2 users (admin, pharmacist)
- 10 categories
- 50 medicines
- 20 customers
- 100 sales transactions

**Reset database:** delete `backend/database/pharmacy.db` and restart the server.

## API Documentation

When the backend is running, visit http://localhost:5000/api/docs for interactive Swagger UI.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 5000 in use | Change `PORT` in `backend/.env` |
| Port 5173 in use | Vite auto-picks next port, or set in `vite.config.ts` |
| CORS errors | Ensure `CORS_ORIGIN` in backend `.env` matches frontend URL |
| MSW not intercepting | Run `npx msw init public --save` and ensure `VITE_APP_MODE=mock` |
| Login fails in API mode | Verify backend is running and `VITE_API_URL` is correct |
| Database issues | Delete `pharmacy.db` and restart backend to re-seed |

## Default Credentials

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Admin |
| pharmacist | pharma123 | Pharmacist |

## Future Roadmap (Phase 2)

- Multi-branch support
- Barcode scanning at POS
- Purchase orders / supplier management
- PDF report generation
- Insurance / ERP integrations
- Role-based UI permissions
- Docker Compose for one-command local stack
- PostgreSQL migration path

## License

MIT
