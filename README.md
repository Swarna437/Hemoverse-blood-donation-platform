# Hemoverse | Blood Donation Management Platform

A full-stack blood donation management project organized into separate frontend and backend applications.

## Project structure

```text
hemoverse-blood-donation-platform/
├── frontend/   # React, TypeScript, Vite, Tailwind CSS
├── backend/    # Node.js, Express, TypeScript, MySQL
├── .gitignore
└── README.md
```

## Current implementation notes

- The frontend README describes the UI as a mock-data-driven prototype. Some screens and services still use mock data.
- The backend is a separate Express/TypeScript API backed by MySQL.
- Frontend-to-backend integration must be verified and completed before describing the entire application as fully integrated.
- The backend includes Swagger documentation and a Postman collection.

## Prerequisites

- Node.js 18 or newer
- MySQL
- npm

## Run the backend

```bash
cd backend
npm install
```

Create a local `.env` file from `.env.example`, then set your own database credentials and a newly generated JWT secret.

```bash
npm run dev
```

The backend README documents the database setup, API routes, Swagger UI, and Postman workflow.

## Run the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` with the local API URL, for example:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Then run:

```bash
npm run dev
```

The frontend README documents the current mock-data behavior and available routes.

## Security

- Never commit `.env` files, database passwords, JWT secrets, API keys, or real user data.
- Use `.env.example` files containing placeholders only.
- Use synthetic test data only.
- Review all files before making the repository public.

## Next development priorities

1. Verify and complete frontend/backend API integration.
2. Replace remaining mock-data workflows with API calls.
3. Add automated tests for authentication, donor search, blood requests, and admin authorization.
4. Add location-aware donor discovery with clear privacy controls.
5. Add deployment configuration and screenshots after the application is tested.
