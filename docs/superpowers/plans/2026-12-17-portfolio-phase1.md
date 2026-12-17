# Portfolio Giai đoạn 1 (bản cho CV) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Repo monorepo chạy được ở máy: trang chủ bento + danh sách/chi tiết dự án, đọc dữ liệu từ Spring Boot + PostgreSQL, có README, sẵn sàng đưa lên GitHub công khai.

**Architecture:** `backend/` (Spring Boot 4, package theo tính năng, Flyway, API công khai chỉ GET) và `frontend/` (Angular mới nhất, standalone + signals, Tailwind) trong một repo. Frontend gọi `/api/**` cùng origin (proxy ở dev). Schema đã có cột `_en`/`_vi` nhưng UI giai đoạn 1 chỉ dùng `en`.

**Tech Stack:** Java 21, Spring Boot 4.0.x (Web, Data JPA, Validation, Actuator, Flyway, PostgreSQL, Testcontainers), Maven Wrapper, Angular (`@angular/cli@latest`), Tailwind CSS, Docker Compose.

**Spec:** `docs/superpowers/specs/2026-12-17-portfolio-design.md` (đọc cả mục 9b, 9c). Phạm vi chỉ là mục 9c "Phạm vi giai đoạn 1". Không làm: admin/auth, JWT, song ngữ UI, blog, experience, contact, prerender, CI, deploy, PrimeNG.

## Global Constraints

- Angular bản mới nhất, standalone components, signals, control flow `@if/@for`. Node 24.19 dùng được.
- Spring Boot 4.0.x (chủ dự án chọn 17/12; thay cho 3.x trong spec cũ), Java 21, Maven Wrapper (`mvnw`, chưa có Maven trên máy).
- Schema do Flyway quản lý; JPA `ddl-auto=validate`. Lỗi trả `ProblemDetail` (RFC 9457) qua một `@RestControllerAdvice`. DTO là Java record. Package theo tính năng (`profile`, `skill`, `project`, `common`).
- API công khai ở `/api/public/**`, chỉ GET, nhận `?lang=en|vi`, chỉ trả `PUBLISHED`. Văn bản song ngữ lưu `_en`/`_vi`; bản trống thì trả bản kia.
- Không lộ thông tin nội bộ công ty: dự án công ty chỉ mô tả ở mức như CV; không ảnh chụp, mã nguồn, tên khách hàng.
- Nguồn nội dung seed: `~/Documents/Personal Paper/CV/Nguyen_Hong_Duc_Fullstack_CV_EGP.pdf` (chỉ được mở thư mục `CV/`).
- Giao diện: nền tối mặc định, có chế độ sáng (nút ◐, lưu lựa chọn, lần đầu theo hệ điều hành); gradient tím → xanh ngọc; tiêu đề Plus Jakarta Sans, số liệu/nhãn monospace; tắt hiệu ứng khi `prefers-reduced-motion`. Lighthouse mobile ≥ 90 Performance và Accessibility ở trang chủ.
- Code chia theo tính năng, chỉ comment khi giải thích "vì sao", không file `utils` đa năng. Commit theo Conventional Commits.
- Không commit secret; mọi biến môi trường ghi trong `.env.example`.
- **Cổng xin phép (hỏi chủ dự án trước):** cài gói mới (nêu tên + nguồn), tạo repo GitHub công khai, push, deploy, tạo tài khoản. Bật Docker Desktop là việc của chủ dự án.
- Trả lời tiếng Việt, ngắn gọn. Sau mỗi tính năng xong, giải thích phần đó cho chủ dự án (để trả lời phỏng vấn).
- Tên thư viện, tên package Java gốc (đề xuất `dev.hongduc.portfolio`), thư viện markdown/sanitize, icon: người dựng tự chọn; tra tài liệu chính thức (Context7, angular.dev, docs.spring.io) trước khi viết code dùng thư viện. Mọi lệnh CLI trong plan là [Unverified] đến khi tra docs.

## Review Focus

Các điều spec ngụ ý nhưng dễ vỡ nhất; mỗi dòng có test ở task chủ:

