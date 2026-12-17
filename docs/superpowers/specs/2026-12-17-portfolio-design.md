# Portfolio cá nhân — Thiết kế

Ngày: 2026-12-17 · Chủ dự án: Nguyen Hong Duc (fullstack developer, ~2.5 năm, mạnh frontend)

## 1. Mục đích và lý do

Trang portfolio công khai, trẻ trung, hiện đại, đi kèm CV (CV đã ở dạng nghiêm túc). Nhà tuyển dụng mở link từ CV/GitHub, thấy được con người, kỹ năng, dự án, bài viết và liên hệ được ngay.

Đồng thời là dự án fullstack cá nhân đặt trong CV: Angular bản mới nhất + Spring Boot 4 + PostgreSQL, cấu trúc như dự án thật ở mức middle, build và deploy được. Chủ dự án sẽ đọc hiểu toàn bộ code sau khi dựng để trả lời được câu hỏi phỏng vấn về nó.

Nội dung (dự án, kinh nghiệm, kỹ năng, bài viết) do chủ dự án tự quản lý qua trang quản trị, không cần sửa code rồi deploy lại.

## 2. Mục tiêu

- Trang công khai song ngữ Anh/Việt, có nút chuyển ngôn ngữ; URL có tiền tố ngôn ngữ `/en/...`, `/vi/...`.
- Trang công khai prerender lúc build (HTML tĩnh, không có server Node lúc chạy) để Google đọc được và tải lần đầu nhanh. Thay cho SSR (xem 9c).
- Trang quản trị cho một tài khoản duy nhất (chủ dự án): thêm/sửa/xoá nội dung, đọc hộp thư liên hệ.
- Code sạch, chia theo tính năng, ít comment (chỉ comment khi giải thích "vì sao"), có test, có CI.
- Chạy cả hệ thống ở máy bằng một lệnh (docker compose cho Postgres + backend, `ng serve` cho frontend).
- Deploy lên môi trường thật, có URL công khai.

## 3. Không làm (non-goals)

- RabbitMQ, Kafka, microservices, Kubernetes.
- Nhiều người dùng, đăng ký tài khoản, phân quyền nhiều vai trò.
- Bình luận blog, newsletter.
- Upload ảnh: ảnh nhập bằng URL (ảnh đặt trong `frontend/public/` hoặc host ngoài). Có thể thêm sau.
- Gửi email khi có tin nhắn liên hệ (chỉ lưu DB, xem trong admin). Có thể thêm sau.

## 4. Không được xảy ra (anti-goals)

- Trông giống template tải về: bố cục, màu, chữ phải có cá tính riêng theo mục 7.
- Lộ thông tin nội bộ công ty: dự án công ty (Procuva, VertZero, Energy OPS…) chỉ mô tả ở mức như CV; không ảnh chụp màn hình, không mã nguồn, không tên khách hàng.
- Trang admin hoặc API ghi dữ liệu truy cập được khi chưa đăng nhập.
- Hiệu ứng làm trang nặng: mục tiêu Lighthouse mobile ≥ 90 cho Performance và Accessibility ở trang chủ.
- Comment dài dòng, code thừa, file "utils" đa năng không chủ.

## 5. Ràng buộc

- Máy dev: macOS arm64, Node 24.19, Java 21 (đã cài), Docker có sẵn (cần bật Docker Desktop), Homebrew. Chưa có Maven → dùng Maven Wrapper (`mvnw`).
- Angular: bản mới nhất tại thời điểm tạo dự án (`@angular/cli@latest`), standalone components, signals, control flow `@if/@for`. Bảng tương thích angular.dev: Angular 22.x cần Node `^22.22.3 || ^24.15.0` → Node 24.19 dùng được.
- Spring Boot: bản 4.0.x ổn định (chủ dự án chọn 17/12, thay cho 3.x ghi ban đầu vì start.spring.io chỉ còn 4.x), Java 21.
- Deploy dùng gói miễn phí: Vercel (frontend), Render (backend Docker), Neon (PostgreSQL). Chủ dự án tự tạo tài khoản Render và Neon; mọi thao tác đẩy repo lên GitHub công khai hoặc deploy phải được chủ dự án đồng ý trước.
- Mốc thời gian: sáng 17/12/2026 cần có repo chạy được ở máy và mô tả ngắn cho CV; deploy và phần còn lại hoàn thiện sau.

