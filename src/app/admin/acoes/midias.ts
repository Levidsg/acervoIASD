"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { exigirAdmin, exigirMembro, type Resultado } from "@/lib/admin";
import { SELECT_MIDIA } from "@/lib/dados";
import { BUCKET_DOCUMENTOS, BUCKET_PUBLICO } from "@/lib/config";
import { embedExterno } from "@/lib/midias";
import type { Midia, TipoMidia } from "@/lib/tipos";

const BUCKETS = [BUCKET_PUBLICO, BUCKET_DOCUMENTOS];
const caminhoValido = (c: string | null | undefined) => !c || /^[a-z0-9-]+\/[\w./-]{1,250}$/i.test(c) && !c.includes("..");

function atualizarCaches() {
  revalidateTag("eventos");
  revalidatePath("/", "layout");
}

export interface NovaMidia {
  tipo: Exclude<TipoMidia, "video_externo">;
  titulo: string;
  bucket: string;
  caminho_storage: string;
  miniatura_caminho?: string | null;
  miniatura_grande_caminho?: string | null;
  mime_type: string;
  tamanho_bytes: number;
  largura?: number | null;
  altura?: number | null;
  paginas?: number | null;
  duracao_segundos?: number | null;
  eventoId?: string | null;
}

async function vincular(supabase: Awaited<ReturnType<typeof exigirMembro>>["supabase"], eventoId: string, midiaId: string) {
  const { data: ultimo } = await supabase.from("evento_midias").select("ordem").eq("evento_id", eventoId).order("ordem", { ascending: false }).limit(1).maybeSingle();
  await supabase.from("evento_midias").upsert({ evento_id: eventoId, midia_id: midiaId, ordem: (ultimo?.ordem ?? -1) + 1 }, { onConflict: "evento_id,midia_id" });
}

/** Registra no banco um arquivo que já foi enviado ao Storage. */
export async function registrarMidia(n: NovaMidia): Promise<{ ok: true; midia: Midia } | { ok: false; mensagem: string }> {
  const { supabase, user } = await exigirMembro();
  if (!BUCKETS.includes(n.bucket) || !caminhoValido(n.caminho_storage) || !caminhoValido(n.miniatura_caminho) || !caminhoValido(n.miniatura_grande_caminho)) {
    return { ok: false, mensagem: "Caminho de arquivo inválido." };
  }
  const { eventoId, ...dados } = n;
  const { data, error } = await supabase
    .from("midias")
    .insert({ ...dados, titulo: dados.titulo.slice(0, 200) || "Sem título", enviado_por: user.id })
    .select(SELECT_MIDIA)
    .single();
  if (error) return { ok: false, mensagem: "O arquivo foi enviado, mas não conseguimos registrá-lo: " + error.message };
  if (eventoId) await vincular(supabase, eventoId, data.id);
  revalidatePath("/admin/midias");
  return { ok: true, midia: data as Midia };
}

/** Cria uma mídia a partir de um link do YouTube ou Vimeo, buscando título e miniatura. */
export async function criarVideoExterno(url: string, eventoId?: string | null): Promise<{ ok: true; midia: Midia } | { ok: false; mensagem: string }> {
  const { supabase, user } = await exigirMembro();
  const limpo = url.trim();
  if (!embedExterno(limpo)) return { ok: false, mensagem: "Cole um link do YouTube (youtube.com ou youtu.be) ou do Vimeo." };
  const host = new URL(limpo).hostname;
  const oembed = host.includes("vimeo")
    ? `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(limpo)}`
    : `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(limpo)}`;
  let titulo = "Vídeo";
  let miniatura: string | null = null;
  let duracao: number | null = null;
  try {
    const r = await fetch(oembed, { signal: AbortSignal.timeout(6000) });
    if (r.ok) {
      const j = await r.json();
      titulo = j.title || titulo;
      miniatura = typeof j.thumbnail_url === "string" && j.thumbnail_url.startsWith("https://") ? j.thumbnail_url : null;
      duracao = typeof j.duration === "number" ? j.duration : null;
    } else if (r.status === 401 || r.status === 403) {
      return { ok: false, mensagem: "Esse vídeo é privado ou não permite ser incorporado em outros sites. Mude a privacidade para “Não listado” ou “Público”." };
    }
  } catch {
    // segue sem título/miniatura
  }
  const { data, error } = await supabase
    .from("midias")
    .insert({ tipo: "video_externo", titulo, url_externa: limpo, miniatura_caminho: miniatura, duracao_segundos: duracao, enviado_por: user.id })
    .select(SELECT_MIDIA)
    .single();
  if (error) return { ok: false, mensagem: "Não foi possível salvar o link: " + error.message };
  if (eventoId) await vincular(supabase, eventoId, data.id);
  revalidatePath("/admin/midias");
  return { ok: true, midia: data as Midia };
}

