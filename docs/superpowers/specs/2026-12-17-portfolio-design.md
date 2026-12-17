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

Phiên bản: chọn Angular mới nhất + Spring Boot 4 thay vì Angular 12 + Boot 2.7 (giống dự án công ty), vì portfolio công khai năm 2026 cần trông hiện đại; phần Angular 12 chủ dự án luyện riêng ở dự án FormForge.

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
- Phong cách gọn, chuyên nghiệp (PrimeNG), cùng chế độ sáng/tối với trang công khai.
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
- Styling: Tailwind CSS cho toàn bộ; PrimeNG cho bảng và form ở admin, dùng chung bảng màu với Tailwind.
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
- Nguồn nội dung ban đầu: `~/Documents/Personal Paper/CV/Nguyen_Hong_Duc_Fullstack_CV_EGP.pdf` (chỉ được mở thư mục `CV/`). Chỉ dùng phần mô tả ở mức như CV. Bản tiếng Việt do người dựng dịch, chủ dự án duyệt lại trong admin.
- PrimeNG: dùng bản Angular major mới nhất mà PrimeNG đã hỗ trợ chính thức tại thời điểm tạo dự án; nếu PrimeNG chưa hỗ trợ major mới nhất thì hạ Angular một major, không bỏ PrimeNG.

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

## 10. Để người dựng tự quyết

- Tên package Java, tên thư viện cụ thể cho i18n runtime, markdown, highlight code, rate limit, icon công nghệ.
- Cách chia component nhỏ trong mỗi trang, thời lượng/kiểu hiệu ứng cụ thể, bảng màu chính xác trong phạm vi mục 7.
- Thứ tự dựng, miễn là sớm có bản chạy được ở máy (trang chủ + dự án + admin dự án) trước khi làm phần còn lại.
