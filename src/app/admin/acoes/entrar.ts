"use server";
import { redirect } from "next/navigation";
import { clienteServidor } from "@/lib/supabase/servidor";

/**
 * Entra com e-mail e senha no servidor. Os cookies da sessão saem na mesma resposta que já
 * traz o painel montado: uma só ida e volta do navegador, em vez de entrar no Supabase e
 * depois pedir o painel (duas vezes, com replace + refresh).
 */
export async function entrarComSenha(email: string, senha: string, voltar: string): Promise<{ erro: string }> {
  const supabase = await clienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
  if (error) {
    if (error.code === "invalid_credentials" || error.status === 400) return { erro: "E-mail ou senha incorretos." };
    if (error.code === "email_not_confirmed") return { erro: "Confirme seu e-mail pelo link do convite antes de entrar." };
    return { erro: "Não foi possível entrar agora. Tente de novo em instantes." };
  }
  redirect(voltar.startsWith("/admin") && !voltar.startsWith("/admin/entrar") ? voltar : "/admin");
}
