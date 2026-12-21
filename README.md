# MoneyUP!

Personal finance and budget tracking application built with HTML, CSS, JavaScript (ES Modules), Node.js, MongoDB, and Electron.

Web Development 2026 — MDM, University of Coimbra.

## Requirements

- Node.js
- pnpm
- MongoDB Community Server

## First-Time Setup

```bash
npm install
cd backend
pnpm install
cp .env.example .env
```

Default environment variables in `backend/.env`:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB_NAME=moneyup
```

## Running the Project

1. Start MongoDB (Terminal 1):

```bash
~/mongodb/bin/mongod --dbpath ~/mongodb-data
```

2. Seed demo data (optional, Terminal 2):

```bash
cd backend
pnpm run seed
```

3. Start the backend server (Terminal 2):

```bash
cd backend
pnpm start
```

4. Open the application:
   - Browser: `http://localhost:3000`
   - Desktop app (Electron, Terminal 3 at project root):

```bash
npm start
```

## Project Structure

```text
main.js                     Electron desktop entry point
client/
  index.html                Single-page application layout
  css/                      Stylesheets (variables, base, authentication, layout, overview, budgets, modals)
  js/
    main.js                 Application bootstrap and rendering
    api/                    HTTP requests to the backend
    core/                   In-memory state and hash routing
    modals/                 Modal dialogs and forms
    utilities/              Formatting, notifications, and financial calculations
    views/                  Authentication, header, overview, and budgets screens
backend/
  server.js                 Node.js HTTP server and route dispatcher
  config/                   Environment loader, default categories, and MongoDB connection
  helpers/                  Password hashing, session lookup, HTTP, money, and static file helpers
  routes/                   Authentication, dashboard, budget, and transaction handlers
  scripts/seed.js           Seeds MongoDB with a demonstration account and sample transactions
```

## Database (`moneyup`)

- `users`: account credentials (`scrypt` salted password hash), monthly income, and budget categories with priority and limit.
- `transactions`: expenses (positive `value`) and income/refunds (negative `value`), linked by `userId`.
- `sessions`: active bearer tokens created on login/register and removed on logout.

## API Endpoints

| Method | Path | Body |
| --- | --- | --- |
| `POST` | `/api/authentication/register` | `{ name, email, password }` |
| `POST` | `/api/authentication/login` | `{ email, password }` |
| `POST` | `/api/authentication/logout` | — |
| `GET` | `/api/dashboard` | — |
| `PATCH` | `/api/user/income` | `{ monthlyIncome }` |
| `PATCH` | `/api/budgets/:categoryKey` | `{ limit }` |
| `PUT` | `/api/budgets/priority` | `{ orderedKeys }` |
| `POST` | `/api/budgets/auto-define` | — |
| `POST` | `/api/transactions` | `{ title, category, description, value }` |
| `DELETE` | `/api/transactions/:id` | — |
| `POST` | `/api/application/reset` | — |