1. Dự án `DRAFT` truy cập bằng slug trực tiếp → phải 404, không lộ (Task 5).
2. `lang` thiếu → mặc định `en`; `lang=fr` → 400 `ProblemDetail`; bản `vi` trống → trả bản `en` (Task 4).
3. Slug không tồn tại → 404 `ProblemDetail` ở API và trang not-found có phong cách ở UI (Task 5, 9).
4. Markdown của dự án chứa `<script>` / `onerror=` → bị làm sạch khi hiển thị (Task 9).
5. Backend tắt/chậm → UI hiện trạng thái lỗi/đang tải, không trang trắng; dự án không có skill hoặc ảnh bìa vẫn hiển thị thẻ bình thường (Task 8, 9).

---

### Task 1: Khung repo và Postgres ở máy

**Files:**
- Create: `.gitignore`, `.env.example`, `docker-compose.yml`, `README.md` (khung), `backend/`, `frontend/` (thư mục rỗng có `.gitkeep`)

**Interfaces:**
- Produces: service Postgres `db` ở `localhost:5432`, biến `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` đọc từ `.env`; backend dùng `DB_URL`, `DB_USER`, `DB_PASSWORD`.

- [ ] **Step 1:** `git init` (local), `.gitignore` bỏ `.env`, `node_modules`, `target`, `dist`, `.angular`, `.idea`, `.DS_Store`.
- [ ] **Step 2:** `docker-compose.yml` với service `db` (image `postgres` bản ổn định hiện hành, volume đặt tên, healthcheck `pg_isready`). `.env.example` liệt kê biến, giá trị mẫu rõ là giả.
- [ ] **Step 3:** Copy `.env.example` → `.env`, chạy `docker compose up -d db`. Expected: `docker compose ps` hiện `db` trạng thái `healthy`.
- [ ] **Step 4:** Commit `chore: init repo with postgres compose`.

### Task 2: Backend scaffold

**Files:**
- Create: `backend/` từ Spring Initializr (Maven, Java 21, Boot 4.0.x, deps: Web, Data JPA, Validation, Actuator, Flyway, PostgreSQL Driver, Testcontainers); `backend/src/main/resources/application.yml`, `application-dev.yml`
- Test: `backend/src/test/java/.../PortfolioApplicationTests.java`

**Interfaces:**
- Produces: ứng dụng chạy cổng 8080, `GET /actuator/health` → `{"status":"UP"}`; `application.yml` đọc `DB_URL/DB_USER/DB_PASSWORD`, `spring.jpa.hibernate.ddl-auto=validate`; profile `dev` thêm `classpath:db/seed` vào `spring.flyway.locations`.

- [ ] **Step 1:** Xin chủ dự án duyệt danh sách dependency (tên + nguồn start.spring.io), rồi tạo project.
- [ ] **Step 2:** Viết test `contextLoads` dùng Testcontainers Postgres (service connection); chạy `./mvnw test`. Expected: PASS.
- [ ] **Step 3:** Cấu hình `application.yml` / `application-dev.yml` như Interfaces. Chạy `./mvnw spring-boot:run -Dspring-boot.run.profiles=dev` với Postgres của Task 1; `curl localhost:8080/actuator/health`. Expected: `UP`.
- [ ] **Step 4:** Commit `feat(backend): scaffold spring boot app`.

### Task 3: Schema và dữ liệu seed

**Files:**
- Create: `backend/src/main/resources/db/migration/V1__init.sql`, `backend/src/main/resources/db/seed/V1_1__seed_dev.sql`
- Test: `backend/src/test/java/.../common/MigrationTest.java`

**Interfaces:**
- Produces bảng (mọi bảng có `id`, `created_at`, `updated_at`):
  - `profile` (1 dòng): `full_name`, `headline_en/vi`, `bio_en/vi`, `location`, `open_to_work`, `now_learning_en/vi`, `email`, `github_url`, `linkedin_url`, `avatar_url`, `cv_url`, `years_of_experience`
  - `skill`: `name`, `category` (FRONTEND/BACKEND/DATABASE/TOOLS), `icon_key`, `display_order`
  - `project`: `slug` unique, `title_*`, `summary_*`, `content_*`, `cover_image_url`, `repo_url`, `live_url`, `kind` (WORK/PERSONAL), `featured`, `status` (DRAFT/PUBLISHED), `started_on`, `ended_on`, `display_order`
  - `project_skill(project_id, skill_id)`

