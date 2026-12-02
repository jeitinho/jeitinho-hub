-- Agenda des répétitions des écoles de samba (Carnaval 2027), tenu par l'agent Carnaval à partir de sources officielles.
create table if not exists public.carnaval_ensaios (
  id uuid primary key default gen_random_uuid(),
  escola text not null,
  grupo text,
  tipo text not null check (tipo in ('quadra','rua','tecnico_sapucai')),
  starts_at timestamptz not null,
  lieu text not null,
  bairro text,
  adresse text,
  prix text,
  source_url text not null,
  verifie_le date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  unique (escola, tipo, starts_at)
);
create index if not exists carnaval_ensaios_starts_idx on public.carnaval_ensaios (starts_at);
alter table public.carnaval_ensaios enable row level security;
drop policy if exists carnaval_ensaios_manage on public.carnaval_ensaios;
create policy carnaval_ensaios_manage on public.carnaval_ensaios for all
  using (public.can_manage(auth.uid())) with check (public.can_manage(auth.uid()));
