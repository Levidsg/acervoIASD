import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { supabaseConfigurado } from "./config";
import { clientePublico } from "./supabase/servidor";
import { categoriasExemplo, eventosExemplo, midiasExemplo } from "./exemplo";
import { anoDe, formatarData } from "./datas";
import { urlMidia, urlMiniatura } from "./midias";
import { textoDoTiptap } from "./tiptap";
import { extrasDasMidias, fotosAtuais } from "./memorias";
import type { AnoResumo, Categoria, ContagemMidias, EventoCompleto, ImagemFundo, Midia, TiptapNode } from "./tipos";

export const SELECT_MIDIA =
  "id,tipo,titulo,descricao,texto_alternativo,data_original,creditos,tipo_documento,bucket,caminho_storage,url_externa,miniatura_caminho,miniatura_grande_caminho,legenda_caminho,mime_type,tamanho_bytes,largura,altura,paginas,duracao_segundos,exemplo,excluido_em,criado_em";

export const SELECT_EVENTO = `id,titulo,slug,data_inicio,precisao_data,resumo,conteudo_texto,capa_midia_id,status,exemplo,criado_em,atualizado_em,evento_categorias(categorias(id,nome,slug,cor,ordem)),evento_midias(ordem,midias(${SELECT_MIDIA}))`;

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Converte a linha do Supabase (com relações aninhadas) no formato do app. */
export function normalizarEvento(linha: any): EventoCompleto {
  const categorias: Categoria[] = (linha.evento_categorias ?? [])
    .map((r: any) => r.categorias)
    .filter(Boolean)
    .sort((a: Categoria, b: Categoria) => a.ordem - b.ordem);
  const midias: Midia[] = (linha.evento_midias ?? [])
    .filter((r: any) => r.midias && !r.midias.excluido_em)
    .sort((a: any, b: any) => a.ordem - b.ordem)
    .map((r: any) => r.midias);
  const { evento_categorias: _c, evento_midias: _m, ...resto } = linha;
  void _c;
  void _m;
  return {
    conteudo: null,
    conteudo_texto: null,
    ...resto,
    categorias,
    midias,
    capa: escolherCapa(linha.capa_midia_id, midias),
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function escolherCapa(capaId: string | null, midias: Midia[]) {
  return (
    midias.find((m) => m.id === capaId) ??
    midias.find((m) => m.tipo === "imagem") ??
    midias.find((m) => m.miniatura_caminho) ??
    null
  );
}

function eventosDeExemplo(): EventoCompleto[] {
  return eventosExemplo
    .map((e) => {
      const midias = e.midias.map((id) => midiasExemplo.find((m) => m.id === id)!).filter(Boolean);
      const categorias = e.categorias
        .map((s) => categoriasExemplo.find((c) => c.slug === s)!)
        .filter(Boolean);
      const { categorias: _c, midias: _m, ...resto } = e;
      void _c;
      void _m;
      return { ...resto, conteudo_texto: textoDoTiptap(e.conteudo), categorias, midias, capa: escolherCapa(e.capa_midia_id, midias) };
    })
    .sort((a, b) => a.data_inicio.localeCompare(b.data_inicio));
}

/** Eventos publicados como vêm do banco (sem os campos das memórias). */
const carregarPublicados = unstable_cache(
  async (): Promise<EventoCompleto[]> => {
    if (!supabaseConfigurado) return eventosDeExemplo();
    const { data, error } = await clientePublico()
      .from("eventos")
      .select(SELECT_EVENTO)
      .eq("status", "publicado")
      .order("data_inicio", { ascending: true });
    if (error) {
      console.error("Erro ao carregar eventos:", error.message);
      return [];
    }
    return (data ?? []).map(normalizarEvento);
  },
  ["eventos-publicados"],
  { tags: ["eventos"], revalidate: 300 },
);

/**
 * Todos os eventos publicados (sem o documento completo), em ordem cronológica, com
 * os campos das memórias (pergunta, depoimento, foto de hoje) já junto de cada mídia.
 */
export const todosPublicados = cache(async (): Promise<EventoCompleto[]> => {
  const [eventos, extras] = await Promise.all([carregarPublicados(), extrasDasMidias()]);
  const comExtras = (m: Midia): Midia => (extras[m.id] ? { ...m, ...extras[m.id] } : m);
  const idsAtuais = [
    ...new Set(eventos.flatMap((e) => e.midias.map((m) => comExtras(m).foto_atual_id)).filter((x): x is string => !!x)),
  ].sort();
  const atuais = new Map((await fotosAtuais(idsAtuais)).map((m) => [m.id, m]));
  const completar = (m: Midia): Midia => {
    const c = comExtras(m);
    return c.foto_atual_id ? { ...c, foto_atual: atuais.get(c.foto_atual_id) ?? null } : c;
  };
  return eventos.map((e) => {
    const midias = e.midias.map(completar);
    return { ...e, midias, capa: e.capa ? (midias.find((m) => m.id === e.capa!.id) ?? e.capa) : null };
  });
});

export const listarCategorias = unstable_cache(
  async (): Promise<Categoria[]> => {
    if (!supabaseConfigurado) return categoriasExemplo;
    const { data } = await clientePublico().from("categorias").select("*").order("ordem");
    return (data as Categoria[]) ?? [];
  },
  ["categorias"],
  { tags: ["categorias"], revalidate: 300 },
);

export function contarMidias(midias: Pick<Midia, "tipo">[]): ContagemMidias {
  return {
    fotos: midias.filter((m) => m.tipo === "imagem").length,
    videos: midias.filter((m) => m.tipo === "video" || m.tipo === "video_externo").length,
    documentos: midias.filter((m) => m.tipo === "documento").length,
    audios: midias.filter((m) => m.tipo === "audio").length,
  };
}

/* ------------------------------------------------------------------
   Linha do tempo por anos
------------------------------------------------------------------- */

/**
 * Ano em que uma mídia aparece nas páginas Fotos, Vídeos e Documentos: o do
 * acontecimento, como na linha do tempo. A data do próprio arquivo fica só na legenda.
 */
function anoDaMidia(_m: Midia, e: Pick<EventoCompleto, "data_inicio">) {
  return anoDe(e.data_inicio);
}

/** Imagem grande para fundos em tela cheia: o original das fotos, a miniatura grande dos demais. */
export function imagemDeFundo(m: Midia | null, legenda?: string): ImagemFundo | null {
  if (!m) return null;
  const src = m.tipo === "imagem" ? urlMidia(m) : urlMiniatura(m, true);
  if (!src) return null;
  return { src, alt: m.texto_alternativo || "", legenda };
}

const ORDEM_PREVIA: Record<string, number> = { imagem: 0, video: 1, video_externo: 1, documento: 2, audio: 3 };

export const anosDaLinha = cache(async (): Promise<AnoResumo[]> => {
  const eventos = await todosPublicados();
  const mapa = new Map<number, EventoCompleto[]>();
  for (const e of eventos) {
    const ano = anoDe(e.data_inicio);
    mapa.set(ano, [...(mapa.get(ano) ?? []), e]);
  }
  return [...mapa.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([ano, doAno]) => {
      const midias = [...new Map(doAno.flatMap((e) => e.midias).map((m) => [m.id, m])).values()];
      const previas = midias
        .map((m) => ({ m, src: urlMiniatura(m) }))
        .filter((x): x is { m: Midia; src: string } => !!x.src)
        .sort((a, b) => ORDEM_PREVIA[a.m.tipo] - ORDEM_PREVIA[b.m.tipo])
        .slice(0, 4)
        .map(({ m, src }) => ({ id: m.id, src, alt: m.texto_alternativo || "", tipo: m.tipo, titulo: m.titulo }));
      const comFoto = doAno.find((e) => e.capa?.tipo === "imagem") ?? doAno.find((e) => e.capa);
      return {
        ano,
        eventos: doAno.map((e) => ({ titulo: e.titulo, slug: e.slug, data: formatarData(e.data_inicio, e.precisao_data), resumo: e.resumo })),
        previas,
        fundo: imagemDeFundo(comFoto?.capa ?? null, comFoto?.titulo),
        contagem: contarMidias(midias),
      };
    });
});

/** Acontecimentos de um ano, já com o texto completo. */
export async function eventosDoAno(ano: number): Promise<EventoCompleto[]> {
  const doAno = (await todosPublicados()).filter((e) => anoDe(e.data_inicio) === ano);
  return Promise.all(doAno.map(async (e) => ({ ...e, conteudo: await conteudoDoEvento(e.id) })));
}

export type TipoPagina = "fotos" | "videos" | "documentos";

const DO_TIPO: Record<TipoPagina, (m: Midia) => boolean> = {
  fotos: (m) => m.tipo === "imagem",
  videos: (m) => m.tipo === "video" || m.tipo === "video_externo",
  documentos: (m) => m.tipo === "documento",
};

export interface GrupoAno {
  ano: number;
  midias: Midia[];
}

/** Mídias de um tipo, separadas por ano (só as de acontecimentos publicados). */
export async function midiasPorAno(tipo: TipoPagina): Promise<GrupoAno[]> {
  const eventos = await todosPublicados();
  const vistos = new Set<string>();
  const mapa = new Map<number, Midia[]>();
  for (const e of eventos) {
    for (const m of e.midias) {
      if (vistos.has(m.id) || !DO_TIPO[tipo](m)) continue;
      vistos.add(m.id);
      const ano = anoDaMidia(m, e);
      mapa.set(ano, [...(mapa.get(ano) ?? []), m]);
    }
  }
  return [...mapa.entries()].sort((a, b) => a[0] - b[0]).map(([ano, midias]) => ({ ano, midias }));
}

const conteudoDoEvento = unstable_cache(
  async (id: string): Promise<TiptapNode | null> => {
    if (!supabaseConfigurado) return eventosExemplo.find((e) => e.id === id)?.conteudo ?? null;
    const { data } = await clientePublico().from("eventos").select("conteudo").eq("id", id).maybeSingle();
    return (data?.conteudo as TiptapNode) ?? null;
  },
  ["conteudo-evento"],
  { tags: ["eventos"], revalidate: 300 },
);

export async function obterEventoPublicado(slug: string) {
  const todos = await todosPublicados();
  const i = todos.findIndex((e) => e.slug === slug);
  if (i < 0) return null;
  const evento = { ...todos[i], conteudo: await conteudoDoEvento(todos[i].id) };
  return {
    evento,
    anterior: i > 0 ? { titulo: todos[i - 1].titulo, slug: todos[i - 1].slug, data_inicio: todos[i - 1].data_inicio } : null,
    proximo:
      i < todos.length - 1
        ? { titulo: todos[i + 1].titulo, slug: todos[i + 1].slug, data_inicio: todos[i + 1].data_inicio }
        : null,
  };
}