- [ ] **Step 1:** Test: sau migrate (profile `dev` gồm seed) có đúng 1 dòng `profile`, ≥ 1 skill, ≥ 1 project `PERSONAL` có slug `portfolio`, ít nhất 1 project `DRAFT`. Test thứ hai: chỉ migration chính (không seed) → bảng tồn tại, `profile` rỗng. Chạy → FAIL.
- [ ] **Step 2:** Viết `V1__init.sql` theo Interfaces (ràng buộc CHECK cho enum, FK cascade ở `project_skill`).
- [ ] **Step 3:** Đọc CV (chỉ thư mục `CV/`), viết seed: profile, skills, dự án ở mức như CV (không tên khách hàng/ảnh/mã nguồn), dự án `portfolio` (PERSONAL, featured, `repo_url` để trống đến khi có repo), 1 dự án DRAFT để test. Bản `vi` do người dựng dịch, ghi chú trong PR/README là cần chủ dự án duyệt. Chủ dự án duyệt nội dung seed trước khi commit.
- [ ] **Step 4:** Chạy test → PASS. Commit `feat(backend): schema and dev seed`.

### Task 4: Profile và Skills API (cùng hạ tầng chung)

**Files:**
- Create: `common/LocalizedText.java`, `common/Lang.java`, `common/GlobalExceptionHandler.java`, `common/CorsConfig.java`; `profile/{Profile,ProfileRepository,ProfileService,PublicProfileController,ProfileDto}.java`; `skill/{Skill,SkillRepository,SkillService,PublicSkillController,SkillDto}.java`
- Test: `profile/PublicProfileControllerTest.java`, `skill/PublicSkillControllerTest.java`, `common/LangTest.java`

**Interfaces:**
- Produces: `enum Lang { EN, VI; static Lang parse(String raw) }` (null → EN; giá trị khác → ném `InvalidLangException` → 400 `ProblemDetail`); `record LocalizedText(String en, String vi) { String in(Lang l) }` trả bản kia khi bản yêu cầu rỗng/null; `GET /api/public/profile?lang=` → `ProfileDto`; `GET /api/public/skills` → `List<SkillDto>` sắp theo `display_order`; CORS cho origin trong biến `CORS_ALLOWED_ORIGINS` (mặc định `http://localhost:4200`).

- [ ] **Step 1:** Test `LangTest`: `parse(null)==EN`, `parse("vi")==VI`, `parse("fr")` ném `InvalidLangException`. Test `LocalizedText.in(VI)` với `vi` rỗng trả `en`. Controller test (MockMvc + Testcontainers): `/profile` mặc định trả `headline` tiếng Anh; `?lang=vi` mà `vi` rỗng vẫn trả tiếng Anh; `?lang=fr` → 400 với `Content-Type: application/problem+json`; `/skills` trả đúng thứ tự. Chạy → FAIL.
- [ ] **Step 2:** Triển khai theo Interfaces; entity ánh xạ cột `_en/_vi` thành `LocalizedText` (embeddable hoặc converter, người dựng chọn).
- [ ] **Step 3:** Chạy `./mvnw test`. Expected: PASS. Chạy thật + `curl localhost:8080/api/public/profile` có dữ liệu seed.
- [ ] **Step 4:** Commit `feat(backend): public profile and skills api`.

### Task 5: Projects API

**Files:**
- Create: `project/{Project,ProjectKind,ProjectStatus,ProjectRepository,ProjectService,PublicProjectController,ProjectSummaryDto,ProjectDetailDto}.java`, `common/NotFoundException.java`
- Test: `project/PublicProjectControllerTest.java`

**Interfaces:**
- Consumes: `Lang`, `LocalizedText`, `GlobalExceptionHandler` (Task 4).
- Produces: `GET /api/public/projects?tag=&featured=&kind=&lang=` → `List<ProjectSummaryDto>` (slug, title, summary, coverImageUrl, kind, featured, `skills: List<SkillDto>`); `GET /api/public/projects/{slug}?lang=` → `ProjectDetailDto` (+ content markdown, repoUrl, liveUrl, startedOn, endedOn). `tag` lọc theo `skill.name` không phân biệt hoa thường. Slug lạ hoặc `DRAFT` → `NotFoundException` → 404 `ProblemDetail`.

