# Portfolio

Personal portfolio of Nguyen Hong Duc. Content (profile, skills, projects) is stored in PostgreSQL and served by a Spring Boot REST API; the Angular frontend renders it as a bento-style site with dark and light themes.

![Home page, dark theme](docs/screenshots/home-dark.png)
![Projects page, light theme](docs/screenshots/projects-light.png)

## Status

Phase 1 (this repo today): home page, project list with technology filter, project detail pages, read-only public API, seed data, runs locally.

Not built yet: admin area and authentication, Vietnamese UI (the API and schema already support `lang=vi`), blog, experience timeline, contact form, prerendering, CI, deployment. The design is in [`docs/superpowers/specs`](docs/superpowers/specs/2026-12-17-portfolio-design.md).

## Performance and accessibility

Lighthouse 13.9.0, default mobile emulation, home page (`/en`), light color scheme, two runs: **Performance 98, Accessibility 100** (LCP 2.5 s, TBT 30 ms, CLS 0).
Measured against the production build served by a small local static server with gzip and the API on localhost, so it excludes real hosting, CDN and network latency. The same build served by `ng serve` (no compression) scored Performance 62, so compression matters.

## Architecture

```
Browser ──> Angular dev server (:4200) ──/api proxy──> Spring Boot (:8080) ──> PostgreSQL (:5432)
```

| Part | Stack |
|---|---|
| `frontend/` | Angular 22 (standalone components, signals, zoneless), Tailwind CSS 4, Vitest |
| `backend/` | Java 21, Spring Boot 4.0, Spring Data JPA, Flyway, Testcontainers |
| Database | PostgreSQL 17 (Docker Compose) |

Backend packages are split by feature (`profile`, `skill`, `project`, `common`). Schema changes live in `backend/src/main/resources/db/migration`; demo data lives in `db/seed` and only runs with the `dev` profile.

Public API (GET only, `?lang=en|vi`, only `PUBLISHED` content):

- `/api/public/profile`
- `/api/public/skills`
- `/api/public/projects?tag=&featured=&kind=`
- `/api/public/projects/{slug}`

Errors use RFC 9457 `ProblemDetail`.

## Run locally

Requirements: Docker, Node 24, JDK 21 (the Maven Wrapper is included).

```bash
cp .env.example .env            # then change the placeholder password
docker compose up --build -d    # PostgreSQL + backend on http://localhost:8080
cd frontend
npm install
npm start                       # http://localhost:4200 (proxies /api to :8080)
```

Tests:

```bash
cd backend && JAVA_HOME=<jdk21> ./mvnw test   # needs Docker for Testcontainers
cd frontend && npm test
```

## Environment variables

See [`.env.example`](.env.example).

| Variable | Used by | Meaning |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Compose / Postgres | Database name and credentials |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | Backend | JDBC connection (Compose sets them for the container) |
| `CORS_ALLOWED_ORIGINS` | Backend | Comma-separated frontend origins allowed to call the API |
