-- Dev-only seed. Company projects are described only at the level already public in the CV.

insert into profile (full_name, headline_en, headline_vi, bio_en, bio_vi, location, open_to_work,
                     now_learning_en, now_learning_vi, email, github_url, linkedin_url, years_of_experience)
values ('Nguyen Hong Duc',
        'Fullstack developer who cares about frontend craft.',
        'Lập trình viên fullstack, chú trọng chất lượng frontend.',
        'I build enterprise web apps with TypeScript, React and RxJS: multi-step forms, editable data tables and approval workflows. On the backend I work with Python (FastAPI) and I am deepening my Java and Spring Boot by building this site end to end.',
        'Tôi xây dựng ứng dụng web doanh nghiệp bằng TypeScript, React và RxJS: form nhiều bước, bảng dữ liệu chỉnh sửa được và luồng phê duyệt. Phía backend tôi dùng Python (FastAPI) và đang học sâu hơn Java, Spring Boot bằng việc tự dựng trang này từ đầu đến cuối.',
        'Hà Nội', true,
        'Angular and Spring Boot, by building this portfolio.',
        'Angular và Spring Boot, thông qua việc dựng portfolio này.',
        'hongduc6701@gmail.com',
        'https://github.com/inventor-bs',
        'https://linkedin.com/in/ducnguyen-6701-bs',
        2.5);

insert into skill (name, category, icon_key, display_order) values
    ('TypeScript', 'FRONTEND', 'typescript', 1),
    ('React', 'FRONTEND', 'react', 2),
    ('Angular', 'FRONTEND', 'angular', 3),
    ('RxJS', 'FRONTEND', 'rxjs', 4),
    ('Tailwind CSS', 'FRONTEND', 'tailwindcss', 5),
    ('Java', 'BACKEND', 'java', 6),
    ('Spring Boot', 'BACKEND', 'spring', 7),
    ('Python', 'BACKEND', 'python', 8),
    ('FastAPI', 'BACKEND', 'fastapi', 9),
    ('PostgreSQL', 'DATABASE', 'postgresql', 10),
    ('MySQL', 'DATABASE', 'mysql', 11),
    ('Docker', 'TOOLS', 'docker', 12),
    ('Git', 'TOOLS', 'git', 13);

