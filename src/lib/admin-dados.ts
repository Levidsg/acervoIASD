import "server-only";
import { SELECT_EVENTO, normalizarEvento } from "./dados";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { EventoCompleto, TiptapNode } from "./tipos";

/** Carrega um evento (qualquer status) para o painel — inclui mídias na lixeira? Não: só ativas. */
export async function carregarEventoAdmin(supabase: SupabaseClient, id: string): Promise<EventoCompleto | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await supabase.from("eventos").select(`${SELECT_EVENTO},conteudo,conteudo_texto`).eq("id", id).maybeSingle();
  if (!data) return null;
  const e = normalizarEvento(data);
  return { ...e, conteudo: (data.conteudo as TiptapNode) ?? null, conteudo_texto: data.conteudo_texto };
}
