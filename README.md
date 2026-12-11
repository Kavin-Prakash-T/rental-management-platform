# RentSphere — Event & Equipment Rental Management Platform

**RentSphere** is a full-stack event and equipment rental management platform and CRM built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB. It combines a public equipment catalog and AI FAQ storefront with a complete admin operations, inventory, billing, accounting, and business intelligence console.

---

## Key Features

### 1. Public Storefront & AI Assistant
- **Landing & Catalog Showcase** (`/`): Business overview, services, rental workflow, policies, FAQs, and contact details.
- **Public Equipment Catalog**: Live, unauthenticated browsing (`GET /api/public/products`, `GET /api/public/categories`) with search, category filtering, sorting, pagination, and daily/hourly rental rates (internal stock counts and purchase costs remain hidden).
- **Public FAQ Chatbot**: Interactive widget (`POST /api/public/chat`) powered by direct FAQ matching and Groq LLM responses grounded in active catalog and business data.

### 2. Executive Dashboard & Financial Overview
- **Real-Time KPI Summary**: Tracks invoiced rental revenue vs. verified cash collected, active/confirmed/overdue rentals, available fleet units, and accrual vs. cash operating profit.
- **Financial Accounting Breakdown**: Separates invoiced revenue, verified payments collected, outstanding receivables, active operating expenses, and refundable security deposit liabilities.
- **Interactive Charts & Operational Watchlists**: Monthly Revenue vs. Expenses, Booking Trends, Operating Profit Trends, Equipment Utilization (`Recharts`), Inventory Pool overview, Most Rented Equipment, Upcoming/Overdue Returns, and Recent Bookings.
- **Date Range & Period Filtering + CSV Exports**: Filter dashboard metrics by period (`This Month`, `Last Month`, `This Year`, `All Time`, or custom date range) and export CSV ledgers.

### 3. Rental Bookings & Scheduling
- **Full Rental Lifecycle**: `Draft` → `Confirmed` → `Issued` → `Completed` / `Cancelled`.
- **Booking Creation & Editing**: Multi-item equipment selection, daily or hourly billing, discounts, custom or shop-default refundable security deposits, delivery addresses, and optional backend transportation fee calculation.
- **Live Availability Checking**: Pre-submission and date-range availability checks (`POST /api/inventory/check-availability`) accounting for overlapping confirmed/issued bookings and maintenance holds.
- **Atomic Stock Transactions**: Confirming reserves stock, issuing moves units to `On Rent`, cancelling releases reserved stock, and partial/full check-in modals log returned unit conditions (serviceable vs. damaged units routed to maintenance).
- **Booking Calendar**: Monthly visual calendar (`/admin/calendar`) displaying all non-cancelled bookings across dates.

### 4. Catalog, Inventory & Maintenance
- **Equipment Categories**: Create, edit, search, filter, and activate/deactivate categories with automatic unique slug generation.
- **Equipment Products**: Manage catalog items with auto-generated or custom uppercase SKUs, daily/hourly rates, purchase price valuation, total stock quantity, condition status (`new`, `good`, `fair`, `poor`), and per-product detail views.
- **Inventory & Stock Pool**: Real-time breakdown across `Available`, `Reserved`, `On Rent (Issued)`, `Maintenance`, and `Damaged` quantities, plus an Overdue Rentals watch list and future date-range availability checker per SKU.
- **Equipment Maintenance**: Schedule preventive servicing or log corrective repairs (`scheduled` → `in_progress` → `completed` / `cancelled`), hold units out of available stock during active repairs, track repair costs, and release serviced stock back to inventory.

### 5. External Transportation Logistics
- **Carrier Arrangement Tracking**: Coordinate external delivery, pickup, or round-trip carriers linked to bookings with vehicle number, contact details, pickup/delivery addresses, and workflow status (`scheduled`, `in_transit`, `completed`, `cancelled`).
- **Clear Fee Separation**: Distinguishes pass-through carrier charges (`shop_collected` vs. `customer_direct`) from RentSphere's arrangement fee revenue, along with settlement tracking (`pending`, `collected`, `paid_to_provider`, `completed`).