- [ ] **Step 1:** Test: danh sách không chứa dự án `DRAFT`; `?featured=true` chỉ trả featured; `?kind=PERSONAL`; `?tag=angular` lọc đúng; dự án không có skill trả `skills: []`; `/projects/portfolio` trả content; `/projects/<slug-DRAFT>` → 404; `/projects/khong-co` → 404 `application/problem+json`; `?kind=XYZ` → 400. Chạy → FAIL.
- [ ] **Step 2:** Triển khai theo Interfaces, tránh N+1 khi nạp skills (fetch join hoặc entity graph).
- [ ] **Step 3:** `./mvnw test` → PASS. Commit `feat(backend): public projects api`. Giải thích cho chủ dự án: luồng controller → service → repository → DTO, vì sao DTO là record, vì sao `ddl-auto=validate`.

### Task 6: Dockerfile backend và chạy cả hệ thống

**Files:**
- Create: `backend/Dockerfile`, `backend/.dockerignore`; Modify: `docker-compose.yml` (thêm service `backend`), `.env.example`

**Interfaces:**
- Produces: `docker compose up --build` khởi động `db` + `backend` (profile `dev`, có seed) ở `localhost:8080`.

- [ ] **Step 1:** Dockerfile nhiều tầng: tầng build dùng `./mvnw -DskipTests package`, tầng chạy JRE 21; backend `depends_on` db healthy; biến lấy từ `.env`.
- [ ] **Step 2:** Chạy `docker compose up --build -d`; `curl localhost:8080/api/public/projects`. Expected: JSON danh sách dự án đã seed.
- [ ] **Step 3:** Commit `build: dockerize backend and compose it with postgres`.

### Task 7: Frontend scaffold, theme, lớp gọi API

**Files:**
- Create: `frontend/` từ `ng new` (bản mới nhất, standalone, routing, SCSS/CSS, không SSR); Tailwind; `frontend/proxy.conf.json` (`/api` → `http://localhost:8080`); `src/app/core/theme/theme.service.ts`; `src/app/core/api/{profile,skill,project}.service.ts`, `src/app/core/api/api.models.ts`; `src/app/shared/ui/{bento-card,chip}/`
- Test: `theme.service.spec.ts`, `project.service.spec.ts` (+ profile/skill)

**Interfaces:**
- Produces: `ThemeService { theme: Signal<'dark'|'light'>; toggle(): void }` (đọc `localStorage` khoá `theme`, không có thì theo `prefers-color-scheme`, mặc định dark, đặt class lên `<html>`); `ProfileService.get(): Observable<Profile>`, `SkillService.list(): Observable<Skill[]>`, `ProjectService.list(filter?: {tag?: string; featured?: boolean; kind?: 'WORK'|'PERSONAL'}): Observable<ProjectSummary[]>`, `ProjectService.get(slug: string): Observable<ProjectDetail>`; mọi service gọi `/api/public/...?lang=en`; model khớp DTO Task 4–5.

- [ ] **Step 1:** Xin duyệt gói (`@angular/cli@latest`, Tailwind, thư viện font/markdown nếu có), tạo project, thêm Tailwind, font Plus Jakarta Sans (self-host hoặc gói chính thức), token màu gradient tím → xanh ngọc.
- [ ] **Step 2:** Test `ThemeService`: mặc định dark khi hệ thống không nêu; đọc `localStorage` ưu tiên; `toggle()` đổi class `<html>` và ghi `localStorage`. Test service HTTP bằng `HttpTestingController`: đúng URL, đúng query (`tag`, `featured`, `kind`, `lang=en`). Chạy `ng test` → FAIL rồi PASS sau khi triển khai.
- [ ] **Step 3:** `BentoCard` (ô có bo góc, viền gradient + nghiêng nhẹ khi rê chuột, tắt khi `prefers-reduced-motion`) và `Chip`.
- [ ] **Step 4:** `ng serve` dùng proxy, gọi thử một service trên trang tạm → thấy dữ liệu thật. Commit `feat(frontend): scaffold, theme, api services`.

### Task 8: Trang chủ bento

**Files:**
- Create: `src/app/features/public/home/home.component.{ts,html}`, `src/app/features/public/shell/shell.component.ts` (header, nút ◐, router outlet); Modify: `app.routes.ts`
- Test: `home.component.spec.ts`

**Interfaces:**
- Consumes: Task 7 services, `BentoCard`, `Chip`.
- Produces: route `/` → redirect `/en`; `/en` → `HomeComponent`. Lưới bento theo mục 7 của spec: hero (tên, headline, nút Projects/Say hi), số năm kinh nghiệm, vị trí + open to work, stack (từ skills), featured project, now learning, liên hệ nhanh (email/GitHub/LinkedIn). Không có ô "Latest post" ở giai đoạn 1. Mobile 1–2 cột: hero → featured → stack → now learning → contact.

