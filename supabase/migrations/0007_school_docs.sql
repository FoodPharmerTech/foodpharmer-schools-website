-- School documents (PRD D31): files Food Pharmer's team uploads into three
-- folders. Schools can download them once their Teacher's Training Session
-- is done. Files live in a private storage bucket; downloads go through the
-- server, which checks access and hands out a short-lived link.
insert into storage.buckets (id, name, public, file_size_limit)
values ('school-docs', 'school-docs', false, 52428800)
on conflict (id) do nothing;

create table public.school_docs (
  id uuid primary key default gen_random_uuid(),
  folder text not null check (folder in ('guidebook', 'worksheets', 'mission')),
  title text not null,
  file_path text not null unique,
  file_name text not null,
  size_bytes bigint not null default 0,
  mime text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index school_docs_folder_idx on public.school_docs (folder, created_at);
alter table public.school_docs enable row level security;
grant all on public.school_docs to service_role;
