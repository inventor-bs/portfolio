create table refresh_token (
    id         bigint generated always as identity primary key,
    -- Only a hash is stored, so a database leak does not hand out usable sessions.
    token_hash text        not null unique,
    expires_at timestamptz not null,
    revoked_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table project_link (
    id            bigint generated always as identity primary key,
    project_id    bigint      not null references project (id) on delete cascade,
    label         text        not null,
    url           text        not null,
    display_order int         not null default 0,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);

create index project_link_project_id_idx on project_link (project_id);