export interface DadosFicha {
  titulo: string;
  descricao: string;
  data_original: string;
  creditos: string;
  tipo_documento: string;
  texto_alternativo: string;
  legenda_caminho?: string | null;
  eventos: string[];
}

export async function salvarFicha(id: string, d: DadosFicha): Promise<Resultado> {
  const { supabase } = await exigirMembro();
  const { data: atual } = await supabase.from("midias").select("tipo").eq("id", id).maybeSingle();
  if (!atual) return { ok: false, mensagem: "Arquivo não encontrado." };
  if (!d.titulo.trim()) return { ok: false, mensagem: "Dê um título ao arquivo." };
  if (atual.tipo === "imagem" && !d.texto_alternativo.trim()) {
    return { ok: false, mensagem: "Descreva a foto no campo “Texto alternativo” — ele é obrigatório para quem usa leitor de tela." };
  }
  if (d.data_original && !/^\d{4}-\d{2}-\d{2}$/.test(d.data_original)) return { ok: false, mensagem: "Data inválida." };
  if (!caminhoValido(d.legenda_caminho)) return { ok: false, mensagem: "Legenda inválida." };
  const { error } = await supabase
    .from("midias")
    .update({
      titulo: d.titulo.trim().slice(0, 200),
      descricao: d.descricao.trim() || null,
      data_original: d.data_original || null,
      creditos: d.creditos.trim() || null,
      tipo_documento: d.tipo_documento || null,
      texto_alternativo: d.texto_alternativo.trim() || null,
      ...(d.legenda_caminho !== undefined ? { legenda_caminho: d.legenda_caminho } : {}),
    })
    .eq("id", id);
  if (error) return { ok: false, mensagem: "Não foi possível salvar: " + error.message };

  const { data: vinculos } = await supabase.from("evento_midias").select("evento_id").eq("midia_id", id);
  const atuais = (vinculos ?? []).map((v) => v.evento_id);
  const remover = atuais.filter((e) => !d.eventos.includes(e));
  if (remover.length) await supabase.from("evento_midias").delete().eq("midia_id", id).in("evento_id", remover);
  for (const e of d.eventos.filter((e) => !atuais.includes(e))) await vincular(supabase, e, id);

  atualizarCaches();
  revalidatePath("/admin/midias");
  return { ok: true, mensagem: "Ficha salva." };
}

export async function moverParaLixeira(id: string): Promise<Resultado> {
  const { supabase } = await exigirMembro();
  const { error } = await supabase.from("midias").update({ excluido_em: new Date().toISOString() }).eq("id", id);
  if (error) return { ok: false, mensagem: error.message };
  atualizarCaches();
  revalidatePath("/admin/midias", "layout");
  return { ok: true, mensagem: "Movido para a lixeira. Você pode restaurar em até 30 dias." };
}

export async function restaurar(id: string): Promise<Resultado> {
  const { supabase } = await exigirMembro();
  const { error } = await supabase.from("midias").update({ excluido_em: null }).eq("id", id);
  if (error) return { ok: false, mensagem: error.message };
  atualizarCaches();
  revalidatePath("/admin/midias", "layout");
  return { ok: true, mensagem: "Restaurado." };
}

async function apagarDeVez(ids: string[]) {
  const { supabase } = await exigirAdmin();
  const { data } = await supabase.from("midias").select("id,bucket,caminho_storage,miniatura_caminho,miniatura_grande_caminho,legenda_caminho").in("id", ids).not("excluido_em", "is", null);
  const porBucket = new Map<string, string[]>();
  const add = (b: string | null, c: string | null) => {
    if (!c || c.startsWith("/") || c.startsWith("http")) return;
    const k = b || BUCKET_PUBLICO;
    porBucket.set(k, [...(porBucket.get(k) ?? []), c]);
  };
  for (const m of data ?? []) {
    add(m.bucket, m.caminho_storage);
    add(BUCKET_PUBLICO, m.miniatura_caminho);
    add(BUCKET_PUBLICO, m.miniatura_grande_caminho);
    add(BUCKET_PUBLICO, m.legenda_caminho);
  }
  for (const [bucket, caminhos] of porBucket) await supabase.storage.from(bucket).remove(caminhos);
  const { error } = await supabase.from("midias").delete().in("id", (data ?? []).map((m) => m.id));
  revalidatePath("/admin/midias", "layout");
  return { ok: !error, mensagem: error ? error.message : `${data?.length ?? 0} item(ns) excluído(s) definitivamente.` };
}

export async function excluirDefinitivamente(id: string): Promise<Resultado> {
  return apagarDeVez([id]);
}

export async function esvaziarLixeira(): Promise<Resultado> {
  const { supabase } = await exigirAdmin();
  const { data } = await supabase.from("midias").select("id").not("excluido_em", "is", null);
  if (!data?.length) return { ok: true, mensagem: "A lixeira já está vazia." };
  return apagarDeVez(data.map((m) => m.id));
}
