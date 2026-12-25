# MarketPulse

MarketPulse is a full-stack CRM and sales workspace for managing customer relationships, leads, sales, products, tasks, and reports. It uses React and Vite for the frontend, Express and Mongoose for the API, and MongoDB for persistent records.

## Features

- Responsive public landing page and account registration/login.
- JWT protected API and workspace routes; bcrypt password hashing and role checks.
- Customer, lead, product, sales, and task CRUD backed by MongoDB.
- Lead conversion into a customer; sale totals calculated from line items.
- Dashboard analytics and recent activity derived from saved records.
- Reports with downloadable CSV export.
- Account profile and password updates.
- Express validation, centralized errors, Helmet, CORS allowlist, and rate limiting.

## Stack

React 18, Vite, React Router, Axios, Tailwind CSS, Recharts, Lucide React, Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcryptjs.

## Requirements

- macOS with Node.js 20 or newer and npm.
- A MongoDB Atlas database (or a local MongoDB instance).

Check Node and npm in Terminal:

```bash
node --version
npm --version
```

## Install

From the project root (`MarketPulse`):

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env` and set the Atlas URI and a private random JWT secret. The `.env` files are ignored by Git. Do not put credentials in frontend variables.

Example for a local MongoDB instance:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/marketpulse
JWT_SECRET=replace-this-with-a-long-random-private-string
CLIENT_URL=http://localhost:5173
PORT=5000
```

### MongoDB Atlas

1. Create a cluster and a database user in MongoDB Atlas.
2. In **Network Access**, allow your development IP address.
3. Choose **Connect → Drivers**, copy the Node.js connection string, and replace its username, password, and database name.
4. Put the resulting URI in `backend/.env` as `MONGODB_URI`.
5. Keep `JWT_SECRET` private. A random string of at least 32 characters is suitable for local development.

The application creates collections and indexes from Mongoose models after the first successful connection. Registration creates the first user with the Sales Representative role. For an admin account, change that user's role directly in your database or implement an invitation flow before deployment; public registration deliberately cannot self-assign privileged roles.

## Run locally

Start API and frontend together:

```bash
npm run dev
```

Or use two Terminal tabs:

```bash
npm run dev --prefix backend
```

```bash
npm run dev --prefix frontend
```

Open <http://localhost:5173>. The API health endpoint is <http://localhost:5000/api/health>; it reports the MongoDB connection state. The frontend uses `VITE_API_URL` from `frontend/.env`, defaulting to `http://localhost:5000/api`.

Production frontend build and API start:

```bash
npm run build
npm start
```

## Environment variables

### `backend/.env`

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `MONGODB_URI` | MongoDB Atlas or local MongoDB connection string |
| `JWT_SECRET` | Private signing key; never commit or expose it |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated if needed |
| `NODE_ENV` | Set to `production` for deployment |

### `frontend/.env`

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Public API base URL, such as `http://localhost:5000/api` |

Only public settings belong in variables prefixed with `VITE_`.

## API overview

All routes return JSON. Protected routes require `Authorization: Bearer <token>`. Resource lists accept `q`, `status`, `sort`, and `limit` query parameters. Create/update responses use `{ "data": ... }`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | API and database status |
| POST | `/api/auth/register` | Public | Create account; returns token and user |
| POST | `/api/auth/login` | Public | Sign in; returns token and user |
| GET | `/api/auth/me` | Signed in | Current account |
| PATCH | `/api/auth/me` | Signed in | Update name/email |
| PATCH | `/api/auth/password` | Signed in | Change password |
| POST | `/api/auth/forgot-password` | Public | Reset is not configured; returns 501 |
| GET | `/api/dashboard` | Signed in | MongoDB-backed dashboard metrics |
| GET/POST | `/api/customers` | Signed in | List/create customers |
| GET/PATCH/DELETE | `/api/customers/:id` | Signed in / manager or admin for delete | Read/update/delete customer |
| GET/POST | `/api/leads` | Signed in | List/create leads |
| PATCH/DELETE | `/api/leads/:id` | Signed in / manager or admin for delete | Update/delete lead |
| POST | `/api/leads/:id/convert` | Signed in | Convert lead into a customer |
| GET/POST/PATCH/DELETE | `/api/products` and `/api/products/:id` | Signed in / manager or admin for delete | Product CRUD |
| GET/POST/PATCH/DELETE | `/api/sales` and `/api/sales/:id` | Signed in / manager or admin for delete | Sale CRUD |
| GET/POST/PATCH/DELETE | `/api/tasks` and `/api/tasks/:id` | Signed in / manager or admin for delete | Task CRUD |
| GET | `/api/activities` | Signed in | Latest workspace activity |
| GET | `/api/users` | Admin or Sales Manager | Team members for assignment workflows |

Sales creation currently accepts `customer` and `total`; the schema also supports itemized lines. When `items` are supplied the API calculates total from quantity × unit price. Deleting records is restricted to Admin and Sales Manager.

## Test and verify

After setting `backend/.env` and starting both services:

1. Open `/api/health` and confirm `database` is `connected`.
2. Register a user, then sign out and sign in with an incorrect password to confirm rejection.
3. Create a customer, lead, product, sale, and task in the workspace. Refresh each page and confirm the records remain.
4. Convert a lead and confirm its customer appears in Customers.
5. Mark a sale Paid, then verify dashboard revenue and reports reflect it.
6. Export CSV from Reports.
7. Try deletion as a Sales Representative (should be rejected); Admin or Sales Manager can delete.
8. Change the profile/password in Settings and sign in again with the new password.

No Atlas credentials are included in this repository. Live database verification requires your configured connection string and network access.

## Current scope and next steps

- Password reset email delivery needs an email service and token flow; the endpoint reports that it is not configured instead of pretending to send mail.
- User assignment routes are available to managers, but the current task and lead forms do not yet expose a teammate selector.
- Production deployment should add HTTPS, a managed secrets store, refresh-token/session revocation strategy, and integration tests against a dedicated test database.
- Set a real production `CLIENT_URL` and MongoDB IP/network restrictions before deployment.
