"use server";
import { revalidatePath } from "next/cache";
import { exigirMembro, type Resultado } from "@/lib/admin";
import { BUCKET_CONTRIBUICOES, BUCKET_DOCUMENTOS, BUCKET_PUBLICO } from "@/lib/config";

const TIPOS: Record<string, { tipo: string; bucket: string; pasta: string; mime: string }> = {
  jpg: { tipo: "imagem", bucket: BUCKET_PUBLICO, pasta: "fotos", mime: "image/jpeg" },
  jpeg: { tipo: "imagem", bucket: BUCKET_PUBLICO, pasta: "fotos", mime: "image/jpeg" },
  png: { tipo: "imagem", bucket: BUCKET_PUBLICO, pasta: "fotos", mime: "image/png" },
  webp: { tipo: "imagem", bucket: BUCKET_PUBLICO, pasta: "fotos", mime: "image/webp" },
  mp4: { tipo: "video", bucket: BUCKET_PUBLICO, pasta: "videos", mime: "video/mp4" },
  mov: { tipo: "video", bucket: BUCKET_PUBLICO, pasta: "videos", mime: "video/quicktime" },
  webm: { tipo: "video", bucket: BUCKET_PUBLICO, pasta: "videos", mime: "video/webm" },
  mp3: { tipo: "audio", bucket: BUCKET_PUBLICO, pasta: "audios", mime: "audio/mpeg" },
  m4a: { tipo: "audio", bucket: BUCKET_PUBLICO, pasta: "audios", mime: "audio/mp4" },
  wav: { tipo: "audio", bucket: BUCKET_PUBLICO, pasta: "audios", mime: "audio/wav" },
  pdf: { tipo: "documento", bucket: BUCKET_DOCUMENTOS, pasta: "documentos", mime: "application/pdf" },
  docx: { tipo: "documento", bucket: BUCKET_DOCUMENTOS, pasta: "documentos", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  xlsx: { tipo: "documento", bucket: BUCKET_DOCUMENTOS, pasta: "documentos", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  odt: { tipo: "documento", bucket: BUCKET_DOCUMENTOS, pasta: "documentos", mime: "application/vnd.oasis.opendocument.text" },
};

export async function aprovarContribuicao(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase, user } = await exigirMembro();
  const id = String(f.get("id"));
  const { data: c } = await supabase.from("contribuicoes").select("*").eq("id", id).maybeSingle();
  if (!c) return { ok: false, mensagem: "Contribuição não encontrada." };

  const ignorados: string[] = [];
  let copiados = 0;
  for (const caminho of (c.arquivos as string[]) ?? []) {
    const nome = caminho.split("/").pop() ?? "arquivo";
    const ext = nome.split(".").pop()?.toLowerCase() ?? "";
    const t = TIPOS[ext];
    if (!t) {
      ignorados.push(nome);
      continue;
    }
    const destino = `${t.pasta}/${new Date().getFullYear()}/${crypto.randomUUID()}-${nome}`;
    const { error: e1 } = await supabase.storage.from(BUCKET_CONTRIBUICOES).copy(caminho, destino, { destinationBucket: t.bucket });
    if (e1) {
      ignorados.push(`${nome} (${e1.message})`);
      continue;
    }
    const { data: info } = await supabase.storage.from(BUCKET_CONTRIBUICOES).list(caminho.split("/")[0]);
    const tamanho = info?.find((i) => i.name === nome)?.metadata?.size ?? null;
    const { error: e2 } = await supabase.from("midias").insert({
      tipo: t.tipo,
      titulo: nome.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      descricao: c.relato ? c.relato.slice(0, 1000) : null,
      creditos: c.nome_remetente ? `Enviado por ${c.nome_remetente}` : null,
      bucket: t.bucket,
      caminho_storage: destino,
      mime_type: t.mime,
      tamanho_bytes: tamanho,
      enviado_por: user.id,
    });
    if (e2) ignorados.push(`${nome} (${e2.message})`);
    else copiados++;
  }
  await supabase.from("contribuicoes").update({ status: "aprovada", revisado_por: user.id, revisado_em: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin", "layout");
  return {
    ok: true,
    mensagem:
      `${copiados} arquivo(s) enviados para a biblioteca. Abra “Fotos e arquivos” → “Sem evento vinculado” para completar as fichas.` +
      (ignorados.length ? ` Não foi possível copiar: ${ignorados.join(", ")}.` : ""),
  };
}

export async function recusarContribuicao(_: Resultado | null, f: FormData): Promise<Resultado> {
  const { supabase, user } = await exigirMembro();
  const { error } = await supabase.from("contribuicoes").update({ status: "recusada", revisado_por: user.id, revisado_em: new Date().toISOString() }).eq("id", String(f.get("id")));
  revalidatePath("/admin", "layout");
  return error ? { ok: false, mensagem: error.message } : { ok: true, mensagem: "Contribuição recusada." };
}
