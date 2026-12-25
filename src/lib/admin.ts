import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { clienteServidor } from "./supabase/servidor";
import type { Perfil } from "./tipos";

/** Garante usuário autenticado com perfil ativo. Usado em páginas e server actions do painel. */
export const exigirMembro = cache(async () => {
  const supabase = await clienteServidor();
  // o middleware já validou e renovou a sessão; aqui a assinatura do token é conferida de novo
  // sem ir ao servidor de autenticação
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/admin/entrar");
  const user = { id: claims.sub, email: typeof claims.email === "string" ? claims.email : "" };
  const { data: perfil } = await supabase.from("perfis").select("id,nome,email,papel,ativo").eq("id", user.id).maybeSingle();
  if (!perfil || !perfil.ativo) redirect("/admin/entrar?erro=sem-acesso");
  return { supabase, user, perfil: perfil as Perfil, ehAdmin: perfil.papel === "administrador" };
});

export async function exigirAdmin() {
  const ctx = await exigirMembro();
  if (!ctx.ehAdmin) redirect("/admin?erro=so-administrador");
  return ctx;
}

export type Resultado = { ok: boolean; mensagem?: string };
