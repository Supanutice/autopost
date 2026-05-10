create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  line_user_id text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.draft_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  status text not null check (status in ('collecting', 'generated', 'confirmed', 'posted', 'failed')),
  ai_caption jsonb null,
  location jsonb null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.draft_images (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.draft_posts(id) on delete cascade,
  line_message_id text not null unique,
  url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.post_logs (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.draft_posts(id) on delete cascade,
  status text not null check (status in ('success', 'failed')),
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  line_event_id text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_users_line_user_id on public.users(line_user_id);
create index if not exists idx_draft_posts_user_status_created_at on public.draft_posts(user_id, status, created_at desc);
create index if not exists idx_draft_images_draft_id on public.draft_images(draft_id);
create index if not exists idx_post_logs_draft_id_created_at on public.post_logs(draft_id, created_at desc);
create index if not exists idx_webhook_events_line_event_id on public.webhook_events(line_event_id);
