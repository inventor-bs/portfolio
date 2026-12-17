-- Localized text is stored as <name>_en (required) and <name>_vi (optional, falls back to en in the API).

create table profile (
    id                  bigint primary key default 1 check (id = 1), -- single-row table
    full_name           text         not null,
    headline_en         text         not null,
    headline_vi         text,
    bio_en              text         not null,
    bio_vi              text,
    location            text,
    open_to_work        boolean      not null default false,
    now_learning_en     text,
    now_learning_vi     text,
    email               text,
    github_url          text,
    linkedin_url        text,
    avatar_url          text,
    cv_url              text,
    years_of_experience numeric(3, 1),
    created_at          timestamptz  not null default now(),
    updated_at          timestamptz  not null default now()
);

create table skill (
    id            bigint generated always as identity primary key,
    name          text        not null unique,
    category      text        not null check (category in ('FRONTEND', 'BACKEND', 'DATABASE', 'TOOLS')),
    icon_key      text,
    display_order int         not null default 0,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);

create table project (
    id              bigint generated always as identity primary key,
    slug            text        not null unique,
    title_en        text        not null,
    title_vi        text,
    summary_en      text        not null,
    summary_vi      text,
    content_en      text        not null default '',
    content_vi      text,
    cover_image_url text,
    repo_url        text,
    live_url        text,
    kind            text        not null check (kind in ('WORK', 'PERSONAL')),
    featured        boolean     not null default false,
    status          text        not null check (status in ('DRAFT', 'PUBLISHED')),
    started_on      date,
    ended_on        date,
    display_order   int         not null default 0,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

create table project_skill (
    project_id bigint not null references project (id) on delete cascade,
    skill_id   bigint not null references skill (id) on delete cascade,
    primary key (project_id, skill_id)
);

create index project_skill_skill_id_idx on project_skill (skill_id);
