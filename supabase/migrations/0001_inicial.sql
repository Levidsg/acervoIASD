-- =====================================================================
-- Linha do Tempo da Igreja — migração inicial
-- Tabelas, funções auxiliares, RLS, buckets do Storage, índices e busca.
-- Rode no SQL Editor do Supabase (ou `supabase db push`).
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;
create extension if not exists unaccent with schema extensions;

-- unaccent imutável (necessário para coluna gerada de busca)
create or replace function public.f_unaccent(texto text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(texto, ''))
$$;

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------

create table if not exists public.perfis (
  id uuid primary key references auth.users on delete cascade,
  nome text,
  email text,
  papel text not null default 'editor' check (papel in ('administrador','editor')),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  slug text unique not null,
  cor text not null default 'lacre'
    check (cor in ('lacre','sepia-cafe','verde-oxidado','tinta-ferro','tinta-desbotada')),
  ordem int not null default 0
);

create table if not exists public.midias (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('imagem','video','documento','audio','video_externo')),
  titulo text not null,
  descricao text,
  texto_alternativo text,
  data_original date,
  creditos text,
  tipo_documento text,                    -- ata, carta, boletim, registro…
  bucket text,                            -- midias-publicas | documentos
  caminho_storage text,                   -- null quando for vídeo externo
  url_externa text,
  miniatura_caminho text,                 -- WebP 400px (ou capa do PDF / quadro do vídeo)
  miniatura_grande_caminho text,          -- WebP 1200px
  legenda_caminho text,                   -- .vtt para vídeos
  mime_type text,
  tamanho_bytes bigint,
  largura int,
  altura int,
  paginas int,
  duracao_segundos int,
  exemplo boolean not null default false, -- dados de exemplo (seed)
  excluido_em timestamptz,                -- lixeira
  enviado_por uuid references auth.users on delete set null,
  criado_em timestamptz not null default now(),
  busca tsvector generated always as (
    to_tsvector('portuguese',
      public.f_unaccent(coalesce(titulo,'') || ' ' || coalesce(descricao,'') || ' ' || coalesce(creditos,'')))
  ) stored
);

create table if not exists public.eventos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  slug text unique not null,
  data_inicio date not null,
  precisao_data text not null default 'dia' check (precisao_data in ('dia','mes','ano','aproximada')),
  resumo text,
  conteudo jsonb,                         -- documento do Tiptap
  conteudo_texto text,                    -- texto puro extraído do Tiptap (para busca)
  capa_midia_id uuid references public.midias on delete set null,
  status text not null default 'rascunho' check (status in ('rascunho','publicado')),
  exemplo boolean not null default false,
  criado_por uuid references auth.users on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  busca tsvector generated always as (
    setweight(to_tsvector('portuguese', public.f_unaccent(coalesce(titulo,''))), 'A') ||
    setweight(to_tsvector('portuguese', public.f_unaccent(coalesce(resumo,''))), 'B') ||
    setweight(to_tsvector('portuguese', public.f_unaccent(coalesce(conteudo_texto,''))), 'C')
  ) stored
);

create table if not exists public.evento_categorias (
  evento_id uuid references public.eventos on delete cascade,
  categoria_id uuid references public.categorias on delete cascade,
  primary key (evento_id, categoria_id)
);

create table if not exists public.evento_midias (
  evento_id uuid references public.eventos on delete cascade,
  midia_id uuid references public.midias on delete cascade,
  ordem int not null default 0,
  primary key (evento_id, midia_id)
);

create table if not exists public.contribuicoes (
  id uuid primary key default gen_random_uuid(),
  nome_remetente text,
  email_remetente text,
  telefone_remetente text,
  relato text,
  arquivos text[] not null default '{}',  -- caminhos no bucket privado "contribuicoes"
  status text not null default 'pendente' check (status in ('pendente','aprovada','recusada')),
  revisado_por uuid references auth.users on delete set null,
  revisado_em timestamptz,
  criado_em timestamptz not null default now()
);