## 6. Các cách đã cân nhắc

| Cách | Mô tả | Kết luận |
|---|---|---|
| 1. Monorepo, deploy riêng | `frontend/` (Angular prerender → Vercel) + `backend/` (Spring Boot → Render) trong một repo, CI chung | **Chọn.** Một repo cho người xem thấy toàn hệ thống; mỗi phần deploy độc lập; đúng cách dự án fullstack cỡ vừa hay làm |
| 2. Hai repo riêng | `portfolio-web`, `portfolio-api` | Bỏ: người xem phải mở 2 nơi, đổi API phải sửa 2 repo, một người làm không được lợi gì |
| 3. Spring Boot phục vụ bản build Angular | Một file jar | Bỏ: mất SSR (cần server Node), đi ngược cấu trúc tách frontend/backend |

Phiên bản: chọn Angular mới nhất + Spring Boot 4 thay vì các bản cũ hơn, vì portfolio công khai năm 2026 cần trông hiện đại; phần Angular 12 chủ dự án luyện riêng ở dự án FormForge.

Ngôn ngữ: song ngữ Anh/Việt thay vì chỉ tiếng Anh, để người đọc Việt và nước ngoài đều đọc được, và khớp kinh nghiệm i18n đã có.

Phong cách: bento hiện đại (mục 7) thay vì tối giản kiểu developer hoặc trang dài một cột, vì chủ dự án muốn trẻ trung, khác với CV nghiêm túc.

## 7. Giao diện

### Trang công khai — "bento, trẻ trung"

- Mặc định nền tối, có chế độ sáng; nút chuyển ◐ lưu lựa chọn; lần đầu theo cài đặt hệ điều hành.
- Màu nhấn: gradient tím → xanh ngọc cho tiêu đề và viền ô khi rê chuột; một lớp ánh sáng loang mờ phía sau hero.
- Chữ: tiêu đề sans hiện đại, bo tròn, đậm (ví dụ Plus Jakarta Sans); số liệu và nhãn kỹ thuật dùng monospace.
- Chuyển động: ô nổi/nghiêng nhẹ khi rê chuột, phần tử hiện dần khi cuộn; tắt hết khi hệ điều hành bật `prefers-reduced-motion`.

Trang chủ là lưới bento:

```
┌─────────────────────────┬──────────┬──────────┐
│ 👋 Hi, I'm Duc          │  2.5+    │ 📍 Hà Nội │
│ <headline>              │  years   │ open to  │
│ [Projects] [Say hi →]   │          │ work     │
├──────────┬──────────────┴──────────┼──────────┤
│ Stack    │ ★ Featured project      │ Latest   │
│ (icons)  │ [cover] title · tags    │ post →   │
├──────────┴───────┬─────────────────┴──────────┤
│ Now learning     │ Contact nhanh (email, GitHub, LinkedIn) │
└──────────────────┴────────────────────────────┘
```

Trên điện thoại xếp lại 1–2 cột theo thứ tự: hero → featured project → stack → now learning → latest post → contact.

Các trang khác:
- `/:lang/projects`: lưới thẻ (ảnh, tiêu đề, tóm tắt, chip công nghệ màu); lọc bằng chip; phân biệt dự án công ty và cá nhân.
- `/:lang/projects/:slug`: chi tiết, nội dung markdown, link repo/live nếu có.
- `/:lang/experience`: timeline kinh nghiệm.
- `/:lang/blog`, `/:lang/blog/:slug`: danh sách bài (phân trang, lọc tag), bài viết markdown có highlight code, thời gian đọc.
- `/:lang/contact`: form liên hệ (tên, email, nội dung), báo thành công/thất bại rõ ràng.
- Trang 404 có cùng phong cách.
- Mỗi trang có `<title>`, meta description, Open Graph theo ngôn ngữ; `sitemap.xml`, `robots.txt`.

