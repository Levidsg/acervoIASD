"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { exigirAdmin, exigirMembro, type Resultado } from "@/lib/admin";
import { slugificar } from "@/lib/tiptap";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function atualizar() {
  revalidateTag("memorias");
  revalidateTag("eventos");
  revalidatePath("/", "layout");
  revalidatePath("/admin/pessoas");
}

type Supa = Awaited<ReturnType<typeof exigirMembro>>["supabase"];

/** Cria a pessoa; se o endereço já existir (dois "João Silva"), acrescenta um número. */
async function criarPessoa(supabase: Supa, nome: string, descricao: string | null) {
  const base = slugificar(nome) || "pessoa";
  for (let n = 1; n <= 20; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const { data, error } = await supabase.from("pessoas").insert({ nome, slug, descricao }).select("id").single();
    if (!error) return { id: data.id as string };
    if (error.code !== "23505") return { erro: error.code === "42P01" ? "Falta aplicar a migração 0004 no banco." : error.message };
  }
  return { erro: "Não foi possível criar um endereço único para essa pessoa." };
}

export async function salvarPessoa(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase } = await exigirMembro();
  const id = String(f.get("id") ?? "");
  const nome = String(f.get("nome") ?? "").trim().slice(0, 120);
  const descricao = String(f.get("descricao") ?? "").trim().slice(0, 600) || null;
  if (!nome) return { ok: false, mensagem: "Escreva o nome da pessoa." };
  if (id) {
    if (!UUID.test(id)) return { ok: false, mensagem: "Pessoa inválida." };
    // O endereço (slug) não muda ao corrigir o nome, para não quebrar links já compartilhados.
    const { error } = await supabase.from("pessoas").update({ nome, descricao }).eq("id", id);
    if (error) return { ok: false, mensagem: error.message };
  } else {
    const r = await criarPessoa(supabase, nome, descricao);
    if (r.erro) return { ok: false, mensagem: r.erro };
  }
  atualizar();
  return { ok: true, mensagem: id ? "Pessoa salva." : "Pessoa criada." };
}

export async function excluirPessoa(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase } = await exigirAdmin();
  const id = String(f.get("id") ?? "");
  if (!UUID.test(id)) return { ok: false, mensagem: "Pessoa inválida." };
  // As marcações dela voltam para a fila, em vez de sumir.
  await supabase.from("marcacoes").update({ status: "pendente", pessoa_id: null, revisado_por: null, revisado_em: null }).eq("pessoa_id", id);
  const { error } = await supabase.from("pessoas").delete().eq("id", id);
  if (error) return { ok: false, mensagem: error.message };
  atualizar();
  return { ok: true, mensagem: "Pessoa excluída. As marcações dela voltaram para a fila de revisão." };
}

/** Aprova uma marcação ligando-a a uma pessoa que já existe ou a uma nova. */
export async function aprovarMarcacao(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase, user } = await exigirMembro();
  const id = String(f.get("id") ?? "");
  const escolha = String(f.get("pessoa") ?? "");
  if (!UUID.test(id)) return { ok: false, mensagem: "Marcação inválida." };
  let pessoaId = escolha;
  if (escolha === "nova") {
    const nome = String(f.get("nome_novo") ?? "").trim().slice(0, 120);
    if (!nome) return { ok: false, mensagem: "Escreva o nome da pessoa nova." };
    const r = await criarPessoa(supabase, nome, null);
    if (r.erro || !r.id) return { ok: false, mensagem: r.erro ?? "Não foi possível criar a pessoa." };
    pessoaId = r.id;
  } else if (!UUID.test(escolha)) {
    return { ok: false, mensagem: "Escolha quem é a pessoa." };
  }
  const { error } = await supabase
    .from("marcacoes")
    .update({ status: "aprovada", pessoa_id: pessoaId, revisado_por: user.id, revisado_em: new Date().toISOString() })
    .eq("id", id);
  if (error) return { ok: false, mensagem: error.message };
  atualizar();
  revalidatePath("/admin", "layout");
  return { ok: true, mensagem: "Marcação aprovada: o nome já aparece na foto." };
}

export async function recusarMarcacao(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase, user } = await exigirMembro();
  const id = String(f.get("id") ?? "");
  if (!UUID.test(id)) return { ok: false, mensagem: "Marcação inválida." };
  const { error } = await supabase
    .from("marcacoes")
    .update({ status: "recusada", revisado_por: user.id, revisado_em: new Date().toISOString() })
    .eq("id", id);
  if (error) return { ok: false, mensagem: error.message };
  atualizar();
  revalidatePath("/admin", "layout");
  return { ok: true, mensagem: "Marcação recusada." };
}