create table if not exists public.registro_alteracoes (
  id bigserial primary key,
  usuario_id uuid references auth.users on delete set null,
  acao text,
  entidade text,
  entidade_id uuid,
  descricao text,
  criado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Índices
-- ---------------------------------------------------------------------
create index if not exists eventos_data_inicio_idx on public.eventos (data_inicio);
create index if not exists eventos_status_idx on public.eventos (status);
create index if not exists eventos_busca_idx on public.eventos using gin (busca);
create index if not exists midias_tipo_idx on public.midias (tipo);
create index if not exists midias_excluido_idx on public.midias (excluido_em);
create index if not exists midias_busca_idx on public.midias using gin (busca);
create index if not exists evento_midias_midia_idx on public.evento_midias (midia_id);
create index if not exists evento_categorias_categoria_idx on public.evento_categorias (categoria_id);
create index if not exists contribuicoes_status_idx on public.contribuicoes (status);
create index if not exists registro_alteracoes_criado_idx on public.registro_alteracoes (criado_em desc);

-- ---------------------------------------------------------------------
-- Funções auxiliares de papel (security definer evita recursão de RLS)
-- ---------------------------------------------------------------------
create or replace function public.eh_membro()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.perfis where id = auth.uid() and ativo)
$$;

create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.perfis where id = auth.uid() and ativo and papel = 'administrador')
$$;

grant execute on function public.eh_membro() to anon, authenticated;
grant execute on function public.eh_admin() to anon, authenticated;
grant execute on function public.f_unaccent(text) to anon, authenticated;

-- Mídia visível ao público: não excluída e vinculada a evento publicado
create or replace function public.midia_publica(p_midia uuid)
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
  )
