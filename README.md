# Spendly

**A full-stack personal finance tracker for transactions, budgets and monthly targets.**

![Spendly sign-in](docs/login.png)

## Features

- Sign up, sign in, edit your profile and change your password
- Record, edit and delete transactions
- Organise spending with categories and icons
- Set budgets and monthly targets
- Dashboard and analytics charts
- Theme switching

## Built with

| Layer | Technology |
|---|---|
| Frontend | React, React Router, Recharts, Vite |
| Backend | Node.js, Express, JWT authentication, bcrypt |
| Database | MySQL 8 |
| Tooling | Docker Compose, phpMyAdmin |

## Run with Docker

```bash
docker compose up --build
```

| Service | Address |
|---|---|
| App | http://localhost:5173 |
| API health check | http://localhost:5000/api/health |
| phpMyAdmin | http://localhost:8080 |

## API

| Route | Purpose |
|---|---|
| `/api/auth` | Register, sign in, profile and password |
| `/api/transactions` | Transactions (sign-in required) |
| `/api/budgets` | Budgets (sign-in required) |
| `/api/targets` | Monthly targets (sign-in required) |
| `/api/categories` | Shared categories |

## Before deploying

The included settings are for local development only. Before putting Spendly online:

- Set your own `JWT_SECRET`. Without it, the API uses a default that is visible in this repository.
- Replace the database passwords in `docker-compose.yml`.
- Protect the category create, update and delete routes, which don't currently require sign-in.
- Remove phpMyAdmin and serve a production build of the frontend.
