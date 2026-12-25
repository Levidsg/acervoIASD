-- =====================================================================
-- Memórias da congregação
--   • pessoas e marcações nas fotos ("Eu estava lá")
--   • perguntas sobre fotos e respostas do público (via contribuições)
--   • depoimentos em áudio (narrador e transcrição)
--   • antes e depois (foto atual do mesmo lugar)
--   • busca também na transcrição e na pergunta
-- =====================================================================

-- ---------------------------------------------------------------------
-- Pessoas
-- ---------------------------------------------------------------------
create table if not exists public.pessoas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  slug text unique not null,
  descricao text,
  exemplo boolean not null default false,
  criado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Mídias: pergunta, depoimento, antes e depois
-- ---------------------------------------------------------------------
alter table public.midias add column if not exists pergunta text;
alter table public.midias add column if not exists depoimento boolean not null default false;
alter table public.midias add column if not exists narrador text;
alter table public.midias add column if not exists narrador_pessoa_id uuid references public.pessoas on delete set null;
alter table public.midias add column if not exists transcricao text;
alter table public.midias add column if not exists foto_atual_id uuid references public.midias on delete set null;
create index if not exists midias_narrador_pessoa_idx on public.midias (narrador_pessoa_id);
create index if not exists midias_foto_atual_idx on public.midias (foto_atual_id);

-- a busca passa a ler também a transcrição dos depoimentos e o narrador
drop index if exists public.midias_busca_idx;
alter table public.midias drop column if exists busca;
alter table public.midias add column busca tsvector generated always as (
  to_tsvector('portuguese',
    public.f_unaccent(coalesce(titulo,'') || ' ' || coalesce(descricao,'') || ' ' || coalesce(creditos,'')
      || ' ' || coalesce(narrador,'') || ' ' || coalesce(transcricao,'')))
) stored;
create index if not exists midias_busca_idx on public.midias using gin (busca);

-- ---------------------------------------------------------------------
-- Marcações ("Eu estava lá")
-- ---------------------------------------------------------------------
create table if not exists public.marcacoes (
  id uuid primary key default gen_random_uuid(),
  midia_id uuid not null references public.midias on delete cascade,
  pessoa_id uuid references public.pessoas on delete cascade,
  nome_informado text not null,
  relacao text not null default 'conheco' check (relacao in ('sou-eu','conheco')),
  x real check (x is null or (x >= 0 and x <= 100)),
  y real check (y is null or (y >= 0 and y <= 100)),
  nome_remetente text,
  contato_remetente text,
  status text not null default 'pendente' check (status in ('pendente','aprovada','recusada')),
  exemplo boolean not null default false,
  revisado_por uuid references auth.users on delete set null,
  revisado_em timestamptz,
  criado_em timestamptz not null default now()
);
create index if not exists marcacoes_midia_idx on public.marcacoes (midia_id);
create index if not exists marcacoes_pessoa_idx on public.marcacoes (pessoa_id);
create index if not exists marcacoes_status_idx on public.marcacoes (status);
create index if not exists marcacoes_revisado_por_idx on public.marcacoes (revisado_por);

-- ---------------------------------------------------------------------
-- Contribuições: respostas sobre uma foto e depoimentos gravados
-- ---------------------------------------------------------------------
alter table public.contribuicoes add column if not exists tipo text not null default 'envio'
  check (tipo in ('envio','resposta','depoimento'));
alter table public.contribuicoes add column if not exists midia_id uuid references public.midias on delete set null;
create index if not exists contribuicoes_midia_idx on public.contribuicoes (midia_id);

-- ---------------------------------------------------------------------
-- Visibilidade: a foto atual de um "antes e depois" é pública quando a
-- foto antiga é pública, mesmo sem estar ligada a um acontecimento.
-- ---------------------------------------------------------------------
create or replace function privado.midia_publica(p_midia uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.evento_midias em
    join public.eventos e on e.id = em.evento_id
    join public.midias m on m.id = em.midia_id
    where em.midia_id = p_midia and e.status = 'publicado' and m.excluido_em is null
  ) or exists (
    select 1
    from public.midias antiga
    join public.evento_midias em on em.midia_id = antiga.id
    join public.eventos e on e.id = em.evento_id
    join public.midias atual on atual.id = antiga.foto_atual_id
    where antiga.foto_atual_id = p_midia and antiga.excluido_em is null
      and atual.excluido_em is null and e.status = 'publicado'
  )
