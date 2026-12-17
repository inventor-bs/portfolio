# Portfolio Giai đoạn 2 (admin khớp CV) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm khu admin đăng nhập JWT, CRUD project bằng form Reactive dựng từ schema (song ngữ, FormArray, validator tự viết, validator chéo, validator bất đồng bộ), ô tìm kiếm dự án dùng RxJS, route admin lazy-load; rồi profile và skills nếu còn giờ.

**Architecture:** Backend thêm package `auth` (Spring Security OAuth2 Resource Server, token HS256 do app tự ký, refresh token dạng cookie HttpOnly có rotation) và các controller `/api/admin/**` theo từng tính năng. Frontend thêm `core/auth` (service, interceptor, guard) và `features/admin` (lazy `loadChildren`), cùng một `DynamicForm` dùng chung dựng `FormGroup` từ mảng cấu hình field.

**Tech Stack:** Spring Boot 4.0.10, Spring Security 7 (`spring-boot-starter-security`, `spring-boot-starter-oauth2-resource-server`), Flyway, Testcontainers; Angular 22 Reactive Forms (`@angular/forms`, đã có), RxJS 7, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-17-portfolio-design.md`, mục 9d (đọc cả 8, 9b). Thứ tự và điểm cắt theo 9d: Task 1–9 không cắt; Task 10 (profile/skills) cắt được.

## Global Constraints

- Chỉ làm những gì CV ghi (9d). Không dashboard, hộp thư, experience, posts, xem trước markdown, UI tiếng Việt công khai, prerender, CI, deploy. Không PrimeNG; UI admin bằng Tailwind.
- Java 21 qua `JAVA_HOME=/Users/nguyenduc/Library/Java/JavaVirtualMachines/ms-21.0.8/Contents/Home`; Spring Boot 4.0.10; package theo tính năng; DTO là record; lỗi là `ProblemDetail`; schema chỉ đổi qua Flyway, `ddl-auto=validate`.
- Gói mới đã duyệt: `spring-boot-starter-security`, `spring-boot-starter-oauth2-resource-server`, `spring-security-test`. Gói khác phải hỏi chủ dự án (tên + nguồn).
- Access token: HS256, sống 15 phút, chỉ trong bộ nhớ frontend. Refresh token: chuỗi ngẫu nhiên, DB lưu hash SHA-256, sống 7 ngày, đổi mới mỗi lần refresh. Cookie `refresh_token`: `HttpOnly; SameSite=Strict; Path=/api/auth`, `Secure` theo `AUTH_COOKIE_SECURE` (mặc định `true`).
- Biến môi trường mới: `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (BCrypt), `JWT_SECRET` (≥ 32 byte), `AUTH_COOKIE_SECURE`. Giá trị thật chỉ trong `.env`. `.env.example` có giá trị mẫu ghi "dev only". Backend từ chối khởi động với `JWT_SECRET` mẫu khi profile không phải `dev`.
- Văn bản song ngữ trong API admin có dạng `{ "en": string, "vi": string | null }`; `en` bắt buộc.
- Slug: `^[a-z0-9]+(?:-[a-z0-9]+)*$`, tối đa 80 ký tự.
- Code sạch, chỉ comment "vì sao". Commit theo Conventional Commits, mỗi commit kết thúc bằng `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Không làm gì nhằm che việc có AI hỗ trợ.
- Tra tài liệu chính thức (Context7, angular.dev, docs.spring.io) trước khi dùng API thư viện chưa dùng trong repo. Đã tra: `NimbusJwtDecoder.withSecretKey(key).macAlgorithm(HS256)`, `NimbusJwtEncoder` có builder cho secret key (Spring Security 7).
- Hỏi chủ dự án trước mỗi lần push (repo public). Xong mỗi task có tính năng: giải thích bằng tiếng Việt theo dạng câu hỏi phỏng vấn → ý trả lời.

## Review Focus

1. Refresh token cũ dùng lại sau khi đã đổi mới → phải 401 (và không cấp token mới) (Task 2).
2. Token ký bằng khoá khác, hết hạn, hoặc thiếu → `/api/admin/**` trả 401 `ProblemDetail`, không lộ dữ liệu DRAFT (Task 1, 2).
3. Nhiều request admin cùng gặp 401 → chỉ một lần gọi `/api/auth/refresh`, rồi mọi request được gửi lại; refresh hỏng → về `/admin/login` (Task 5).
4. Sửa project giữ nguyên slug của chính nó → validator bất đồng bộ không báo trùng (`excludeId`); đổi sang slug của project khác → báo trùng ở form và 409 ở server (Task 3, 6, 7).
5. Gõ tìm kiếm nhanh hoặc API lỗi giữa chừng → chỉ kết quả của chuỗi gõ cuối cùng hiển thị, luồng không chết sau lỗi, lần gõ sau vẫn tìm được (Task 8).

---

### Task 1: Nền bảo mật backend

**Files:**
- Modify: `backend/pom.xml` (3 dependency đã duyệt), `backend/src/main/resources/application.yml`, `application-dev.yml`, `.env.example`, `docker-compose.yml` (truyền biến mới cho service `backend`)
- Create: `backend/src/main/resources/db/migration/V2__auth_and_links.sql`; `auth/AuthProperties.java`, `auth/JwtConfig.java`, `auth/DevSecretGuard.java`, `common/SecurityConfig.java`
- Test: `auth/SecurityRulesTest.java`, `auth/DevSecretGuardTest.java`; Modify: `TestcontainersConfiguration` hoặc `src/test/resources/application.yml` (giá trị auth riêng cho test)

**Interfaces:**
- Produces: `@ConfigurationProperties("app.auth") record AuthProperties(String adminEmail, String adminPasswordHash, String jwtSecret, Duration accessTtl /*15m*/, Duration refreshTtl /*7d*/, boolean cookieSecure)` ánh xạ từ các biến môi trường; bean `JwtEncoder`, `JwtDecoder` (HS256, khoá = byte UTF-8 của `jwtSecret`); bean `PasswordEncoder` = `BCryptPasswordEncoder`; `SecurityFilterChain`: stateless, CSRF tắt, `/api/public/**`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`, `/actuator/health` mở, `/api/admin/**` cần xác thực, còn lại từ chối; 401/403 trả `ProblemDetail`.
- Produces (V2): bảng `refresh_token(id, token_hash text unique not null, expires_at timestamptz not null, revoked_at timestamptz, created_at, updated_at)`; bảng `project_link(id, project_id fk cascade, label text not null, url text not null, display_order int not null default 0, created_at, updated_at)`.

- [ ] **Step 1:** Thêm dependency, chạy `./mvnw -q -DskipTests package`. Expected: build thành công.
- [ ] **Step 2: Test** `SecurityRulesTest` (Testcontainers, profile `dev`): `GET /api/public/projects` → 200; `GET /api/admin/projects` không token → 401 và `Content-Type` `application/problem+json`; token ký bằng khoá khác → 401; token hết hạn (ký bằng `JwtEncoder` với `exp` trong quá khứ) → 401; token hợp lệ → khác 401 (404 vì controller chưa có). `DevSecretGuardTest`: khoá mẫu + profile khác `dev` → ném `IllegalStateException`; khoá mẫu + `dev` → không ném; khoá ngắn hơn 32 byte → ném. Chạy → FAIL.
- [ ] **Step 3:** Viết V2, cấu hình, `SecurityConfig`, `JwtConfig`, `DevSecretGuard` (kiểm khi khởi động; giá trị mẫu là hằng `DEV_SAMPLE_SECRET` trùng `.env.example`). Comment "vì sao" cho việc tắt CSRF: API admin dùng header Bearer, không dùng cookie; cookie refresh có `SameSite=Strict`.
- [ ] **Step 4:** `./mvnw test` → PASS toàn bộ (kể cả test giai đoạn 1). Commit `feat(backend): spring security with jwt resource server`.

### Task 2: Đăng nhập, refresh, logout

**Files:**
- Create: `auth/{RefreshToken,RefreshTokenRepository,TokenService,AuthService,AuthController,LoginRequest,TokenResponse,InvalidCredentialsException}.java`
- Test: `auth/AuthControllerTest.java`

**Interfaces:**
- Consumes: `AuthProperties`, `JwtEncoder`, `PasswordEncoder` (Task 1).
- Produces: `POST /api/auth/login` body `LoginRequest(String email, String password)` → 200 `TokenResponse(String accessToken, long expiresIn)` + `Set-Cookie: refresh_token=...`; sai → 401 `ProblemDetail` (cùng thông báo cho sai email và sai mật khẩu). `POST /api/auth/refresh` (cookie) → 200 `TokenResponse` + cookie mới; cookie thiếu/hết hạn/đã thu hồi → 401 và xoá cookie. `POST /api/auth/logout` → 204, thu hồi token, cookie `Max-Age=0`. Access token: `sub`=email, `scope`=`admin`, `iat`, `exp`.

- [ ] **Step 1: Test** `AuthControllerTest`: login đúng → 200, có `accessToken`, cookie có `HttpOnly`, `SameSite=Strict`, `Path=/api/auth`; dùng `accessToken` gọi `/api/admin/projects` → khác 401; sai mật khẩu → 401 problem+json; sai email → 401 cùng `detail`; refresh với cookie → 200 và cookie mới khác cookie cũ; dùng lại cookie cũ → 401; refresh không cookie → 401; logout rồi refresh bằng cookie đó → 401; trong DB chỉ có hash, không có chuỗi token gốc. Chạy → FAIL.
- [ ] **Step 2:** Triển khai. Hash refresh token bằng SHA-256 (chuỗi gốc 32 byte từ `SecureRandom`, Base64 URL). So mật khẩu bằng `PasswordEncoder.matches`.
- [ ] **Step 3:** `./mvnw test` → PASS. Commit `feat(backend): jwt login with rotating refresh cookie`. Giải thích: JWT ký/kiểm ở đâu, vì sao access ở bộ nhớ còn refresh ở cookie HttpOnly, rotation chống dùng lại token bị lộ.

### Task 3: API admin cho projects

**Files:**
- Create: `project/{ProjectLink,AdminProjectController,AdminProjectService,ProjectAdminDto,ProjectAdminRequest,ProjectLinkDto,SlugConflictException}.java`, `common/ValidDateRange.java` (+ validator), `common/LocalizedTextInput.java`
- Modify: `project/Project.java` (thêm `links`), `ProjectRepository`, `ProjectDetailDto` (+ `links`), `ProjectService`, `common/GlobalExceptionHandler.java` (400 có `errors`, 409)
- Test: `project/AdminProjectControllerTest.java`; Modify: `PublicProjectControllerTest` (detail trả `links`)

**Interfaces:**
- Produces: `record LocalizedTextInput(@NotBlank String en, String vi)`; `record ProjectLinkDto(@NotBlank String label, @NotBlank @URL String url)`; `@ValidDateRange record ProjectAdminRequest(@NotBlank @Pattern(slug) @Size(max=80) String slug, @Valid @NotNull LocalizedTextInput title, @Valid @NotNull LocalizedTextInput summary, @Valid @NotNull LocalizedTextInput content, String coverImageUrl, String repoUrl, String liveUrl, @NotNull ProjectKind kind, boolean featured, @NotNull ProjectStatus status, LocalDate startedOn, LocalDate endedOn, int displayOrder, List<String> skillNames, @Valid List<ProjectLinkDto> links)`; `record ProjectAdminDto(Long id, ...các trường trên với LocalizedText...)`.
- Endpoints: `GET /api/admin/projects` → `List<ProjectAdminDto>` (mọi trạng thái, theo `display_order`); `GET /{id}`; `POST` → 201 + `Location`; `PUT /{id}`; `DELETE /{id}` → 204; `GET /slug-available?slug=&excludeId=` → `{ "available": boolean }`.
- Lỗi: body sai → 400 `ProblemDetail` có `errors: { "<field>": "<message>" }` (lỗi `@ValidDateRange` gắn vào `endedOn`); slug trùng → 409 với `errors.slug`; `skillNames` có tên không tồn tại → 400 `errors.skillNames`; id lạ → 404.
- Public: `ProjectDetailDto` thêm `List<ProjectLinkDto> links` theo `display_order`.

- [ ] **Step 1: Test** `AdminProjectControllerTest` (token từ login thật): không token → 401; list có cả `draft-sample` và trả `title.vi`; POST hợp lệ có 2 link và 2 skill → 201, GET lại đúng thứ tự link; POST slug `Bad Slug` → 400 `errors.slug`; `title.en` rỗng → 400 `errors["title.en"]`; `endedOn` trước `startedOn` → 400 `errors.endedOn`; link url `not a url` → 400; slug trùng `portfolio` → 409; PUT giữ nguyên slug → 200; DELETE → 204 rồi GET → 404; `slug-available?slug=portfolio` → false, thêm `excludeId` của chính nó → true, slug mới → true. Chạy → FAIL.
- [ ] **Step 2:** Triển khai. Kiểm slug trùng ở service trước khi lưu, và bắt vi phạm unique của DB thành 409 (hai lớp, vì hai request song song).
- [ ] **Step 3:** `./mvnw test` → PASS. Commit `feat(backend): admin crud api for projects`. Giải thích: request admin đi qua filter Bearer → controller → `@Valid` → service → repository; validator chéo ở server là class-level constraint.

### Task 4: Tìm kiếm công khai ở backend

**Files:** Modify `project/ProjectSpecs.java` (+ `matches(String q)`), `ProjectService.list`, `PublicProjectController` (+ `q`); Test: thêm vào `PublicProjectControllerTest`.

**Interfaces:** `GET /api/public/projects?q=` tìm không phân biệt hoa thường (dùng `Locale.ROOT`) trong `title_en`, `title_vi`, `summary_en`, `summary_vi`; `q` rỗng/chỉ khoảng trắng = không lọc; kết hợp được với `tag`, `kind`, `featured`; vẫn chỉ trả PUBLISHED.

- [ ] **Step 1: Test:** `q=procurement` → `procuva`; `q=PORTFOLIO` → `portfolio`; `q=mua sắm` (tiếng Việt) → `procuva`; `q=draft` → không có `draft-sample`; `q=   ` → 5 dự án; `q=react&tag=TypeScript` → giao của hai điều kiện; ký tự `%` và `_` trong `q` được hiểu là ký tự thường. Chạy → FAIL.
- [ ] **Step 2:** Triển khai (escape `%`, `_`, `\` trong `LIKE`).
- [ ] **Step 3:** `./mvnw test` → PASS. Commit `feat(backend): project search parameter`.

### Task 5: Auth ở frontend, route admin lazy-load

**Files:**
- Create: `core/auth/{auth.service.ts,auth.interceptor.ts,auth.guard.ts}` (+ spec mỗi file); `features/admin/admin.routes.ts`; `features/admin/login/login.ts`; `features/admin/shell/admin-shell.ts`
- Modify: `app.routes.ts` (`{ path: 'admin', loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES) }`, đặt trước route `**`), `app.config.ts` (`provideHttpClient(withInterceptors([authInterceptor]))`)

**Interfaces:**
- Produces: `AuthService { accessToken: Signal<string | null>; isLoggedIn: Signal<boolean>; login(email: string, password: string): Observable<void>; refresh(): Observable<string> /* chia sẻ một request khi đang chạy */; logout(): Observable<void> }`; `authInterceptor: HttpInterceptorFn` (chỉ gắn Bearer khi URL bắt đầu `/api/admin`; 401 → `refresh()` rồi gửi lại một lần; refresh lỗi → xoá token, `router.navigate(['/admin/login'])`, ném lỗi); `authGuard: CanActivateFn` (có token → true; không có → thử `refresh()`; lỗi → `UrlTree` `/admin/login?returnUrl=<url>`).
- `ADMIN_ROUTES`: `login` → `Login`; `''` → `AdminShell` với `canActivate: [authGuard]`, con: `''` redirect `projects`, `projects`, `projects/new`, `projects/:id` (component có ở Task 7), `profile`, `skills` (Task 9).

- [ ] **Step 1: Test:** AuthService: `login` lưu token từ response, `logout` gọi API và xoá token, hai lời gọi `refresh()` đồng thời chỉ tạo một request. Interceptor (`HttpTestingController`): request `/api/admin/x` có header Bearer, `/api/public/x` không có; 401 → đúng một `POST /api/auth/refresh` rồi gửi lại với token mới; hai request cùng 401 → một refresh, cả hai được gửi lại; refresh 401 → điều hướng `/admin/login` và request gốc báo lỗi; 401 từ chính `/api/auth/refresh` không gây vòng lặp. Guard: có token → true; không token + refresh ok → true; refresh lỗi → UrlTree `/admin/login?returnUrl=%2Fadmin%2Fprojects`. Login page: submit sai → hiện lỗi; đúng → điều hướng `returnUrl` hoặc `/admin/projects`. Chạy `npx ng test --watch=false` → FAIL.
- [ ] **Step 2:** Triển khai (form login cũng là Reactive Forms với `Validators.required`, `Validators.email`).
- [ ] **Step 3:** `npx ng test --watch=false` → PASS; `npx ng build` thấy chunk riêng cho admin. Commit `feat(frontend): admin auth, interceptor, guard, lazy admin routes`. Giải thích: interceptor/guard, vì sao chỉ một refresh, `loadChildren` tách bundle.

### Task 6: Form dựng từ schema

**Files:**
- Create: `features/admin/dynamic-form/{field-config.ts,build-form.ts,validators.ts,dynamic-form.ts,dynamic-form.html}` + `build-form.spec.ts`, `validators.spec.ts`, `dynamic-form.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  type FieldType = 'text' | 'textarea' | 'markdown' | 'number' | 'checkbox' | 'select' | 'date' | 'chips' | 'list';
  interface FieldConfig {
    key: string; label: string; type: FieldType;
    localized?: boolean;            // → FormGroup { en, vi }, en required
    required?: boolean;
    validators?: ValidatorFn[]; asyncValidators?: AsyncValidatorFn[];
    options?: { value: string; label: string }[];   // select, chips
    itemFields?: FieldConfig[];     // list → FormArray<FormGroup>
  }
  interface FormSchema { fields: FieldConfig[]; groupValidators?: ValidatorFn[] }
  function buildForm(schema: FormSchema, value?: Record<string, unknown>): FormGroup;
  function buildListItem(fields: FieldConfig[], value?: Record<string, unknown>): FormGroup;
  const slugValidator: ValidatorFn;                         // error key 'slug'
  const urlValidator: ValidatorFn;                          // 'url' (http/https)
  function dateRangeValidator(startKey: string, endKey: string): ValidatorFn; // group-level, error 'dateRange'
  function uniqueSlugValidator(check: (slug: string) => Observable<boolean>, debounceMs = 300): AsyncValidatorFn; // 'slugTaken'
  ```
  `DynamicForm` component: inputs `schema: FormSchema`, `form: FormGroup`; output `submitted: void`; hiển thị field theo `@switch (field.type)`; field `localized` có hai ô EN/VI; `list` có nút thêm/xoá item; lỗi hiện dưới ô khi `touched`; lỗi `dateRange` hiện dưới ô của `endKey`; nút submit tắt khi form `pending`.

- [ ] **Step 1: Test** `build-form.spec`: field `localized` tạo group `{en, vi}`, `en` required; `list` với value 2 link tạo `FormArray` 2 phần tử đúng giá trị; `chips` tạo control mảng; `groupValidators` gắn ở group gốc. `validators.spec`: slug (`my-project` ok; `My Project`, `-a`, `a--b` lỗi); url; `dateRange` (thiếu một ngày → không lỗi; end < start → lỗi; bằng nhau → ok); `uniqueSlugValidator` với fake timers: chỉ gọi `check` sau 300 ms, trả `{slugTaken: true}` khi `check` → false, trả `null` khi API lỗi (không chặn người dùng; server vẫn kiểm). `dynamic-form.spec`: hiển thị đúng loại input; bấm "Add link" thêm item; lỗi `dateRange` hiện dưới `endedOn`; submit khi invalid → đánh dấu touched và không phát `submitted`. Chạy → FAIL.
- [ ] **Step 2:** Triển khai.
- [ ] **Step 3:** `npx ng test --watch=false` → PASS. Commit `feat(frontend): schema-driven reactive form`. Giải thích: form dựng từ schema thế nào, FormArray, validator chéo gắn ở group vì cần đọc hai ô, async validator chạy sau sync.

### Task 7: Trang admin projects

**Files:**
- Create: `features/admin/projects/{admin-project.service.ts,project-schema.ts,project-list-page.ts,project-form-page.ts}` + spec cho service, list, form page
- Modify: `features/admin/admin.routes.ts` (gắn component)

**Interfaces:**
- Consumes: `buildForm`, `DynamicForm`, validators (Task 6); API Task 3.
- Produces: `AdminProjectService { list(); get(id: number); create(body: ProjectAdminRequest); update(id: number, body); remove(id: number); isSlugAvailable(slug: string, excludeId?: number): Observable<boolean> }`; `projectSchema(skillNames: string[], isSlugAvailable: (slug: string) => Observable<boolean>): FormSchema` gồm slug (slug + unique async), title/summary/content (localized; content kiểu markdown), coverImageUrl, repoUrl, liveUrl (url), kind (select), status (select), featured (checkbox), startedOn/endedOn (date, group `dateRangeValidator`), displayOrder (number), skillNames (chips, lấy từ `/api/public/skills`), links (list: label, url).
- Trang list: bảng (title EN, status, kind, featured), nút New / Edit / Delete (xác nhận trong trang, không dùng `window.confirm`). Trang form: tạo mới hoặc sửa theo `:id`; 409 → gắn lỗi `slugTaken` vào ô slug; 400 có `errors` → gắn từng lỗi vào ô tương ứng; lưu xong về list.

- [ ] **Step 1: Test:** service gọi đúng URL/method; form page tạo mới: điền hợp lệ rồi submit → `create` với body đúng dạng (có `links`, `title.en/vi`); sửa: điền sẵn giá trị kể cả 2 link; server trả 409 → ô slug hiện lỗi; list: render dòng, xoá gọi `remove` sau khi xác nhận. Chạy → FAIL.
- [ ] **Step 2:** Triển khai.
- [ ] **Step 3:** `npx ng test --watch=false` → PASS. Chạy thật (compose + `ng serve`): đăng nhập, tạo, sửa, xoá một project; tải lại trang vẫn còn đăng nhập. Commit `feat(frontend): admin project list and form`.

### Task 8: Ô tìm kiếm công khai và link ở trang chi tiết

**Files:** Modify `core/api/api.models.ts` (`ProjectFilter.q`, `ProjectDetail.links`), `project.service.ts`, `features/public/projects/projects-page/*`, `project-detail/*`; Test: sửa `projects-page.spec.ts`, `api.services.spec.ts`, `project-detail.spec.ts`.

**Interfaces:** Trang Projects: `search = new FormControl('', { nonNullable: true })`; `tag` signal → `toObservable`; luồng `combineLatest([search.valueChanges.pipe(startWith(''), debounceTime(300), map(trim), distinctUntilChanged()), tag$]).pipe(switchMap(([q, tag]) => service.list({ q, tag }).pipe(map(ok), startWith(loading), catchError(err => of(error)))))` → `toSignal` một trạng thái `{ status: 'loading' | 'ok' | 'error'; items }`. Nút "Try again" phát lại tham số cuối. Chip lấy từ lần tải đầu không lọc (giữ hành vi giai đoạn 1).

- [ ] **Step 1: Test** (fake timers): gõ "ang" → chưa gọi API trước 300 ms, gọi đúng một lần sau 300 ms với `q=ang`; gõ "a", xoá, gõ lại "a" trong 300 ms → không gọi thêm (distinct); gõ "an" rồi "ang" khi request "an" chưa xong → chỉ kết quả "ang" hiển thị (switchMap huỷ); API lỗi → hiện lỗi, gõ tiếp → tìm được bình thường; không kết quả → "No projects match". Chi tiết: có `links` → hiện từng link, `rel="noopener"`. Service gửi `q` khi khác rỗng. Chạy → FAIL.
- [ ] **Step 2:** Triển khai; bỏ `rxResource` ở trang này.
- [ ] **Step 3:** `npx ng test --watch=false` → PASS. Commit `feat(frontend): debounced project search`. Giải thích: vì sao `switchMap` (huỷ request cũ, không lẫn kết quả), `catchError` đặt trong `switchMap` để luồng ngoài không chết.

### Task 9: README và chạy lại toàn bộ (trước Task 10 vì Task 10 cắt được)

**Files:** Modify `README.md`, `.env.example` (đã có từ Task 1, kiểm lại)

- [ ] **Step 1:** README theo giọng văn hiện tại (ngôi thứ nhất, ngắn): cập nhật "What works right now" (admin JWT, form, tìm kiếm), danh sách API (`/api/auth/*`, `/api/admin/projects`, `q`), cách tạo `ADMIN_PASSWORD_HASH`, "Still on my list" bỏ những gì đã làm. Không ghi profile/skills admin nếu Task 10 chưa xong.
- [ ] **Step 2:** `docker compose up --build -d` từ trạng thái sạch; `./mvnw test`; `npx ng test --watch=false`; `npx ng build`. Expected: tất cả PASS.
- [ ] **Step 3:** Quét: không có `.env`, không có khoá thật trong repo. Commit `docs: update readme for admin and search`. **Dừng, hỏi chủ dự án:** đọc README và có push không.

### Task 10: Admin profile và skills (cắt được)

**Files:** Backend: `profile/{AdminProfileController,ProfileAdminDto,ProfileAdminRequest}.java`, `skill/{AdminSkillController,SkillAdminRequest}.java` + test; Frontend: `features/admin/profile/profile-page.ts`, `features/admin/skills/skills-page.ts` + spec; Modify `admin.routes.ts`, README.

**Interfaces:** `GET/PUT /api/admin/profile` (upsert dòng id 1; headline/bio/nowLearning song ngữ); `GET/POST/PUT {id}/DELETE {id} /api/admin/skills` (tên duy nhất → 409; xoá skill gỡ khỏi project nhờ FK cascade). Frontend dùng `DynamicForm` với schema riêng (`number` cho years, `checkbox` cho openToWork; skills: name, category select, iconKey, displayOrder).

- [ ] **Step 1: Test** backend: 401 không token; PUT profile rồi GET public trả giá trị mới; skill trùng tên → 409; xoá skill → project không còn skill đó. Frontend: profile page nạp và lưu; skills page thêm/sửa/xoá. Chạy → FAIL.
- [ ] **Step 2:** Triển khai.
- [ ] **Step 3:** Cả hai bộ test PASS. Cập nhật README. Commit `feat: admin profile and skills`. Hỏi chủ dự án trước khi push.
