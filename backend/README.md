# LifeDrop Backend (MySQL)

Node.js + Express + TypeScript API for the LifeDrop blood donation platform, backed by **MySQL** (no ORM — raw parameterized SQL via `mysql2`, so the schema is plain, portable `.sql` you can open directly in MySQL Workbench). Built to match the frontend's service layer exactly.

## Tech Stack

- Node.js + Express, TypeScript with `@/*` path aliases
- **MySQL** via `mysql2/promise` (connection pool + parameterized queries — no ORM)
- Zod — environment validation and request validation
- JWT auth (`jsonwebtoken`) + `bcryptjs` password hashing
- `helmet`, `cors`, `compression`, `express-rate-limit`
- `winston` logging with `morgan` piped through it
- `swagger-jsdoc` + `swagger-ui-express` for live API docs
- A ready-to-import **Postman collection** as an alternative to Swagger

No Docker, no ABDM/ABHA integration — kept out per your request.

## 1. Set Up the Database (MySQL Workbench)

1. Open **MySQL Workbench**, connect to your local or remote MySQL server.
2. **File → Open SQL Script…** → select `database/schema.sql` → click the ⚡ **Execute** icon.
   This creates the `lifedrop` database and all 5 tables (`users`, `blood_requests`, `blood_request_responders`, `donations`, `notifications`) with indexes and foreign keys.
3. (Optional but recommended) **File → Open SQL Script…** → select `database/seed.sql` → **Execute**.
   This loads 12 sample users (11 donors + 1 admin), 3 blood requests, 3 donations, and 2 notifications — the same data your frontend's mock data uses. Every seeded account's password is `Password123!`.
4. To see the schema as an ER diagram: **Database → Reverse Engineer…** → pick the `lifedrop` schema.

## 2. Run the API

```bash
npm install
cp .env.example .env
```

Fill in `.env` — at minimum `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and a `JWT_SECRET` of 10+ characters. Env vars are validated with Zod on boot; the app exits with a clear message if anything's missing.

```bash
npm run dev
```

- API: `http://localhost:5000/api/v1`
- Swagger UI: `http://localhost:5000/docs`
- Health check: `http://localhost:5000/health`

Build and run compiled output:

```bash
npm run build
npm start
```

If you ran `database/seed.sql` in Workbench, you already have data — skip `npm run seed`. If you want to seed via the app's own repositories instead (functionally equivalent), run `npm run seed` on an empty schema; `npm run seed:destroy` truncates all tables.

## 3. Explore the API — Swagger or Postman

**Swagger**: open `http://localhost:5000/docs` once the server is running — every route is documented with request/response info and a "try it out" button.

**Postman**: import both files from the `postman/` folder:
- `LifeDrop.postman_collection.json` — 29 requests across Auth, Users, Donors, Blood Requests, Donations, Notifications, Admin, and a health check
- `LifeDrop.postman_environment.json` — pre-filled `baseUrl` and placeholder IDs

Workflow: select the **LifeDrop Local** environment → run **Auth → Login (Donor)** (a test script auto-saves the returned token into `{{token}}`) → every other request in the collection uses that token automatically via collection-level bearer auth. Run **Auth → Login (Admin)** separately to populate `{{adminToken}}` for the **Admin** folder, which is scoped to use that token instead.

## Project Structure

```
database/
├── schema.sql              CREATE TABLE statements — run this first in Workbench
└── seed.sql                 Sample data — run this second (optional)

postman/
├── LifeDrop.postman_collection.json
└── LifeDrop.postman_environment.json

src/
├── config/
│   ├── env.ts               Zod-validated environment config
│   ├── logger.ts             Winston logger + morganStream adapter
│   └── database.ts           mysql2 connection pool + connect/disconnect
├── repositories/             Raw SQL data access — one file per table
│   ├── types/                Row interfaces + toPublicX() reshaping helpers
│   │   ├── user.types.ts       (also nests location/donorInfo/preferences)
│   │   ├── bloodRequest.types.ts
│   │   ├── donation.types.ts
│   │   └── notification.types.ts
│   ├── user.repository.ts
│   ├── bloodRequest.repository.ts
│   ├── donation.repository.ts
│   └── notification.repository.ts
├── validators/                Zod schemas for request validation
│   ├── auth.validator.ts
│   └── bloodRequest.validator.ts
├── services/                  Business logic, independent of Express
│   ├── auth.service.ts
│   ├── donor.service.ts
│   ├── bloodRequest.service.ts
│   ├── donation.service.ts
│   ├── notification.service.ts
│   ├── user.service.ts
│   └── admin.service.ts
├── controllers/                Thin HTTP layer, delegates to services
│   ├── auth.controller.ts
│   ├── donor.controller.ts
│   ├── bloodRequest.controller.ts
│   ├── donation.controller.ts
│   ├── notification.controller.ts
│   ├── user.controller.ts
│   └── admin.controller.ts
├── routes/
│   ├── index.ts               Aggregates all resource routers
│   ├── auth.routes.ts
│   ├── user.routes.ts
│   ├── donor.routes.ts
│   ├── bloodRequest.routes.ts
│   ├── donation.routes.ts
│   ├── notification.routes.ts
│   └── admin.routes.ts
├── middleware/
│   ├── auth.middleware.ts      JWT verification + role guard
│   ├── error.middleware.ts      Centralized error handler (MySQL error codes)
│   ├── notFound.middleware.ts
│   ├── rateLimiter.ts            apiLimiter + authLimiter
│   └── validate.middleware.ts    Generic Zod body/query/params validator
├── swagger/
│   └── swagger.ts               OpenAPI spec built from route JSDoc comments
├── utils/
│   ├── ApiError.ts               Structured error class with status-code factories
│   ├── ApiResponse.ts             Consistent { success, data, pagination } envelope
│   ├── asyncHandler.ts             Wraps async route handlers
│   └── generateToken.ts
├── types/
│   ├── express/index.d.ts         Augments Express.Request with `user` (raw UserRow)
│   └── index.ts                     Shared domain types (BloodGroup, Urgency, etc.)
├── seed/
│   └── seed.ts                    TypeScript alternative to seed.sql
├── app.ts                        Express app: middleware, docs, routes, error handling
└── server.ts                      Entry point: connects DB, starts listening, graceful shutdown
```

