"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clienteServidor } from "@/lib/supabase/servidor";
import { exigirMembro, type Resultado } from "@/lib/admin";

export async function sair() {
  const supabase = await clienteServidor();
  await supabase.auth.signOut();
  redirect("/admin/entrar");
}

export async function atualizarConta(_: Resultado | null, dados: FormData): Promise<Resultado> {
  const { supabase, user } = await exigirMembro();
  const nome = String(dados.get("nome") ?? "").trim().slice(0, 120);
  const senha = String(dados.get("senha") ?? "");
  const confirmacao = String(dados.get("confirmacao") ?? "");
  if (nome) {
    const { error } = await supabase.from("perfis").update({ nome }).eq("id", user.id);
    if (error) return { ok: false, mensagem: "Não foi possível salvar o nome." };
  }
  if (senha) {
    if (senha.length < 8) return { ok: false, mensagem: "A senha precisa ter pelo menos 8 caracteres." };
    if (senha !== confirmacao) return { ok: false, mensagem: "As duas senhas digitadas são diferentes." };
    const { error } = await supabase.auth.updateUser({ password: senha });
    if (error) return { ok: false, mensagem: `Não foi possível trocar a senha: ${error.message}` };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, mensagem: senha ? "Dados e senha salvos." : "Dados salvos." };
}
