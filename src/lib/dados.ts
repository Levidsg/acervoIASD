import "server-only";
import { unstable_cache } from "next/cache";
import { supabaseConfigurado } from "./config";
import { clientePublico } from "./supabase/servidor";
import { categoriasExemplo, eventosExemplo, midiasExemplo } from "./exemplo";
import { decadaDe, anoDe } from "./datas";
import { textoDoTiptap } from "./tiptap";
import type {
  Categoria,
  ContagemMidias,
  EventoCartao,
  EventoCompleto,
  FiltrosLinhaDoTempo,
  Midia,
  TiptapNode,
} from "./tipos";

export const SELECT_MIDIA =
  "id,tipo,titulo,descricao,texto_alternativo,data_original,creditos,tipo_documento,bucket,caminho_storage,url_externa,miniatura_caminho,miniatura_grande_caminho,legenda_caminho,mime_type,tamanho_bytes,largura,altura,paginas,duracao_segundos,exemplo,excluido_em,criado_em";

export const SELECT_EVENTO = `id,titulo,slug,data_inicio,precisao_data,resumo,capa_midia_id,status,exemplo,criado_em,atualizado_em,evento_categorias(categorias(id,nome,slug,cor,ordem)),evento_midias(ordem,midias(${SELECT_MIDIA}))`;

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
      return { ...resto, categorias, midias, capa: escolherCapa(e.capa_midia_id, midias) };
    })
    .sort((a, b) => a.data_inicio.localeCompare(b.data_inicio));
}

/** Todos os eventos publicados (sem o texto completo), em ordem cronológica. */
export const todosPublicados = unstable_cache(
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

export function paraCartao(e: EventoCompleto): EventoCartao {
  const c = e.capa;
  return {
    id: e.id,
    titulo: e.titulo,
    slug: e.slug,
    data_inicio: e.data_inicio,
    precisao_data: e.precisao_data,
    resumo: e.resumo,
    exemplo: e.exemplo,
    categorias: e.categorias,
    capa: c
      ? {
          id: c.id,
          tipo: c.tipo,
          titulo: c.titulo,
          texto_alternativo: c.texto_alternativo,
          bucket: c.bucket,
          caminho_storage: c.caminho_storage,
          miniatura_caminho: c.miniatura_caminho,
          miniatura_grande_caminho: c.miniatura_grande_caminho,
          url_externa: c.url_externa,
          largura: c.largura,
          altura: c.altura,
        }
      : null,
    contagem: contarMidias(e.midias),
  };
}

function semAcento(t: string) {
  return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

async function idsDaBusca(q: string, eventos: EventoCompleto[]): Promise<Set<string>> {
  if (supabaseConfigurado) {
    const { data } = await clientePublico().rpc("buscar_eventos", { termo: q }).select("id");
    return new Set(((data as { id: string }[]) ?? []).map((r) => r.id));
  }
  const termo = semAcento(q);
  const conteudos = new Map(eventosExemplo.map((e) => [e.id, textoDoTiptap(e.conteudo)]));
  return new Set(
    eventos
      .filter((e) =>
        semAcento(
          [e.titulo, e.resumo, conteudos.get(e.id), ...e.midias.map((m) => `${m.titulo} ${m.descricao ?? ""} ${m.creditos ?? ""}`)].join(" "),
        ).includes(termo),
      )
      .map((e) => e.id),
  );
}

export async function eventosFiltrados(filtros: FiltrosLinhaDoTempo) {
  let eventos = await todosPublicados();
  if (filtros.categoria) eventos = eventos.filter((e) => e.categorias.some((c) => c.slug === filtros.categoria));
  if (filtros.tipo) {
    const chave = filtros.tipo;
    eventos = eventos.filter((e) => contarMidias(e.midias)[chave] > 0);
  }
  const q = filtros.q?.trim();
  if (q) {
    const ids = await idsDaBusca(q, eventos);
    eventos = eventos.filter((e) => ids.has(e.id));
  }
  return eventos;
}

export interface Decada {
  decada: number;
  total: number;
  anos: number[];
}

export function agruparDecadas(eventos: Pick<EventoCompleto, "data_inicio">[]): Decada[] {
  const mapa = new Map<number, Decada>();
  for (const e of eventos) {
    const d = decadaDe(e.data_inicio);
    const item = mapa.get(d) ?? { decada: d, total: 0, anos: [] };
    item.total++;
    const ano = anoDe(e.data_inicio);
    if (!item.anos.includes(ano)) item.anos.push(ano);
    mapa.set(d, item);
  }
  return [...mapa.values()].sort((a, b) => a.decada - b.decada);
}

export async function eventosDaDecada(decada: number, filtros: FiltrosLinhaDoTempo) {
  const eventos = await eventosFiltrados(filtros);
  return eventos.filter((e) => decadaDe(e.data_inicio) === decada).map(paraCartao);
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

export interface ItemAcervo {
  midia: Midia;
  evento: { titulo: string; slug: string; data_inicio: string };
  decada: number;
}

export async function listarAcervo(filtros: { tipo?: string; decada?: number; categoria?: string }) {
  const eventos = await todosPublicados();
  const vistos = new Set<string>();
  const itens: ItemAcervo[] = [];
  for (const e of eventos) {
    if (filtros.categoria && !e.categorias.some((c) => c.slug === filtros.categoria)) continue;
    for (const m of e.midias) {
      if (vistos.has(m.id)) continue;
      const decada = decadaDe(m.data_original ?? e.data_inicio);
      if (filtros.decada && decada !== filtros.decada) continue;
      if (filtros.tipo) {
        const t = filtros.tipo;
        const ok =
          (t === "fotos" && m.tipo === "imagem") ||
          (t === "videos" && (m.tipo === "video" || m.tipo === "video_externo")) ||
          (t === "documentos" && m.tipo === "documento") ||
          (t === "audios" && m.tipo === "audio");
        if (!ok) continue;
      }
      vistos.add(m.id);
      itens.push({ midia: m, evento: { titulo: e.titulo, slug: e.slug, data_inicio: e.data_inicio }, decada });
    }
  }
  return itens;
}

export function lerFiltros(sp: Record<string, string | string[] | undefined>): FiltrosLinhaDoTempo {
  const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
  const tipo = um(sp.tipo);
  return {
    categoria: um(sp.categoria),
    tipo: tipo && ["fotos", "videos", "documentos", "audios"].includes(tipo) ? (tipo as FiltrosLinhaDoTempo["tipo"]) : undefined,
    q: um(sp.q)?.slice(0, 120),
  };
}