$$;

-- ---------------------------------------------------------------------
-- Gatilhos de registro
-- ---------------------------------------------------------------------
drop trigger if exists pessoas_registro on public.pessoas;
create trigger pessoas_registro after insert or update or delete on public.pessoas
  for each row execute function public.registrar_alteracao();
drop trigger if exists marcacoes_registro on public.marcacoes;
create trigger marcacoes_registro after update on public.marcacoes
  for each row execute function public.registrar_alteracao();

-- ---------------------------------------------------------------------
-- Permissões e RLS
-- ---------------------------------------------------------------------
-- parte do zero: não depende dos privilégios padrão do projeto
revoke all on public.pessoas, public.marcacoes from anon, authenticated;
grant select on public.pessoas to anon;
-- o público lê só as colunas sem dados de contato
grant select (id, midia_id, pessoa_id, x, y, status, criado_em) on public.marcacoes to anon;
grant insert (midia_id, nome_informado, relacao, x, y, nome_remetente, contato_remetente) on public.marcacoes to anon;
grant select, insert, update, delete on public.pessoas, public.marcacoes to authenticated, service_role;

alter table public.pessoas enable row level security;
alter table public.marcacoes enable row level security;

drop policy if exists "pessoas: todos leem" on public.pessoas;
create policy "pessoas: todos leem" on public.pessoas
  for select to anon, authenticated using (true);
drop policy if exists "pessoas: membros criam" on public.pessoas;
create policy "pessoas: membros criam" on public.pessoas
  for insert to authenticated with check ((select privado.eh_membro()));
drop policy if exists "pessoas: membros editam" on public.pessoas;
create policy "pessoas: membros editam" on public.pessoas
  for update to authenticated using ((select privado.eh_membro())) with check ((select privado.eh_membro()));
drop policy if exists "pessoas: admin exclui" on public.pessoas;
create policy "pessoas: admin exclui" on public.pessoas
  for delete to authenticated using ((select privado.eh_admin()));

drop policy if exists "marcacoes: leitura" on public.marcacoes;
create policy "marcacoes: leitura" on public.marcacoes
  for select to anon, authenticated using (
    (select privado.eh_membro())
    or (status = 'aprovada' and pessoa_id is not null and privado.midia_publica(midia_id))
  );
drop policy if exists "marcacoes: público envia" on public.marcacoes;
create policy "marcacoes: público envia" on public.marcacoes
  for insert to anon, authenticated with check (
    status = 'pendente' and pessoa_id is null and revisado_por is null and privado.midia_publica(midia_id)
  );
drop policy if exists "marcacoes: membros revisam" on public.marcacoes;
create policy "marcacoes: membros revisam" on public.marcacoes
  for update to authenticated using ((select privado.eh_membro())) with check ((select privado.eh_membro()));
drop policy if exists "marcacoes: membros removem" on public.marcacoes;
create policy "marcacoes: membros removem" on public.marcacoes
  for delete to authenticated using ((select privado.eh_membro()));

-- o público só envia contribuições novas, de qualquer tipo
drop policy if exists "contribuicoes: público envia" on public.contribuicoes;
create policy "contribuicoes: público envia" on public.contribuicoes
  for insert to anon, authenticated with check (
    status = 'pendente' and revisado_por is null
    and (midia_id is null or privado.midia_publica(midia_id))
  );

-- ---------------------------------------------------------------------
-- Storage: depoimentos gravados no navegador (webm/ogg) também entram
-- ---------------------------------------------------------------------
update storage.buckets
set allowed_mime_types = array[
  'image/jpeg','image/png','image/webp',
  'video/mp4','video/quicktime','video/webm',
  'audio/mpeg','audio/mp4','audio/x-m4a','audio/m4a','audio/wav','audio/x-wav','audio/wave',
  'audio/webm','audio/ogg',
  'text/vtt'
]
where id = 'midias-publicas';
