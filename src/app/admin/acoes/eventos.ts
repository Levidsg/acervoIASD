"use server";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { exigirAdmin, exigirMembro, type Resultado } from "@/lib/admin";
import { montarData } from "@/lib/datas";
import { documentoVazio, slugificar, textoDoTiptap } from "@/lib/tiptap";
import { SELECT_MIDIA } from "@/lib/dados";
import type { Midia, PrecisaoData, StatusEvento, TiptapNode } from "@/lib/tipos";

export interface DadosEvento {
  titulo: string;
  precisao: PrecisaoData;
  ano: number;
  mes?: number;
  dia?: number;
  resumo: string;
  conteudo: TiptapNode | null;
  categorias: string[];
  midias: string[];
  capa_midia_id: string | null;
  status: StatusEvento;
}

function atualizarCaches(slug?: string) {
  revalidateTag("eventos");
  revalidatePath("/", "layout");
  if (slug) revalidatePath(`/evento/${slug}`);
}

export async function criarEvento() {
  const { supabase, user } = await exigirMembro();
  const ano = new Date().getFullYear();
  const { data, error } = await supabase
    .from("eventos")
    .insert({
      titulo: "Novo evento",
      slug: `novo-evento-${Math.random().toString(36).slice(2, 8)}`,
      data_inicio: `${ano}-01-01`,
      precisao_data: "ano",
      conteudo: documentoVazio(),
      status: "rascunho",
      criado_por: user.id,
    })
    .select("id")
    .single();
  if (error) throw new Error("Não foi possível criar o evento: " + error.message);
  redirect(`/admin/eventos/${data.id}?novo=1`);
}

/** `base`, ou `base-2`, `base-3`… se outro evento já usa o endereço. */
async function enderecoLivre(supabase: Awaited<ReturnType<typeof exigirMembro>>["supabase"], base: string, id: string) {
  const { data } = await supabase.from("eventos").select("slug").like("slug", `${base}%`).neq("id", id);
  const usados = new Set((data ?? []).map((r) => r.slug));
  if (!usados.has(base)) return base;
  let n = 2;
  while (usados.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

export async function salvarEvento(id: string, d: DadosEvento): Promise<Resultado & { atualizado_em?: string; slug?: string }> {
  const { supabase } = await exigirMembro();
  const titulo = d.titulo.trim();
  if (!titulo) return { ok: false, mensagem: "O evento precisa de um título." };
  const ano = Number(d.ano);
  if (!Number.isInteger(ano) || ano < 1000 || ano > 3000) return { ok: false, mensagem: "Informe um ano válido (ex.: 1968)." };
  if (d.precisao === "dia" || d.precisao === "mes") {
    if (!d.mes || d.mes < 1 || d.mes > 12) return { ok: false, mensagem: "Escolha o mês." };
  }
  if (d.precisao === "dia") {
    const ultimo = new Date(Date.UTC(ano, d.mes!, 0)).getUTCDate();
    if (!d.dia || d.dia < 1 || d.dia > ultimo) return { ok: false, mensagem: `Informe um dia entre 1 e ${ultimo}.` };
  }

  if (d.status === "publicado" && d.midias.length) {
    const { data: semAlt } = await supabase
      .from("midias")
      .select("titulo")
      .in("id", d.midias)
      .eq("tipo", "imagem")
      .or("texto_alternativo.is.null,texto_alternativo.eq.");
    if (semAlt?.length) {
      return {
        ok: false,
        mensagem: `Antes de publicar, descreva estas fotos (texto alternativo): ${semAlt.map((m) => `“${m.titulo}”`).join(", ")}.`,
      };
    }
  }

  // O endereço é o título formatado (sem acentos, minúsculo, com hífens).
  // Depois de publicado ele fica fixo, para não quebrar links já compartilhados.
  const { data: anterior } = await supabase.from("eventos").select("slug,status").eq("id", id).maybeSingle();
  const base = slugificar(titulo) || "evento";
  const slug = anterior?.status === "publicado" && anterior.slug ? anterior.slug : await enderecoLivre(supabase, base, id);
  const { data, error } = await supabase
    .from("eventos")
    .update({
      titulo,
      slug,
      data_inicio: montarData(d.precisao, ano, d.mes, d.dia),
      precisao_data: d.precisao,
      resumo: d.resumo.trim() || null,
      conteudo: d.conteudo,
      conteudo_texto: textoDoTiptap(d.conteudo),
      capa_midia_id: d.capa_midia_id && d.midias.includes(d.capa_midia_id) ? d.capa_midia_id : null,
      status: d.status,
    })
    .eq("id", id)
    .select("atualizado_em")
    .single();
  if (error) {
    if (error.code === "23505") return { ok: false, mensagem: "Outro evento acabou de usar este endereço. Salve de novo." };
    return { ok: false, mensagem: "Não foi possível salvar: " + error.message };
  }

  // categorias
  await supabase.from("evento_categorias").delete().eq("evento_id", id);
  if (d.categorias.length) {
    await supabase.from("evento_categorias").insert(d.categorias.map((categoria_id) => ({ evento_id: id, categoria_id })));
  }
  // mídias (ordem)
  const { data: atuais } = await supabase.from("evento_midias").select("midia_id").eq("evento_id", id);
  const remover = (atuais ?? []).map((r) => r.midia_id).filter((m) => !d.midias.includes(m));
  if (remover.length) await supabase.from("evento_midias").delete().eq("evento_id", id).in("midia_id", remover);
  if (d.midias.length) {
    const { error: e2 } = await supabase
      .from("evento_midias")
      .upsert(d.midias.map((midia_id, ordem) => ({ evento_id: id, midia_id, ordem })), { onConflict: "evento_id,midia_id" });
    if (e2) return { ok: false, mensagem: "Evento salvo, mas houve erro ao ordenar as mídias." };
  }

  atualizarCaches(slug);
  if (anterior?.slug && anterior.slug !== slug) revalidatePath(`/evento/${anterior.slug}`);
  return { ok: true, mensagem: "Salvo", atualizado_em: data.atualizado_em, slug };
}

export async function excluirEvento(id: string) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("eventos").delete().eq("id", id);
  if (error) throw new Error("Não foi possível excluir: " + error.message);
  atualizarCaches();
  redirect("/admin/eventos?excluido=1");
}

export async function buscarMidiasBiblioteca(termo: string, tipo: string): Promise<Midia[]> {
  const { supabase } = await exigirMembro();
  let q = supabase.from("midias").select(SELECT_MIDIA).is("excluido_em", null).order("criado_em", { ascending: false }).limit(60);
  if (tipo === "video") q = q.in("tipo", ["video", "video_externo"]);
  else if (tipo) q = q.eq("tipo", tipo);
  if (termo.trim()) q = q.ilike("titulo", `%${termo.trim().replace(/[%_]/g, "")}%`);
  const { data } = await q;
  return (data as Midia[]) ?? [];
}
