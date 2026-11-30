# Train Booking Demo — CI/CD practice project

A tiny train ticket booking app used to learn **CI/CD with GitHub Actions**, **Cypress** and **Render**.
It has a REST API, a web page, and automated tests at several levels.

> Practice project. It holds no real data — please don't commit personal data or passwords here.
> Secrets (like the Render deploy hook) live in **GitHub → Settings → Secrets**, never in the code.

## Run it on your machine

```bash
npm ci          # install exact dependency versions from package-lock.json
npm start       # open http://localhost:3000
```

## The REST API

| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | `{ "status": "ok" }` when the app is alive |
| GET | `/api/version` | which commit is running (`local` on your laptop) |
| GET | `/api/trips?from=Amsterdam` | list trips, optional `from` / `to` filters |
| POST | `/api/bookings` | body `{ "tripId": "T100", "passengerName": "Merlin", "passengers": 2 }` |
| GET | `/api/bookings/:id` | read a booking back |

Groups of **4 or more** passengers get **10% off**. Invalid input returns **400**, unknown ids return **404**.

## Tests

| Command | Level | Needs the app running? |
|---|---|---|
| `npm run lint` | static code checks | no |
| `npm run test:unit` | unit + API (in-process) | no |
| `npm run cy:run` | Cypress UI + API tests | yes (`npm start` in another tab) |
| `npm run test:postman` | Postman collection via Newman | yes |
| `npm run smoke -- <url>` | post-deploy smoke test | checks a deployed URL |

## The pipeline (`.github/workflows/ci.yml`, finished version in `solutions/ci.yml`)

```
push / pull request
      │
      ▼
 ┌──────────┐    ┌─────────────────┐    ┌───────────────────────────┐
 │  checks  │ ─▶ │  e2e (Cypress)  │ ─▶ │ deploy → Render + smoke    │
 │ lint+unit│    │  UI + API tests │    │ (only on main, only green) │
 └──────────┘    └─────────────────┘    └───────────────────────────┘
```

Every push and pull request runs the checks and the Cypress tests. Only a green build on `main` is deployed.
