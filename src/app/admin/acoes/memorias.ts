"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { exigirMembro, type Resultado } from "@/lib/admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const texto = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max) || null;

function atualizar(id: string) {
  revalidateTag("memorias");
  revalidateTag("eventos");
  revalidatePath("/", "layout");
  revalidatePath(`/admin/midias/${id}`);
}

/** Campos de "Para quem viveu a história": pergunta, foto de hoje (fotos) e depoimento (áudios). */
export async function salvarMemoriasMidia(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase } = await exigirMembro();
  const id = String(f.get("id") ?? "");
  if (!UUID.test(id)) return { ok: false, mensagem: "Arquivo inválido." };
  const { data: atual } = await supabase.from("midias").select("tipo").eq("id", id).maybeSingle();
  if (!atual) return { ok: false, mensagem: "Arquivo não encontrado." };

  let dados: Record<string, unknown>;
  if (atual.tipo === "imagem") {
    const fotoAtual = String(f.get("foto_atual_id") ?? "");
    if (fotoAtual && (!UUID.test(fotoAtual) || fotoAtual === id)) return { ok: false, mensagem: "Escolha outra foto para “como está hoje”." };
    dados = { pergunta: texto(f, "pergunta", 300), foto_atual_id: fotoAtual || null };
  } else if (atual.tipo === "audio") {
    const pessoa = String(f.get("narrador_pessoa_id") ?? "");
    if (pessoa && !UUID.test(pessoa)) return { ok: false, mensagem: "Pessoa inválida." };
    dados = {
      depoimento: f.get("depoimento") === "on",
      narrador: texto(f, "narrador", 120),
      narrador_pessoa_id: pessoa || null,
      transcricao: texto(f, "transcricao", 50000),
    };
  } else {
    return { ok: false, mensagem: "Estes campos valem só para fotos e áudios." };
  }

  const { error } = await supabase.from("midias").update(dados).eq("id", id);
  if (error) {
    return { ok: false, mensagem: error.code === "42703" ? "Falta aplicar a migração 0004 no banco." : "Não foi possível salvar: " + error.message };
  }
  atualizar(id);
  return { ok: true, mensagem: "Salvo." };
}

/** Tira um nome da foto (a marcação fica registrada como recusada). */
export async function removerMarcacao(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase, user } = await exigirMembro();
  const id = String(f.get("id") ?? "");
  const midia = String(f.get("midia_id") ?? "");
  if (!UUID.test(id) || !UUID.test(midia)) return { ok: false, mensagem: "Marcação inválida." };
  const { error } = await supabase
    .from("marcacoes")
    .update({ status: "recusada", revisado_por: user.id, revisado_em: new Date().toISOString() })
    .eq("id", id);
  if (error) return { ok: false, mensagem: error.message };
  atualizar(midia);
  revalidatePath("/admin/pessoas");
  return { ok: true, mensagem: "Nome retirado da foto." };
}
