# portfolio

My personal site. Most of my work so far has been React + TypeScript on the frontend and Python (FastAPI) on the backend, so I built this one with Angular and Spring Boot to get properly hands-on with both.

The content (profile, skills, projects) lives in Postgres and comes from a small Spring Boot API. The frontend is Angular with Tailwind, in a bento-grid layout with a dark and a light theme.

![home, dark](docs/screenshots/home-dark.png)
![projects, light](docs/screenshots/projects-light.png)

## What works right now

- Home page, project list with search and a filter by tech, project detail pages with markdown and extra links
- An admin area at `/admin` (JWT login) where I add, edit and delete projects, in English and Vietnamese
- Everything runs locally with Docker

Still on my list: editing the profile and skills from the admin, the Vietnamese version of the public pages (the DB and API already handle `?lang=vi`, the UI doesn't yet), blog, contact form, CI and an actual deployment.

## API

Public, read-only:

- `GET /api/public/profile`, `/skills`
- `GET /api/public/projects?q=&tag=&kind=&featured=` (`q` searches titles and summaries in both languages)
- `GET /api/public/projects/{slug}`

Auth:

- `POST /api/auth/login` returns a 15-minute access token and sets an HttpOnly refresh cookie (7 days)
- `POST /api/auth/refresh` swaps the cookie for a new one and a new access token
- `POST /api/auth/logout`

Admin (needs `Authorization: Bearer <token>`):

- `GET /api/admin/projects`, `GET /api/admin/projects/{id}`
- `POST /api/admin/projects`, `PUT /api/admin/projects/{id}`, `DELETE /api/admin/projects/{id}`
- `GET /api/admin/projects/slug-available?slug=&excludeId=`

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
- The access token stays in memory, not in localStorage. After a reload the refresh cookie gets a new one. The refresh token is rotated on every use and only its hash is stored.
- The admin form is built from a field schema (Reactive Forms, `FormArray` for links). The slug has a format check, an async "already used" check, and the end date has to be on or after the start date. The API checks the same rules again.
- The admin code is lazy-loaded, so visitors don't download it.
- Search waits 300 ms after typing and drops an older request when a newer one starts (`switchMap`).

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

The env vars are listed in `.env.example`. The admin login comes from `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` (a BCrypt hash, never the plain password). The sample hash in `.env.example` is for local use only. To make your own:

```bash
htpasswd -bnBC 10 "" 'your-password' | tr -d ':\n' | sed 's/^\$2y/\$2a/'
```

`JWT_SECRET` needs at least 32 characters. Outside the `dev` profile the app refuses to start with the sample secret. The refresh cookie is `Secure` by default. If you run it over plain HTTP and the login doesn't survive a reload, set `AUTH_COOKIE_SECURE=false` for local use.

## Lighthouse

On the mobile preset, the home page scored 98 for performance and 100 for accessibility (LCP 2.5 s). I measured the production build served locally with gzip, so real hosting will probably be a bit slower. Without compression (plain `ng serve`) it scored 62.

## Notes

I built this with help from Claude Code, and I've gone through the code so I can explain any part of it. The original design notes are in `docs/`.
