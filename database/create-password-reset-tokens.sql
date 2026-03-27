-- Password reset token table for custom users auth flow
-- Run this in Supabase SQL editor if the table does not exist.

create table if not exists public.password_reset_tokens (
  id bigserial primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  used boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_password_reset_tokens_token
  on public.password_reset_tokens(token);

create index if not exists idx_password_reset_tokens_user_id
  on public.password_reset_tokens(user_id);

create index if not exists idx_password_reset_tokens_expires_at
  on public.password_reset_tokens(expires_at);
