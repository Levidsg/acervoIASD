-- =====================================================================
-- Permissões do papel service_role (chave secreta, só no servidor)
-- Projetos novos do Supabase não concedem acesso às tabelas de public
-- automaticamente. O painel usa a chave secreta para convidar pessoas e
-- criar o perfil delas; sem isto dá "permission denied for table perfis".
-- =====================================================================

grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.buscar_eventos(text) to service_role;

grant usage on schema privado to service_role;
grant execute on all functions in schema privado to service_role;

-- Tabelas criadas no futuro por migrações também ficam acessíveis.
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
