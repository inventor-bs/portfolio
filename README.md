# portfolio

My personal site. Most of my work so far has been React + TypeScript on the frontend and Python (FastAPI) on the backend, so I built this one with Angular and Spring Boot to get properly hands-on with both.

The content (profile, skills, projects) lives in Postgres and comes from a small Spring Boot API. The frontend is Angular with Tailwind, in a bento-grid layout with a dark and a light theme.

![home, dark](docs/screenshots/home-dark.png)
![projects, light](docs/screenshots/projects-light.png)

## What works right now

- Home page, project list (filter by tech), project detail pages with markdown
- Read-only API: `/api/public/profile`, `/skills`, `/projects`, `/projects/{slug}`
- Everything runs locally with Docker

Still on my list: an admin page to edit content, the Vietnamese version (the DB and API already handle `?lang=vi`, the UI doesn't yet), blog, contact form, CI and an actual deployment.

## Stack

- **frontend/**: Angular 22 (standalone components, signals, no zone.js), Tailwind 4, Vitest
- **backend/**: Java 21, Spring Boot 4.0, Spring Data JPA, Flyway, Testcontainers
- **db**: PostgreSQL 17

In dev, the Angular server proxies `/api` to Spring Boot on :8080, so the browser only ever talks to one origin.

A few choices I made:

- Backend code is grouped by feature (`profile`, `skill`, `project`) rather than by layer.
- Flyway owns the schema, and Hibernate only validates it. Demo data sits in `db/seed` and only loads with the `dev` profile.
- Draft projects never leave the API, not even by slug.
- Errors come back as `ProblemDetail` (RFC 9457).
- Project content is markdown from the DB, so it goes through DOMPurify before it's rendered.

## Running it

You need Docker, Node 24 and JDK 21 (Maven comes with the wrapper).

```bash
cp .env.example .env          # change the password
docker compose up --build -d  # postgres + api on :8080
cd frontend && npm install && npm start   # http://localhost:4200
```

Tests:

```bash
cd backend && ./mvnw test   # uses Testcontainers, so Docker has to be running
cd frontend && npm test
```

The env vars are listed in `.env.example`. `CORS_ALLOWED_ORIGINS` is the only one that isn't about the database.

## Lighthouse

On the mobile preset, the home page scored 98 for performance and 100 for accessibility (LCP 2.5 s). I measured the production build served locally with gzip, so real hosting will probably be a bit slower. Without compression (plain `ng serve`) it scored 62.

## Notes

I built this with help from Claude Code, and I've gone through the code so I can explain any part of it. The original design notes are in `docs/`.
