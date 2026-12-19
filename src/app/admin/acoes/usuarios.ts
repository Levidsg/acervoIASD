"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { exigirAdmin, type Resultado } from "@/lib/admin";
import { clienteServico } from "@/lib/supabase/servidor";
import { siteUrl } from "@/lib/config";

async function origem() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : siteUrl;
}

export async function convidarUsuario(_: Resultado | null, f: FormData): Promise<Resultado> {
  await exigirAdmin();
  const servico = clienteServico();
  if (!servico) return { ok: false, mensagem: "Configure SUPABASE_SERVICE_ROLE_KEY no servidor para convidar pessoas (veja o README)." };
  const email = String(f.get("email") ?? "").trim().toLowerCase();
  const nome = String(f.get("nome") ?? "").trim().slice(0, 120);
  const papel = f.get("papel") === "administrador" ? "administrador" : "editor";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, mensagem: "E-mail inválido." };

  const { data, error } = await servico.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${await origem()}/admin/auth/callback`,
    data: { nome },
  });
  let userId = data?.user?.id;
  if (error) {
    // Usuário já existe no Auth (ex.: foi desativado antes): só garante o perfil
    if (!/already|registered|exists/i.test(error.message)) return { ok: false, mensagem: "Não foi possível convidar: " + error.message };
    const { data: lista } = await servico.auth.admin.listUsers({ perPage: 1000 });
    userId = lista?.users.find((u) => u.email?.toLowerCase() === email)?.id;
    if (!userId) return { ok: false, mensagem: "Este e-mail já existe, mas não foi possível localizá-lo." };
  }
  const { error: e2 } = await servico.from("perfis").upsert({ id: userId, email, nome: nome || null, papel, ativo: true }, { onConflict: "id" });
  if (e2) return { ok: false, mensagem: "Convite enviado, mas houve erro ao criar o perfil: " + e2.message };
  revalidatePath("/admin/usuarios");
  return { ok: true, mensagem: error ? `${email} já tinha conta: acesso liberado.` : `Convite enviado para ${email}.` };
}

export async function alterarUsuario(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase, user } = await exigirAdmin();
  const id = String(f.get("id"));
  const papel = f.get("papel") === "administrador" ? "administrador" : "editor";
  const ativo = f.get("ativo") === "sim";
  if (id === user.id && (!ativo || papel !== "administrador")) {
    return { ok: false, mensagem: "Você não pode remover o seu próprio acesso de administrador." };
  }
  const { error } = await supabase.from("perfis").update({ papel, ativo }).eq("id", id);
  if (error) return { ok: false, mensagem: error.message };
  revalidatePath("/admin/usuarios");
  return { ok: true, mensagem: ativo ? "Alterações salvas." : "Acesso desativado." };
}