### Trang quản trị

- `/admin/login`, sau đó dashboard (đếm dự án/bài viết, tin nhắn chưa đọc).
- CRUD: Profile (một bản ghi), Skills, Projects, Experience, Posts; hộp thư Messages (đánh dấu đã đọc, xoá).
- Mỗi trường nội dung có 2 tab EN/VI; trình soạn markdown có xem trước.
- Phong cách gọn, chuyên nghiệp, tự dựng bằng Tailwind (không PrimeNG, chủ dự án chọn 17/12), cùng chế độ sáng/tối với trang công khai.
- Chỉ render phía client (không SSR).

## 8. Kiến trúc và công nghệ

```
portfolio/
├── frontend/              Angular (prerender lúc build) → Vercel
├── backend/               Spring Boot 4 → Render (Docker) → Neon Postgres
├── docker-compose.yml     Postgres + backend cho máy dev
├── .github/workflows/     CI frontend + backend
└── README.md              giới thiệu, ảnh chụp, cách chạy, cách deploy
```

### Backend

- Java 21, Spring Boot 4.0.x: Web, Data JPA, Validation, Security, Actuator; Flyway; PostgreSQL; springdoc-openapi (Swagger UI chỉ bật ở môi trường dev).
- Chia package theo tính năng: `profile`, `skill`, `project`, `experience`, `post`, `contact`, `auth`, và `common` (cấu hình, xử lý lỗi, phân trang). Mỗi tính năng có entity, repository, service, controller, DTO (Java record), mapper.
- Lỗi trả theo chuẩn `ProblemDetail` (RFC 9457) qua một `@RestControllerAdvice` chung; lỗi validation liệt kê theo trường.
- Schema do Flyway quản lý (`V1__init.sql`, …); JPA `ddl-auto=validate`.
- Tài khoản admin duy nhất lấy từ biến môi trường (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` dạng BCrypt), không có API đăng ký.
- Xác thực: JWT access token ngắn hạn trả trong body (frontend giữ trong bộ nhớ) + refresh token trong cookie `HttpOnly; Secure; SameSite=None` để giữ phiên khi tải lại trang. Có `/api/auth/login`, `/refresh`, `/logout`.
- CORS chỉ cho phép domain frontend (cấu hình qua biến môi trường).
- Form liên hệ chống spam: trường honeypot ẩn + giới hạn số lần gửi theo IP (ví dụ 5 lần/giờ).

### Mô hình dữ liệu

Văn bản song ngữ lưu thành 2 cột `_en` / `_vi` (một kiểu `LocalizedText` dùng chung). Nếu bản `vi` trống thì API trả bản `en` (và ngược lại).

| Bảng | Trường chính |
|---|---|
| `profile` (1 dòng) | full_name, headline (LT), bio (LT, markdown), location, open_to_work, now_learning (LT), email, github_url, linkedin_url, avatar_url, cv_url, years_of_experience |
| `skill` | name, category (FRONTEND / BACKEND / DATABASE / TOOLS), icon_key, display_order |
| `project` | slug (duy nhất), title (LT), summary (LT), content (LT, markdown), cover_image_url, repo_url, live_url, kind (WORK / PERSONAL), featured, status (DRAFT / PUBLISHED), started_on, ended_on, display_order; quan hệ nhiều-nhiều với `skill` làm chip công nghệ |
| `experience` | company, role (LT), start_date, end_date (null = hiện tại), highlights (LT, markdown), display_order |
| `post` | slug (duy nhất), title (LT), excerpt (LT), content (LT, markdown), tags, status (DRAFT / PUBLISHED), published_at; thời gian đọc tính từ nội dung |
| `contact_message` | name, email, message, created_at, read_at |
| `refresh_token` | token_hash, expires_at, revoked |

Mọi bảng có `id`, `created_at`, `updated_at`.

### API

- Công khai (`/api/public/**`, chỉ GET trừ contact), nhận `?lang=en|vi`:
  - `GET /profile`, `GET /skills`, `GET /experiences`
  - `GET /projects?tag=&featured=&kind=`, `GET /projects/{slug}`
  - `GET /posts?page=&size=&tag=`, `GET /posts/{slug}`
  - `POST /contact`
  - Chỉ trả nội dung `PUBLISHED`.
- Quản trị (`/api/admin/**`, cần JWT): CRUD đầy đủ cho profile, skills, projects, experiences, posts; messages (danh sách phân trang, đánh dấu đã đọc, xoá); trả cả 2 ngôn ngữ và mọi trạng thái.
- Danh sách phân trang trả `{ items, page, size, totalItems, totalPages }`.

### Frontend

- Angular mới nhất, standalone, signals; trang công khai prerender lúc build, trang admin render phía client.
- Cấu trúc:
  - `core/`: HTTP interceptor (gắn token, xử lý 401 → refresh), auth service, i18n, theme
  - `shared/ui/`: component dùng chung (button, chip, card bento, markdown viewer…)
  - `features/public/`: home, projects, project-detail, experience, blog, post, contact, not-found
  - `features/admin/`: login, dashboard, profile, skills, projects, experience, posts, messages
  - Mỗi khu được lazy load qua router; route admin có guard.
- Gọi API qua service theo tính năng; dữ liệu trang công khai lấy lúc build và nhúng vào HTML (không gọi lại khi hydrate).
- i18n: chuỗi giao diện tải lúc chạy (runtime), ngôn ngữ lấy từ tiền tố URL; nội dung lấy từ API theo `lang`. Không dùng i18n build-time (một bản build mỗi ngôn ngữ) vì phức tạp hoá deploy SSR.
- Styling: Tailwind CSS cho toàn bộ, kể cả bảng và form ở admin (không PrimeNG).
- Markdown: render và làm sạch HTML (chống XSS), highlight code.

### Chất lượng và CI

- Frontend: ESLint + Prettier; unit test cho service/guard/interceptor và các component có logic; build SSR trong CI.
- Backend: Spotless (định dạng); unit test service; integration test controller + repository với Testcontainers (Postgres thật).
- GitHub Actions: chạy lint, test, build cho cả hai phần trên mỗi push/PR.
- Commit theo Conventional Commits.
- README: ảnh chụp giao diện, sơ đồ kiến trúc, lệnh chạy ở máy, biến môi trường, cách deploy.

### Deploy

- Frontend prerender → Vercel (file tĩnh). Sửa nội dung trong admin thì backend gọi Vercel Deploy Hook để build lại (xem 9c).
- Backend → Render, chạy bằng Dockerfile nhiều tầng (build bằng Maven Wrapper, chạy bằng JRE 21).
- Database → Neon Postgres; Flyway chạy migration khi backend khởi động.
- Biến môi trường ghi trong `.env.example` cho cả hai phần; không commit giá trị thật.

## 9. Nội dung ban đầu

- Profile, skills, experience lấy từ CV hiện tại (`Nguyen_Hong_Duc_Fullstack_CV_EGP`), chỉ ở mức công khai được.
- Projects: các dự án trong CV (mức mô tả như CV) + chính dự án portfolio này (PERSONAL).
- Một bài blog mẫu để trang blog không trống.
- Dữ liệu này nạp qua migration seed riêng cho môi trường dev; ở production chủ dự án nhập qua trang admin.

## 9b. Quyết định bổ sung sau builder check (người viết thiết kế tự quyết, chủ dự án có thể sửa)

- Cookie refresh token: frontend gọi API qua đường dẫn cùng domain `/api/**` (rewrite/proxy của Vercel hoặc server SSR chuyển tiếp sang Render), để cookie là first-party, không phụ thuộc trình duyệt chặn cookie bên thứ ba. CORS vẫn giữ allowlist cho dev.
- Nguồn nội dung ban đầu: CV hiện tại của chủ dự án (PDF, nằm ngoài repo). Chỉ dùng phần mô tả ở mức như CV. Bản tiếng Việt do người dựng dịch, chủ dự án duyệt lại trong admin.
- ~~PrimeNG~~: bỏ (chủ dự án chọn 17/12, xem 9d).

## 9c. Quyết định của chủ dự án 17/12 (đã trả lời 2 câu mở)

**Phạm vi giai đoạn 1 (cho CV hôm nay).** Đích CV: có link GitHub và ghi Angular + Java Spring Boot trong kinh nghiệm. Do đó giai đoạn 1 gồm:
- Trang chủ bento + trang danh sách dự án + trang chi tiết dự án, đọc dữ liệu từ backend Spring Boot + PostgreSQL.
- Chạy được ở máy (docker compose cho Postgres + backend, `ng serve`), có README (ảnh chụp, cách chạy).
- Dữ liệu seed từ CV (mức công khai được), một migration Flyway.
- Repo công khai trên GitHub (cần chủ dự án đồng ý ở bước tạo repo và bước push).

Để giai đoạn sau: auth admin + trang quản trị, song ngữ EN/VI, trang blog/experience/contact, prerender, CI, deploy. Giai đoạn 1 vẫn thiết kế sẵn chỗ cho song ngữ (cột `_en`/`_vi`, tham số `lang`) để không phải sửa schema sau.

**Cold start của Render free: prerender lúc build, thay SSR.**
- Build Angular tạo HTML tĩnh cho các trang công khai (cả `/en/...` và `/vi/...`); khách xem trang không đụng backend nên không bị cold start.
- Backend gọi Vercel Deploy Hook (URL trong biến môi trường) sau khi admin tạo/sửa/xoá nội dung đã PUBLISHED, để Vercel build lại.
- Hệ quả cần xử lý: (a) lúc build, backend có thể đang ngủ → bước build gọi API với thử lại và thời gian chờ đủ dài; (b) nhiều thao tác lưu liên tiếp → gộp hoặc giới hạn số lần gọi hook; (c) form liên hệ vẫn gọi API lúc chạy, lần gửi đầu có thể chậm → hiện trạng thái "đang gửi"; (d) trang chi tiết dự án/bài viết cần liệt kê slug lúc build.
- Cách cấu hình prerender cho route động và i18n trong Angular bản mới nhất: [Unverified], tra angular.dev trước khi viết plan.
- Cookie refresh token qua `/api/**` cùng domain (9b) chỉ còn cần cho admin; giữ nguyên.

## 9d. Giai đoạn 2: admin cho khớp CV (quyết định 17/12)

**Vì sao.** CV đã cập nhật ghi những thứ repo chưa có. Repo phải có đúng các thứ đó trước buổi phỏng vấn, và chủ dự án phải tự giải thích được từng phần. CV ghi:
- Skills: "Angular (personal projects: Reactive Forms, dynamic forms, RxJS, lazy loading)"; "Java (Spring Boot, Spring Data JPA; personal project)".
- Project: "Built an admin area with JWT login and schema-driven Reactive Forms (FormArray, custom and cross-field validators) to manage bilingual content; project search uses RxJS debouncing, and routes are lazy-loaded."

**Phạm vi (chỉ những gì CV ghi).**
- Làm: đăng nhập admin bằng JWT; CRUD projects (ưu tiên), rồi profile và skills; form dựng từ schema; ô tìm kiếm dự án công khai; route admin lazy-load bằng `loadChildren`; test; README.
- Không làm ở giai đoạn này: dashboard, hộp thư, experience, posts, xem trước markdown, UI tiếng Việt cho trang công khai, prerender, deploy hook, CI, deploy.

**Approaches đã cân nhắc (xác thực).**

| Cách | Kết luận |
|---|---|
| A. Spring Security OAuth2 Resource Server: Spring kiểm chữ ký/hạn token; app tự ký token bằng `JwtEncoder` (HS256, khoá từ biến môi trường) | **Chọn.** Ít code bảo mật tự viết, đúng cách chính thức của Spring |
| B. jjwt + `OncePerRequestFilter` tự viết | Bỏ: nhiều code bảo mật tự viết, dễ sót trường hợp |
| C. Session cookie | Bỏ: CV ghi JWT |

UI admin: tự dựng bằng Tailwind, không PrimeNG (chủ dự án chọn). Form: Reactive Forms dựng từ cấu hình; không dùng Signal Forms vì CV ghi Reactive Forms.

Gói mới đã được duyệt: `spring-boot-starter-security`, `spring-boot-starter-oauth2-resource-server`, `spring-security-test` (test). Frontend không cần gói mới (`@angular/forms` đã có).

**Backend.**
- Package `auth`: `POST /api/auth/login` (email + mật khẩu → access token trong body + cookie refresh), `POST /api/auth/refresh` (đọc cookie, đổi refresh token mới, trả access token mới), `POST /api/auth/logout` (thu hồi refresh token, xoá cookie).
- Tài khoản admin duy nhất từ biến môi trường `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (BCrypt). Khoá ký `JWT_SECRET` (đủ dài cho HS256). Không có API đăng ký.
- Access token sống ngắn (15 phút), frontend chỉ giữ trong bộ nhớ. Refresh token là chuỗi ngẫu nhiên, DB chỉ lưu hash (bảng `refresh_token`), sống 7 ngày, mỗi lần refresh đổi token mới (token cũ bị thu hồi).
- Cookie refresh: `HttpOnly; SameSite=Strict; Path=/api/auth`; cờ `Secure` cấu hình qua biến môi trường (mặc định bật). Frontend gọi `/api` cùng origin (proxy ở dev, rewrite khi deploy, xem 9b) nên `SameSite=Strict` dùng được, thay cho `SameSite=None` ở mục 8.
- Phân quyền: `/api/public/**`, `/api/auth/**`, `/actuator/health` mở; `/api/admin/**` cần access token hợp lệ; phiên stateless.
- `/api/admin/projects`: GET danh sách (mọi trạng thái, cả EN và VI), GET `{id}`, POST, PUT `{id}`, DELETE `{id}`; GET `/api/admin/projects/slug-available?slug=&excludeId=` cho validator bất đồng bộ.
- `/api/admin/profile`: GET, PUT (một bản ghi). `/api/admin/skills`: GET, POST, PUT `{id}`, DELETE `{id}`.
- DTO admin trả văn bản song ngữ dạng `{ "en": "...", "vi": "..." }` (dùng lại `LocalizedText`).
- Dự án có thêm danh sách link phụ (bảng mới `project_link`: label, url, thứ tự). Đây là dữ liệu cho FormArray; trang chi tiết công khai hiển thị các link này.
- Kiểm tra ở server, không chỉ ở form: slug đúng định dạng và không trùng (trùng → 409), `endedOn >= startedOn`, URL hợp lệ, trường `en` bắt buộc. Lỗi validation → 400 `ProblemDetail` liệt kê theo trường.
- Tìm kiếm công khai: `GET /api/public/projects?q=` tìm không phân biệt hoa thường trong tiêu đề và tóm tắt (cả `_en` và `_vi`), kết hợp được với `tag`, `kind`, `featured`.

**Frontend.**
- `/admin` lazy-load bằng `loadChildren` trỏ tới `admin.routes.ts`: `/admin/login` mở; các trang còn lại (`/admin/projects`, `/admin/projects/new`, `/admin/projects/:id`, `/admin/profile`, `/admin/skills`) sau guard.
- `AuthService` giữ access token trong signal (bộ nhớ). Khi vào admin mà chưa có token, guard thử `refresh` một lần (khôi phục phiên sau khi tải lại trang); thất bại thì chuyển về `/admin/login?returnUrl=...`.
- Interceptor gắn `Authorization: Bearer` cho request `/api/admin/**`; gặp 401 thì refresh một lần rồi gửi lại; nhiều request cùng gặp 401 chỉ gây một lần refresh; refresh thất bại thì đăng xuất và về trang login.
- Form dựng từ schema: một cấu hình mảng field (kiểu `text`, `textarea`, `markdown`, `select`, `date`, `chips`, `list`). Field văn bản có cờ song ngữ → nhóm `{en, vi}`, `en` bắt buộc. Kiểu `list` → `FormArray` với các field con (dùng cho link của project). Một component chung hiển thị form theo cấu hình; form project, profile, skill đều dùng nó.
- Validator: slug đúng định dạng (tự viết), slug không trùng (bất đồng bộ, gọi API, có độ trễ), `endedOn >= startedOn` (gắn ở cấp FormGroup, hiển thị dưới ô `endedOn`), URL hợp lệ cho từng link.
- Ô tìm kiếm trên `/en/projects`: luồng `valueChanges` → `debounceTime` → `distinctUntilChanged` → `switchMap` gọi API (kết hợp chip đang chọn); lỗi được bắt trong `switchMap` để luồng không chết, hiện trạng thái lỗi.

**Test.** Frontend: component form chung, các validator, guard, interceptor, luồng tìm kiếm. Backend: auth (login đúng/sai, token hết hạn, refresh, logout, rotation), admin controller (401 khi không có token, CRUD, 409, 400 theo trường) với Testcontainers.

**Thứ tự và điểm cắt (chủ dự án 17/12: phỏng vấn trong vài ngày).**
1. Đăng nhập JWT đầy đủ (login, refresh có rotation, logout), interceptor, guard, route admin lazy-load. Không cắt.
2. CRUD projects ở backend + form dựng từ schema cho project (song ngữ, FormArray link, validator slug, validator bất đồng bộ, validator chéo ngày). Không cắt.
3. Ô tìm kiếm dự án công khai (`q` + luồng `switchMap`). Không cắt.
4. README (trạng thái, API).
5. Profile và Skills trong admin (dùng lại form chung). Cắt được nếu hết giờ; khi đó README không ghi là đã có.

Mỗi bước xong là một trạng thái chạy được, test qua, có thể push.

**Quyết định của người viết thiết kế sau builder check (chủ dự án có thể sửa).**
- Migration `V2`: thêm bảng `refresh_token` (chưa có trong `V1`) và `project_link`.
- Ô `chips` của project chỉ chọn trong các skill đã có; tạo skill mới ở trang Skills.
- Thêm kiểu field `number` và `checkbox` cho form profile (`years_of_experience`, `open_to_work`).
- Trang Projects công khai bỏ `rxResource`, thay bằng luồng `valueChanges` → `switchMap` (ô tìm kiếm + chip).
- Biến môi trường: giá trị thật chỉ nằm trong `.env` (đã gitignore). `.env.example` có giá trị mẫu ghi rõ "chỉ dùng ở máy dev" (khoá JWT mẫu, hash BCrypt của một mật khẩu dev) để `cp .env.example .env` rồi chạy được ngay. Backend từ chối khởi động nếu dùng khoá mẫu ngoài profile `dev`. Test tự đặt giá trị riêng lúc chạy.
- README: cập nhật mục trạng thái và API theo đúng giọng văn chủ dự án vừa viết lại; chủ dự án đọc và sửa trước khi push.
- Mọi commit có dòng `Co-Authored-By` ghi nhận Claude.

**Giải thích cho chủ dự án.** Xong mỗi phần, giải thích ngắn bằng tiếng Việt theo dạng câu hỏi phỏng vấn → ý trả lời (request qua những lớp nào, JWT hoạt động ra sao, form dựng từ schema thế nào, vì sao `switchMap`, validator chéo gắn ở đâu).

## 10. Để người dựng tự quyết

- Tên package Java, tên thư viện cụ thể cho i18n runtime, markdown, highlight code, rate limit, icon công nghệ.
- Cách chia component nhỏ trong mỗi trang, thời lượng/kiểu hiệu ứng cụ thể, bảng màu chính xác trong phạm vi mục 7.
- Thứ tự dựng, miễn là sớm có bản chạy được ở máy (trang chủ + dự án + admin dự án) trước khi làm phần còn lại.
