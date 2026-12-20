-- =====================================================================
-- Ajustes apontados pelos advisors do Supabase (segurança e desempenho)
-- =====================================================================

-- 1) Funções SECURITY DEFINER usadas só dentro das políticas vão para um
--    schema que a API REST não expõe (não dá mais para chamar via /rpc).
create schema if not exists privado;
grant usage on schema privado to anon, authenticated;

alter function public.eh_membro() set schema privado;
alter function public.eh_admin() set schema privado;
alter function public.midia_publica(uuid) set schema privado;
-- As políticas guardam a referência pelo OID, então continuam valendo.

-- O corpo de proteger_papel cita a função pelo nome: atualiza.
create or replace function public.proteger_papel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and not privado.eh_admin()
     and (new.papel is distinct from old.papel or new.ativo is distinct from old.ativo) then
    raise exception 'Apenas administradores podem alterar papel ou acesso.';
  end if;
  return new;
end;
$$;

-- 2) Funções de gatilho não devem ser chamáveis pela API.
revoke execute on function public.proteger_papel() from public, anon, authenticated;
revoke execute on function public.registrar_alteracao() from public, anon, authenticated;
revoke execute on function public.tocar_atualizado_em() from public, anon, authenticated;

-- 3) Índices para chaves estrangeiras.
create index if not exists contribuicoes_revisado_por_idx on public.contribuicoes (revisado_por);
create index if not exists eventos_capa_midia_idx on public.eventos (capa_midia_id);
create index if not exists eventos_criado_por_idx on public.eventos (criado_por);
create index if not exists midias_enviado_por_idx on public.midias (enviado_por);
create index if not exists registro_alteracoes_usuario_idx on public.registro_alteracoes (usuario_id);

-- 4) Uma política permissiva por papel e ação.
drop policy if exists "evento_categorias: membros gerenciam" on public.evento_categorias;
create policy "evento_categorias: membros inserem" on public.evento_categorias
  for insert to authenticated with check ((select privado.eh_membro()));
create policy "evento_categorias: membros editam" on public.evento_categorias
  for update to authenticated using ((select privado.eh_membro())) with check ((select privado.eh_membro()));
create policy "evento_categorias: membros removem" on public.evento_categorias
  for delete to authenticated using ((select privado.eh_membro()));

drop policy if exists "evento_midias: membros gerenciam" on public.evento_midias;
create policy "evento_midias: membros inserem" on public.evento_midias
  for insert to authenticated with check ((select privado.eh_membro()));
create policy "evento_midias: membros editam" on public.evento_midias
  for update to authenticated using ((select privado.eh_membro())) with check ((select privado.eh_membro()));
create policy "evento_midias: membros removem" on public.evento_midias
  for delete to authenticated using ((select privado.eh_membro()));

drop policy if exists "perfis: admin edita" on public.perfis;
drop policy if exists "perfis: membro edita o próprio nome" on public.perfis;
-- Admin edita qualquer perfil; cada pessoa edita o próprio
-- (o gatilho proteger_papel impede mudar papel/acesso sem ser admin).
create policy "perfis: edição" on public.perfis
  for update to authenticated
  using ((select privado.eh_admin()) or id = (select auth.uid()))
  with check ((select privado.eh_admin()) or id = (select auth.uid()));
