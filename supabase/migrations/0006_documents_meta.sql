-- 21.12.2026 (approved by Tzeela): every document records which AI it came from, its own date and a link.
alter table public.niche_documents
  add column if not exists source text not null default '',
  add column if not exists doc_date date not null default current_date,
  add column if not exists url text not null default '';

alter table public.niche_links
  add column if not exists source text not null default '',
  add column if not exists doc_date date not null default current_date;

create index if not exists niche_documents_recent_idx on public.niche_documents (created_at desc);
create index if not exists niche_links_recent_idx on public.niche_links (created_at desc);

-- Every task belongs to exactly one room (Tzeela's rule). The table was empty when this ran.
alter table public.tasks alter column niche_id set not null;