$$;
grant execute on function public.midia_publica(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Gatilhos: atualizado_em e registro de alterações
-- ---------------------------------------------------------------------
create or replace function public.tocar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

drop trigger if exists eventos_atualizado_em on public.eventos;
create trigger eventos_atualizado_em
  before update on public.eventos
  for each row execute function public.tocar_atualizado_em();

create or replace function public.registrar_alteracao()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reg jsonb;
  v_acao text;
  v_desc text;
begin
  if auth.uid() is null then
    return coalesce(new, old); -- seeds e scripts não geram registro
  end if;

  if tg_op = 'DELETE' then v_reg := to_jsonb(old); else v_reg := to_jsonb(new); end if;

  v_acao := case tg_op when 'INSERT' then 'criou' when 'UPDATE' then 'editou' else 'excluiu' end;
  if tg_op = 'UPDATE' and tg_table_name = 'midias' then
    if (old.excluido_em is null and new.excluido_em is not null) then v_acao := 'moveu para a lixeira'; end if;
    if (old.excluido_em is not null and new.excluido_em is null) then v_acao := 'restaurou'; end if;
  end if;
  if tg_op = 'UPDATE' and tg_table_name = 'eventos' then
    if (old.status <> new.status and new.status = 'publicado') then v_acao := 'publicou'; end if;
    if (old.status <> new.status and new.status = 'rascunho') then v_acao := 'despublicou'; end if;
  end if;

  v_desc := coalesce(v_reg->>'titulo', v_reg->>'nome', v_reg->>'nome_remetente');

  -- Evita encher o registro com salvamentos automáticos: agrupa edições do
  -- mesmo usuário no mesmo item em janelas de 10 minutos.
  if v_acao = 'editou' and exists (
    select 1 from public.registro_alteracoes r
    where r.usuario_id = auth.uid() and r.entidade_id = (v_reg->>'id')::uuid
      and r.acao = 'editou' and r.criado_em > now() - interval '10 minutes'
  ) then
    return coalesce(new, old);
  end if;

  insert into public.registro_alteracoes (usuario_id, acao, entidade, entidade_id, descricao)
  values (auth.uid(), v_acao, tg_table_name, (v_reg->>'id')::uuid, v_desc);

  return coalesce(new, old);
end;
$$;

drop trigger if exists eventos_registro on public.eventos;
create trigger eventos_registro after insert or update or delete on public.eventos
  for each row execute function public.registrar_alteracao();
drop trigger if exists midias_registro on public.midias;
create trigger midias_registro after insert or update or delete on public.midias
  for each row execute function public.registrar_alteracao();
drop trigger if exists categorias_registro on public.categorias;
create trigger categorias_registro after insert or update or delete on public.categorias
  for each row execute function public.registrar_alteracao();
drop trigger if exists contribuicoes_registro on public.contribuicoes;
create trigger contribuicoes_registro after update on public.contribuicoes
  for each row execute function public.registrar_alteracao();

-- ---------------------------------------------------------------------
-- Busca (respeita RLS: security invoker)
-- ---------------------------------------------------------------------
create or replace function public.buscar_eventos(termo text)
returns setof public.eventos
language sql
stable
security invoker
set search_path = ''
as $$
  with q as (
    select websearch_to_tsquery('portuguese', public.f_unaccent(termo)) as tsq,
           '%' || public.f_unaccent(lower(termo)) || '%' as padrao
  )
  select e.*
  from public.eventos e, q
  where e.busca @@ q.tsq
     or public.f_unaccent(lower(e.titulo)) like q.padrao
     or exists (
       select 1 from public.evento_midias em
       join public.midias m on m.id = em.midia_id
       where em.evento_id = e.id and m.excluido_em is null and m.busca @@ q.tsq
     )
  order by e.data_inicio
$$;
grant execute on function public.buscar_eventos(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Permissões de tabela (RLS restringe as linhas)
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.categorias, public.eventos, public.evento_categorias,
  public.midias, public.evento_midias to anon;
grant insert on public.contribuicoes to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.perfis enable row level security;
alter table public.categorias enable row level security;
alter table public.eventos enable row level security;
alter table public.evento_categorias enable row level security;
alter table public.midias enable row level security;
alter table public.evento_midias enable row level security;
alter table public.contribuicoes enable row level security;
alter table public.registro_alteracoes enable row level security;

-- perfis
drop policy if exists "perfis: membros leem" on public.perfis;
create policy "perfis: membros leem" on public.perfis
  for select to authenticated using (id = (select auth.uid()) or (select public.eh_membro()));
drop policy if exists "perfis: admin insere" on public.perfis;
create policy "perfis: admin insere" on public.perfis
  for insert to authenticated with check ((select public.eh_admin()));
drop policy if exists "perfis: admin edita" on public.perfis;
create policy "perfis: admin edita" on public.perfis
  for update to authenticated using ((select public.eh_admin())) with check ((select public.eh_admin()));
drop policy if exists "perfis: membro edita o próprio nome" on public.perfis;
create policy "perfis: membro edita o próprio nome" on public.perfis
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Só administradores mudam papel ou ativam/desativam acesso
create or replace function public.proteger_papel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.eh_admin()
     and (new.papel is distinct from old.papel or new.ativo is distinct from old.ativo) then
    raise exception 'Apenas administradores podem alterar papel ou acesso.';
  end if;
  return new;
end;
$$;
drop trigger if exists perfis_proteger_papel on public.perfis;
create trigger perfis_proteger_papel before update on public.perfis
  for each row execute function public.proteger_papel();

drop policy if exists "perfis: admin exclui" on public.perfis;
create policy "perfis: admin exclui" on public.perfis
  for delete to authenticated using ((select public.eh_admin()));

-- categorias
drop policy if exists "categorias: todos leem" on public.categorias;
create policy "categorias: todos leem" on public.categorias
  for select to anon, authenticated using (true);
drop policy if exists "categorias: membros criam" on public.categorias;
create policy "categorias: membros criam" on public.categorias
  for insert to authenticated with check ((select public.eh_membro()));
drop policy if exists "categorias: membros editam" on public.categorias;
create policy "categorias: membros editam" on public.categorias
  for update to authenticated using ((select public.eh_membro())) with check ((select public.eh_membro()));
drop policy if exists "categorias: admin exclui" on public.categorias;
create policy "categorias: admin exclui" on public.categorias
  for delete to authenticated using ((select public.eh_admin()));

-- eventos
drop policy if exists "eventos: público lê publicados" on public.eventos;
create policy "eventos: público lê publicados" on public.eventos
  for select to anon, authenticated using (status = 'publicado' or (select public.eh_membro()));
drop policy if exists "eventos: membros criam" on public.eventos;
create policy "eventos: membros criam" on public.eventos
  for insert to authenticated with check ((select public.eh_membro()));
drop policy if exists "eventos: membros editam" on public.eventos;
create policy "eventos: membros editam" on public.eventos
  for update to authenticated using ((select public.eh_membro())) with check ((select public.eh_membro()));
drop policy if exists "eventos: admin exclui" on public.eventos;
create policy "eventos: admin exclui" on public.eventos
  for delete to authenticated using ((select public.eh_admin()));

-- evento_categorias
drop policy if exists "evento_categorias: leitura" on public.evento_categorias;
create policy "evento_categorias: leitura" on public.evento_categorias
  for select to anon, authenticated using (
    (select public.eh_membro())
    or exists (select 1 from public.eventos e where e.id = evento_id and e.status = 'publicado')
  );
drop policy if exists "evento_categorias: membros gerenciam" on public.evento_categorias;
create policy "evento_categorias: membros gerenciam" on public.evento_categorias
  for all to authenticated using ((select public.eh_membro())) with check ((select public.eh_membro()));

-- midias
drop policy if exists "midias: leitura" on public.midias;
create policy "midias: leitura" on public.midias
  for select to anon, authenticated using ((select public.eh_membro()) or public.midia_publica(id));
drop policy if exists "midias: membros criam" on public.midias;
create policy "midias: membros criam" on public.midias
  for insert to authenticated with check ((select public.eh_membro()));
drop policy if exists "midias: membros editam" on public.midias;
create policy "midias: membros editam" on public.midias
  for update to authenticated using ((select public.eh_membro())) with check ((select public.eh_membro()));
drop policy if exists "midias: admin exclui definitivamente" on public.midias;
create policy "midias: admin exclui definitivamente" on public.midias
  for delete to authenticated using ((select public.eh_admin()));

-- evento_midias
drop policy if exists "evento_midias: leitura" on public.evento_midias;
create policy "evento_midias: leitura" on public.evento_midias
  for select to anon, authenticated using (
    (select public.eh_membro())
    or exists (select 1 from public.eventos e where e.id = evento_id and e.status = 'publicado')
  );
drop policy if exists "evento_midias: membros gerenciam" on public.evento_midias;
create policy "evento_midias: membros gerenciam" on public.evento_midias
  for all to authenticated using ((select public.eh_membro())) with check ((select public.eh_membro()));

-- contribuicoes
drop policy if exists "contribuicoes: público envia" on public.contribuicoes;
create policy "contribuicoes: público envia" on public.contribuicoes
  for insert to anon, authenticated with check (status = 'pendente' and revisado_por is null);
drop policy if exists "contribuicoes: membros leem" on public.contribuicoes;
create policy "contribuicoes: membros leem" on public.contribuicoes
  for select to authenticated using ((select public.eh_membro()));
drop policy if exists "contribuicoes: membros revisam" on public.contribuicoes;
create policy "contribuicoes: membros revisam" on public.contribuicoes
  for update to authenticated using ((select public.eh_membro())) with check ((select public.eh_membro()));
drop policy if exists "contribuicoes: admin exclui" on public.contribuicoes;
create policy "contribuicoes: admin exclui" on public.contribuicoes
  for delete to authenticated using ((select public.eh_admin()));

-- registro_alteracoes (inserção só pelo gatilho security definer)
drop policy if exists "registro: membros leem" on public.registro_alteracoes;
create policy "registro: membros leem" on public.registro_alteracoes
  for select to authenticated using ((select public.eh_membro()));

-- ---------------------------------------------------------------------
-- Storage: buckets e políticas
-- ---------------------------------------------------------------------
-- Obs.: no plano gratuito o limite global de upload do Supabase é 50 MB.
-- Para vídeos de até 500 MB, aumente em Project Settings → Storage.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('midias-publicas', 'midias-publicas', true, 524288000, array[
    'image/jpeg','image/png','image/webp',
    'video/mp4','video/quicktime','video/webm',
    'audio/mpeg','audio/mp4','audio/x-m4a','audio/m4a','audio/wav','audio/x-wav','audio/wave',
    'text/vtt'
  ]),
  ('documentos', 'documentos', true, 52428800, array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.oasis.opendocument.text'
  ]),
  ('contribuicoes', 'contribuicoes', false, 52428800, null)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "storage: membros leem" on storage.objects;
create policy "storage: membros leem" on storage.objects
  for select to authenticated
  using (bucket_id in ('midias-publicas','documentos','contribuicoes') and (select public.eh_membro()));

drop policy if exists "storage: membros enviam" on storage.objects;
create policy "storage: membros enviam" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('midias-publicas','documentos') and (select public.eh_membro()));

drop policy if exists "storage: membros atualizam" on storage.objects;
create policy "storage: membros atualizam" on storage.objects
  for update to authenticated
  using (bucket_id in ('midias-publicas','documentos') and (select public.eh_membro()))
  with check (bucket_id in ('midias-publicas','documentos') and (select public.eh_membro()));

drop policy if exists "storage: admin exclui" on storage.objects;
create policy "storage: admin exclui" on storage.objects
  for delete to authenticated
  using (bucket_id in ('midias-publicas','documentos','contribuicoes') and (select public.eh_admin()));

drop policy if exists "storage: público envia contribuições" on storage.objects;
create policy "storage: público envia contribuições" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'contribuicoes');

-- ---------------------------------------------------------------------
-- Lixeira: esvaziamento automático após 30 dias (opcional — requer pg_cron)
-- Ative a extensão pg_cron em Database → Extensions e rode:
--
--   select cron.schedule('esvaziar-lixeira', '17 3 * * *',
--     $$ delete from public.midias where excluido_em < now() - interval '30 days' $$);
--
-- (Os arquivos no Storage desses itens podem ser removidos pelo botão
--  "Esvaziar lixeira" no painel, que apaga registro e arquivos juntos.)
-- ---------------------------------------------------------------------