### 6. Customers, Tax Invoicing & Payment Ledger
- **Customer Directory**: Manage client profiles (unique phone, optional email, billing/event address, internal notes, active status) and inspect per-customer booking history, payment history, and balance overview.
- **Tax Invoices & PDF / UPI QR Generation**:
  - Generate itemized tax invoices from confirmed, issued, or completed bookings with automatic CGST/SGST/IGST, discount, transportation, and deposit calculations.
  - Server-side PDF invoice generation (`pdfkit`) with preview and download (`/api/invoices/:id/pdf`).
  - Dynamic UPI payment QR code generation (`qrcode`) via `/api/invoices/:id/qr`.
  - Invoice cancellation support when revisions are required.
- **Manual Payment Ledger**: Record verified payments (`cash`, `upi`, `bank_transfer`, `card`, `cheque`) for advance, rental, or security deposit purposes, process security deposit refunds, and reverse erroneous receipts with automatic invoice balance recalculation.

### 7. Expenses, Reports & AI Business Insights
- **Business Expenses**: Track operating expenses across categories (`equipment_purchase`, `maintenance`, `salaries`, `electricity`, `shop_rent`, `fuel`, `miscellaneous`) with monthly summaries and audit-safe voiding.
- **Business Analytics & Reports**: Dedicated multi-tab reporting suite (`/admin/reports`) covering:
  - Revenue & Cash Collections
  - Operating Expenses & Category Breakdown
  - Accrual & Cash Profit Trends
  - Product & Category Performance
  - Fleet & Per-SKU Utilization
  - Outstanding Payments & Receivables Aging (`0–30`, `31–60`, `61–90`, `90+` days)
  - Maintenance Cost Ratio vs. Fleet Asset Value
  - CSV report exports for each report type
- **AI Business Insights**: Natural-language executive assistant (`/admin/insights`, `POST /api/admin/ai/chat`) powered by Groq tool calling over live profit, expense, equipment performance, utilization, receivable, and dashboard analytics.

### 8. Automated Email Notifications, Daily Cron & Settings
- **Transactional & Reminder Emails**: Automated emails via `nodemailer` for booking confirmations, equipment issuance, PDF invoice delivery, payment receipts, upcoming return reminders, overdue rental reminders, and booking completion.
- **Notification Audit & Retry**: Global and entity-scoped `NotificationLog` history showing `sent` / `failed` / `skipped` status with one-click retry and manual return reminder dispatch.
- **Daily Vercel Cron Job**: `GET /api/cron/rental-reminders` scheduled once daily at **8:00 AM IST (`30 2 * * *` UTC)**, secured by `CRON_SECRET` (`Authorization: Bearer <CRON_SECRET>`) and protected by daily IST idempotency keys (`Asia/Kolkata`).
- **Business Settings**: Configure UPI ID & display name, invoice prefix, currency, GSTIN & CGST/SGST/IGST rates, percentage or fixed security deposit rules, default transportation arrangement fees, and return reminder preferences.