- [ ] **Step 1:** Test với service giả: hiện tên và headline từ profile; hiện featured project đầu tiên; featured không có ảnh bìa vẫn hiện thẻ; khi service lỗi hiện trạng thái lỗi có nút thử lại; khi đang tải hiện skeleton.
- [ ] **Step 2:** Triển khai bằng signals + `@if/@for`; dùng `toSignal`/`resource` hoặc tương đương theo docs hiện hành.
- [ ] **Step 3:** `ng test` → PASS. Mở bằng `ng serve`, kiểm 360px và 1280px, kiểm với backend tắt. Commit `feat(frontend): bento home page`.

### Task 9: Dự án — danh sách, chi tiết, not-found

**Files:**
- Create: `features/public/projects/{projects-page,project-detail,project-card}/`, `shared/ui/markdown-viewer/`, `features/public/not-found/`; Modify: `app.routes.ts`
- Test: `projects-page.spec.ts`, `project-detail.spec.ts`, `markdown-viewer.spec.ts`

**Interfaces:**
- Consumes: `ProjectService` (Task 7).
- Produces: `/en/projects` (lưới thẻ, lọc chip theo skill, tách nhãn WORK/PERSONAL), `/en/projects/:slug` (markdown, link repo/live nếu có), `**` → not-found cùng phong cách; `MarkdownViewer` input `source: string`, xuất HTML đã làm sạch.

- [ ] **Step 1:** Test `MarkdownViewer`: `"# Tiêu đề"` ra `<h1>`; `"<script>alert(1)</script>"` và `"<img src=x onerror=alert(1)>"` không còn script/handler trong DOM; code block được highlight (hoặc chí ít giữ `<pre><code>`). Test trang danh sách: bấm chip gọi `list({tag})`; thẻ thiếu ảnh/skill vẫn hiển thị. Test chi tiết: API trả 404 → hiện not-found; không có `repo_url` thì không hiện nút repo.
- [ ] **Step 2:** Triển khai; chọn thư viện markdown + sanitize theo docs (xin duyệt gói).
- [ ] **Step 3:** `ng test` → PASS. Duyệt bằng mắt trên `ng serve`. Commit `feat(frontend): projects list and detail`. Giải thích cho chủ dự án: signals, vì sao proxy `/api`, vì sao sanitize.

### Task 10: Chất lượng, README, cổng GitHub

**Files:**
- Create/Modify: `README.md`, `docs/screenshots/*.png`, `frontend/.prettierrc`, cấu hình ESLint/Spotless nếu chưa có (chưa làm CI)

- [ ] **Step 1:** Chạy Lighthouse mobile trên trang chủ (`ng build` rồi phục vụ bản build; công cụ Lighthouse cần xin duyệt gói). Expected: Performance ≥ 90 và Accessibility ≥ 90; nếu thấp, sửa rồi chạy lại, ghi số thật vào README.
- [ ] **Step 2:** README: giới thiệu, ảnh chụp, sơ đồ kiến trúc (monorepo, luồng frontend → proxy → backend → Postgres), lệnh chạy ở máy (compose + `ng serve`), bảng biến môi trường, danh sách "chưa làm" ở giai đoạn sau. Không nói gì sai sự thật về tính năng chưa có.
- [ ] **Step 3:** Quét rò rỉ: `grep -ri` toàn repo với tên dự án/khách hàng nội bộ (Procuva, VertZero, Energy OPS và tên khách trong CV) để chắc chỉ xuất hiện ở mức CV; không có `.env`, không có secret.
- [ ] **Step 4:** Chạy lại `./mvnw test` và `ng test` đều PASS; `docker compose up --build` chạy từ trạng thái sạch.
- [ ] **Step 5:** **Dừng, hỏi chủ dự án:** có tạo repo GitHub công khai và push không (tên repo, tài khoản). Chỉ làm sau khi đồng ý; điền `repo_url` của dự án `portfolio` trong seed rồi commit.
- [ ] **Step 6:** Buổi giải thích tổng thể cho chủ dự án (kiến trúc, luồng một request, quyết định đáng nói khi phỏng vấn).
