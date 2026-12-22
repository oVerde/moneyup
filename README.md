# MoneyUP!

Personal finance and budget tracking application built with HTML, CSS, JavaScript (ES Modules), Node.js, MongoDB, and Electron.

MoneyUP! lets users register and authenticate, set their monthly income, organize budget categories by priority and spending limits (manually or via automatic budget allocation), and record expenses or income/refunds with real-time summaries.

Web Development 2026 — MDM, University of Coimbra.

![MoneyUP! Screenshot 1](docs/screenshot-1.png)

![MoneyUP! Screenshot 2](docs/screenshot-2.png)

![MoneyUP! Screenshot 3](docs/screenshot-3.png)

## Live Server

- **Live Node.js Server (DEI-UC):** [http://web-dev-grupo08.dei.uc.pt:3000](http://web-dev-grupo08.dei.uc.pt:3000)

*(Accessible from the University of Coimbra / DEI network or via the DEI VPN.)*

## Requirements

- Node.js
- pnpm
- MongoDB Community Server (only required for running the server locally)

## Running the Electron App (Connects Automatically to the Live Server)

From the project root:

```bash
pnpm install
pnpm start
```

The Electron desktop app automatically connects to the live server at `http://web-dev-grupo08.dei.uc.pt:3000` (requires access to the UC/DEI network or DEI VPN).

## Running MongoDB and the Server Locally

### 1. First-time server setup

```bash
cd server
pnpm install
cp .env.example .env
```

Default environment variables in `server/.env`:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB_NAME=moneyup
```

### 2. Start MongoDB (Terminal 1)

```bash
~/mongodb/bin/mongod --dbpath ~/mongodb-data
```

*(Or `sudo systemctl start mongod` / `brew services start mongodb-community`, depending on your MongoDB installation.)*

### 3. Seed demo data (optional, Terminal 2)

```bash
cd server
pnpm run seed
```

### 4. Start the local Node.js server (Terminal 2)

```bash
cd server
pnpm start
```

Open `http://localhost:3000` in your browser to use the local instance.

## Project Structure

```text
main.js                     Electron desktop entry point
client/
  index.html                Single-page application layout
  css/                      Stylesheets (variables, base, authentication, layout, overview, budgets, modals)
  js/
    main.js                 Application bootstrap and rendering
    api/                    HTTP requests to the Node.js server
    core/                   In-memory state and hash routing
    modals/                 Modal dialogs and forms
    utilities/              Formatting, notifications, and financial calculations
    views/                  Authentication, header, overview, and budgets screens
server/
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

Base URL (live): `http://web-dev-grupo08.dei.uc.pt:3000`

| Method | Path | Auth | Body | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/authentication/register` | Public | `{ name, email, password }` | Create a new user account and start a session |
| `POST` | `/api/authentication/login` | Public | `{ email, password }` | Authenticate an existing user and return a bearer token |
| `POST` | `/api/authentication/logout` | Bearer | — | Invalidate the current session token |
| `GET` | `/api/dashboard` | Bearer | — | Fetch the authenticated user's profile, budgets, and transactions |
| `PATCH` | `/api/user/income` | Bearer | `{ monthlyIncome }` | Update the user's monthly income |
| `PATCH` | `/api/budgets/:categoryKey` | Bearer | `{ limit }` | Update the spending limit for a budget category |
| `PUT` | `/api/budgets/priority` | Bearer | `{ orderedKeys }` | Reorder budget category priorities |
| `POST` | `/api/budgets/auto-define` | Bearer | — | Automatically distribute budget limits based on monthly income and priorities |
| `POST` | `/api/transactions` | Bearer | `{ title, category, description, value }` | Add a new expense or income/refund transaction |
| `DELETE` | `/api/transactions/:id` | Bearer | — | Delete a transaction by ID |
| `POST` | `/api/application/reset` | Bearer | — | Reset the authenticated user's budgets and transactions |

## Student Contributions

| Student | Student Number | Contributions |
| --- | --- | --- |
| João Verde | 2022229934 | UI/UX design and client-side SPA (`client/`), Electron desktop wrapper (`main.js`), Node.js HTTP REST API and authentication/session system (`server/`), MongoDB schema and seed script (`server/scripts/seed.js`), and deployment to the DEI-UC remote VM |