### 9. Security & Architecture
- **Single-Admin Environment Authentication**: Configured via `ADMIN_USER`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` with JWT HTTP-only cookies and `Authorization: Bearer` support.
- **CSRF & Request Protection**: CSRF token validation on mutating admin requests, `helmet` security headers, strict CORS origin checking with credentials, `10kb` JSON body limits, and `zod` schema validation on all endpoints.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router 7, Tailwind CSS v4, Axios, React Hook Form, Recharts, Lucide React, React Hot Toast, React Markdown, date-fns |
| **Backend** | Node.js (ESM), Express 5, MongoDB & Mongoose 9, Zod 4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `helmet`, `cors`, `morgan` |
| **Documents, Mail & AI** | `pdfkit` (PDF invoices), `qrcode` (UPI QR codes), `nodemailer` (SMTP emails), `groq-sdk` (AI chatbots) |
| **Deployment** | Vercel (separate Frontend SPA & Backend Express Serverless projects + Vercel Cron) |

---

## Project Structure

```text
rental-management-platform/
├── frontend/
│   ├── index.html
│   ├── vercel.json                 # SPA rewrite rules for React Router
│   ├── vite.config.js
│   └── src/
│       ├── components/             # Modular UI components by domain
│       ├── config/                 # Static business info & FAQ fallback data
│       ├── context/                # AuthContext provider
│       ├── hooks/                  # useAuth, useChat, useDebounce
│       ├── layouts/                # PublicLayout, AdminLayout
│       ├── pages/
│       │   ├── public/             # Home, NotFound
│       │   └── admin/              # Dashboard, Bookings, Inventory, Finance, Reports, Settings, AI Insights
│       ├── routes/                 # AppRoutes, ProtectedRoute
│       ├── services/               # Axios API client & domain service modules
│       └── utils/                  # Currency, date, download, and error helpers
├── backend/
│   ├── server.js                   # Express app entry point (local + Vercel serverless)
│   ├── vercel.json                 # Daily 8:00 AM IST cron job configuration
│   ├── config/                     # MongoDB connection, Groq client, Nodemailer transport
│   ├── controllers/                # Route controllers
│   ├── middlewares/                # Auth, CSRF, Cron auth, AI sanitizer, Zod validation, error handling
│   ├── models/                     # Mongoose schemas (Booking, Product, Category, Customer, Invoice, Payment, Expense, Maintenance, Transport, Settings, NotificationLog, Faq, Admin)
│   ├── routes/                     # Express API route definitions
│   ├── services/                   # Business logic, availability transactions, analytics, PDF/email/AI services
│   ├── utils/                      # ApiError, ApiResponse, asyncHandler, currency, email templates, pdfkit, qrCode, JWT
│   └── validators/                 # Zod request validation schemas
└── README.md
```

---

## API Overview

Base prefix: `/api`

- **Health**: `GET /`, `GET /api/health`
- **Auth**: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Public**: `GET /api/public/business`, `GET /api/public/products`, `GET /api/public/products/:id`, `GET /api/public/categories`, `GET /api/public/faqs`, `POST /api/public/chat`
- **Catalog & Inventory**: `/api/categories`, `/api/products`, `/api/inventory`, `/api/maintenance`
- **Operations & Customers**: `/api/customers`, `/api/bookings`, `/api/transport`
- **Billing & Finance**: `/api/invoices`, `/api/payments`, `/api/expenses`
- **Analytics & AI**: `/api/dashboard`, `/api/reports`, `/api/ai`, `/api/admin/ai`
- **Notifications, Settings & Cron**: `/api/notifications`, `/api/settings`, `/api/faqs`, `GET /api/cron/rental-reminders`

---

## Local Development Setup

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas or local MongoDB instance
- Groq API key (for AI chatbots) and SMTP credentials (optional, for emails)

### 1. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env` based on `backend/.env.example`:
```env
MONGODB_URI=your_mongodb_connection_string
PORT=3000

JWT_SECRET=change_this_to_a_long_random_secret
EXPIRES_IN=1d

ADMIN_USER=admin
ADMIN_EMAIL=admin@rentsphere.com
ADMIN_PASSWORD=your_secure_password

FRONTEND_URL=http://localhost:5173
CRON_SECRET=your_long_random_cron_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true

GROQ_API_KEY=gsk_your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
```

Start the backend server:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

Create `frontend/.env` based on `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:3000/api
```

Start the frontend development server:
```bash
npm run dev
```

Build and lint the frontend:
```bash
npm run build
npm run lint
```

---

## Vercel Deployment Guide

Deploy `frontend` and `backend` as **two separate Vercel projects** from the same repository:

1. **Backend Project** (Root Directory: `backend`)
   - Uses [backend/vercel.json](backend/vercel.json) with a single daily cron job at `30 2 * * *` (**8:00 AM IST**, `02:30 UTC`) calling `/api/cron/rental-reminders` (compatible with Vercel Free/Hobby plan).
   - Set all backend environment variables in Vercel Project Settings, including `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` (your deployed frontend URL), `CRON_SECRET`, `ADMIN_USER`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `GROQ_API_KEY`, and SMTP variables.
   - Allow `0.0.0.0/0` in MongoDB Atlas **Network Access** so Vercel Serverless functions can connect.
   - Verify deployment via `GET https://<your-backend>.vercel.app/api/health`.

2. **Frontend Project** (Root Directory: `frontend`)
   - Uses [frontend/vercel.json](frontend/vercel.json) to rewrite SPA routes to `/index.html`.
   - Set `VITE_API_URL=https://<your-backend>.vercel.app/api` in Vercel Project Settings.