insert into project (slug, title_en, title_vi, summary_en, summary_vi, content_en, content_vi,
                     repo_url, kind, featured, status, started_on, display_order) values
    ('portfolio',
     'This portfolio',
     'Portfolio này',
     'A bilingual-ready portfolio: Angular frontend, Spring Boot API, PostgreSQL.',
     'Portfolio sẵn sàng song ngữ: frontend Angular, API Spring Boot, PostgreSQL.',
     E'## What it is\nThe site you are looking at. Content is served by a Spring Boot REST API backed by PostgreSQL; the Angular frontend renders it as a bento-style layout.\n\n## Highlights\n- Feature-based packages in the backend, Flyway-managed schema.\n- Localized fields stored per language with a fallback.\n- Dark and light themes that respect the system preference.',
     E'## Đây là gì\nChính trang bạn đang xem. Nội dung do REST API Spring Boot cung cấp từ PostgreSQL; frontend Angular hiển thị theo bố cục bento.\n\n## Điểm nhấn\n- Backend chia package theo tính năng, schema do Flyway quản lý.\n- Văn bản lưu theo từng ngôn ngữ, có cơ chế dự phòng.\n- Giao diện tối/sáng theo cài đặt hệ thống.',
     'https://github.com/inventor-bs/portfolio',
     'PERSONAL', true, 'PUBLISHED', date '2026-12-17', 1),
    ('energy-ops',
     'Energy OPS',
     'Energy OPS',
     'Power-grid operations decision-support platform (R&D), operation-ticket module across the stack.',
     'Nền tảng hỗ trợ ra quyết định vận hành lưới điện (R&D), phụ trách module phiếu thao tác ở cả hai phía.',
     E'Operation-ticket (switching order) module: list/detail screens, a multi-step authoring wizard, and execution and approval screens in React with RTK Query, backed by a FastAPI service with pytest tests. Vietnamese, English and Japanese localization on both sides.',
     E'Module phiếu thao tác: màn hình danh sách/chi tiết, wizard soạn nhiều bước, màn hình thực hiện và phê duyệt bằng React với RTK Query, backend FastAPI có kiểm thử pytest. Đa ngôn ngữ Việt, Anh, Nhật ở cả hai phía.',
     null, 'WORK', false, 'PUBLISHED', date '2026-06-01', 2),
    ('procuva',
     'Procuva',
     'Procuva',
     'Banking procurement system; 20-30 business screens in a 50+ person team.',
     'Hệ thống mua sắm ngân hàng; 20-30 màn hình nghiệp vụ trong đội hơn 50 người.',
     E'List, detail and edit screens with search, filter, pagination and permission-based UI. Editable data tables with category grouping, totals and import/export. Currency rules for VND and foreign currencies using string-based number handling to avoid JavaScript precision issues.',
     E'Màn hình danh sách, chi tiết, chỉnh sửa có tìm kiếm, lọc, phân trang và giao diện theo quyền. Bảng dữ liệu chỉnh sửa được có nhóm theo danh mục, tổng và nhập/xuất. Quy tắc tiền tệ VND và ngoại tệ, xử lý số bằng chuỗi để tránh sai số của JavaScript.',
     null, 'WORK', false, 'PUBLISHED', null, 3),
    ('archive-nex',
     'Archive Nex',
     'Archive Nex',
     'Digital document archive system; around 30 screens and 50 API integrations.',
     'Hệ thống lưu trữ tài liệu số; khoảng 30 màn hình và 50 API tích hợp.',
     E'List tables, detail and edit screens, form modals and multi-level tree select. Upload/download and search/filter workflows on ElasticSearch-backed APIs, with navigation driven by backend-provided permissions.',
     E'Bảng danh sách, màn hình chi tiết và chỉnh sửa, modal form, chọn dạng cây nhiều cấp. Luồng tải lên/tải xuống và tìm kiếm/lọc trên API dùng ElasticSearch, điều hướng theo quyền do backend cung cấp.',
     null, 'WORK', false, 'PUBLISHED', null, 4),
    ('vertzero',
     'VertZero',
     'VertZero',
     'Greenhouse gas emission management system; emission data input screens and large-table performance.',
     'Hệ thống quản lý phát thải khí nhà kính; màn hình nhập dữ liệu phát thải và tối ưu bảng lớn.',
     E'Form and table UIs for emission data input with real-time calculation display. Virtualization for large tables inside modals to reduce lag, plus permission, approval workflow and Excel export flows.',
     E'Giao diện form và bảng nhập dữ liệu phát thải, hiển thị kết quả tính toán theo thời gian thực. Áp dụng virtualization cho bảng lớn trong modal để giảm giật, cùng luồng phân quyền, phê duyệt và xuất Excel.',
     null, 'WORK', false, 'PUBLISHED', null, 5),
    ('draft-sample',
     'Draft sample',
     'Bản nháp mẫu',
     'Unpublished project used to verify that drafts never leak.',
     'Dự án chưa xuất bản, dùng để kiểm tra bản nháp không bị lộ.',
     'Draft content.',
     null,
     null, 'PERSONAL', false, 'DRAFT', null, 99);

insert into project_skill (project_id, skill_id)
select p.id, s.id from project p join skill s on
    (p.slug = 'portfolio' and s.name in ('Angular', 'TypeScript', 'Tailwind CSS', 'Java', 'Spring Boot', 'PostgreSQL', 'Docker'))
 or (p.slug = 'energy-ops' and s.name in ('React', 'TypeScript', 'Python', 'FastAPI'))
 or (p.slug = 'procuva' and s.name in ('React', 'TypeScript', 'RxJS'))
 or (p.slug = 'archive-nex' and s.name in ('React', 'TypeScript'))
 or (p.slug = 'vertzero' and s.name in ('React', 'TypeScript'));