## Why raw SQL instead of an ORM?

You asked for something you can open directly in **MySQL Workbench**. A plain `.sql` schema file is the most direct way to get that: no ORM-generated migration files to reverse-engineer, no abstraction between what's in the database and what you see in Workbench. The `repositories/` layer wraps `mysql2`'s parameterized queries (`pool.query(sql, params)`) — every query is visible, readable SQL, and the `toPublicX()` helpers in `repositories/types/` reshape flat SQL rows into the nested `{ location, donorInfo, preferences }` shape your frontend's TypeScript types expect.

## API Overview

All routes are mounted under `API_PREFIX` (`/api/v1` by default). Routes marked 🔒 require `Authorization: Bearer <token>`; 🔒👑 additionally requires `role: admin`.

| Resource | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` 🔒, `POST /auth/logout` 🔒 |
| Users | `GET /users/me` 🔒, `PUT /users/me` 🔒 |
| Donors | `GET /donors`, `GET /donors/stats/blood-groups`, `GET /donors/:id` |
| Blood Requests | `GET /blood-requests`, `GET /blood-requests/:id`, `POST /blood-requests` 🔒, `POST /blood-requests/:id/respond` 🔒 |
| Donations | `GET /donations/mine` 🔒, `POST /donations` 🔒, `PATCH /donations/:id/complete` 🔒 |
| Notifications | `GET /notifications` 🔒, `PATCH /notifications/read-all` 🔒, `PATCH /notifications/:id/read` 🔒, `DELETE /notifications/:id` 🔒 |
| Admin | `GET /admin/stats` 🔒👑, `GET /admin/stats/monthly-donations` 🔒👑, `GET /admin/users` 🔒👑, `PATCH /admin/users/:id/verify` 🔒👑, `PATCH /admin/users/:id/status` 🔒👑, `DELETE /admin/users/:id` 🔒👑, `PATCH /admin/blood-requests/:id/status` 🔒👑 |

Response envelope shape from every endpoint:

```json
{
  "success": true,
  "message": "optional human-readable message",
  "data": { "...": "the actual payload" },
  "pagination": { "page": 1, "totalPages": 4, "total": 73 }
}
```

## Connecting the Frontend

In the frontend's `.env`:

```
VITE_API_URL=http://localhost:5000/api/v1
```

Update the frontend's `src/services/*.ts` files to call this API via Axios and read `response.data.data` (and `response.data.pagination` for list endpoints) instead of returning mock data.

## Notes

- Passwords are bcrypt-hashed (cost factor 10) and never returned in API responses.
- `helmet`, `cors` (origin allow-list via `CLIENT_ORIGIN`), `compression`, and two-tier rate limiting are wired in `app.ts`.
- All request validation goes through Zod schemas — invalid input never reaches a controller.
- Errors are centralized: throw `ApiError.badRequest(...)`, `.notFound(...)`, etc. from anywhere; `error.middleware.ts` also recognizes common MySQL error codes (`ER_DUP_ENTRY`, `ER_NO_REFERENCED_ROW_2`, `ER_ROW_IS_REFERENCED_2`) and maps them to sensible HTTP statuses.
- The `blood_request_responders` table is a many-to-many join (donor ↔ request) with its own `status`/`respondedAt`, matching the frontend's `responders` count on each request.
- For production: add HTTPS termination, connection pool tuning for your load, and consider a proper migration tool (e.g. `db-migrate` or Knex migrations) instead of hand-run `.sql` files once the schema needs to evolve.
