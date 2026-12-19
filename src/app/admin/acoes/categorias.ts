"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { exigirAdmin, exigirMembro, type Resultado } from "@/lib/admin";
import { slugificar } from "@/lib/tiptap";

const CORES = ["lacre", "sepia-cafe", "verde-oxidado", "tinta-ferro", "tinta-desbotada"];

function atualizar() {
  revalidateTag("categorias");
  revalidateTag("eventos");
  revalidatePath("/", "layout");
}

export async function salvarCategoria(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase } = await exigirMembro();
  const id = String(f.get("id") ?? "");
  const nome = String(f.get("nome") ?? "").trim().slice(0, 60);
  const cor = String(f.get("cor") ?? "lacre");
  const ordem = Number(f.get("ordem") ?? 0) || 0;
  if (!nome) return { ok: false, mensagem: "Dê um nome à categoria." };
  if (!CORES.includes(cor)) return { ok: false, mensagem: "Cor inválida." };
  const dados = { nome, slug: slugificar(nome), cor, ordem };
  const { error } = id ? await supabase.from("categorias").update(dados).eq("id", id) : await supabase.from("categorias").insert(dados);
  if (error) return { ok: false, mensagem: error.code === "23505" ? "Já existe uma categoria com esse nome." : error.message };
  atualizar();
  revalidatePath("/admin/categorias");
  return { ok: true, mensagem: id ? "Categoria salva." : "Categoria criada." };
}

export async function excluirCategoria(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("categorias").delete().eq("id", String(f.get("id")));
  if (error) return { ok: false, mensagem: error.message };
  atualizar();
  revalidatePath("/admin/categorias");
  return { ok: true, mensagem: "Categoria excluída." };
}
