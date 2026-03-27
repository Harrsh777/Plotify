-- Adds custom ordering support for homes listing.
-- Run this once in Supabase SQL editor.

alter table public.homes
add column if not exists display_order integer;

-- Seed empty values so existing records get a stable order.
with ordered as (
  select id, row_number() over (order by created_at desc) as rn
  from public.homes
)
update public.homes h
set display_order = o.rn
from ordered o
where h.id = o.id
  and h.display_order is null;

create index if not exists idx_homes_display_order
  on public.homes(display_order);
