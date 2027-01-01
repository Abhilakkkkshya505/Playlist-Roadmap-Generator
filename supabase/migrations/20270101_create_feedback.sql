-- Create feedback table with private RLS (accessed only by FastAPI backend via service_role key)
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  rating integer not null check (rating >= 1 and rating <= 5),
  message text not null check (char_length(message) >= 5 and char_length(message) <= 1000),
  display_name text check (display_name is null or char_length(display_name) <= 80),
  email text check (email is null or char_length(email) <= 254),
  allow_public boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists feedback_public_approved_idx
  on public.feedback (status, allow_public, created_at desc);

-- Enable Row-Level Security with NO public policies (deny all anon/authenticated access)
alter table public.feedback enable row level security;
