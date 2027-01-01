create table if not exists public.playlist_cache (
  playlist_id text primary key,
  schema_version integer not null default 2,
  roadmap jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.playlist_cache enable row level security;
