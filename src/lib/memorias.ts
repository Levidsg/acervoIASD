import "server-only";
import { unstable_cache } from "next/cache";
import { supabaseConfigurado } from "./config";
import { clientePublico } from "./supabase/servidor";
import { marcacoesExemplo, midiasExemplo, pessoasExemplo } from "./exemplo";
import type { ExtrasMidia, MarcacaoPublica, Midia, Pessoa, PessoaNaFoto } from "./tipos";

/*
 * Memórias da congregação: pessoas, quem aparece em cada foto, perguntas,
 * depoimentos e "antes e depois". Tudo aqui depende da migração 0004; se ela
 * ainda não foi aplicada, as consultas falham em silêncio e o site segue sem
 * essas partes.
 */

const CAMPOS_EXTRAS = "id,pergunta,depoimento,narrador,narrador_pessoa_id,transcricao,foto_atual_id";

/** Campos das memórias de todas as mídias públicas, por id. */
export const extrasDasMidias = unstable_cache(
  async (): Promise<Record<string, ExtrasMidia>> => {
    if (!supabaseConfigurado) return {};
    const { data, error } = await clientePublico().from("midias").select(CAMPOS_EXTRAS).is("excluido_em", null);
    if (error) {
      if (error.code !== "42703") console.error("Memórias (mídias):", error.message);
      return {};
    }
    return Object.fromEntries((data ?? []).map(({ id, ...resto }) => [id as string, resto as ExtrasMidia]));
  },
  ["memorias-extras"],
  { tags: ["eventos", "memorias"], revalidate: 300 },
);

/** Fotos de hoje usadas nos "antes e depois" (podem não estar em nenhum acontecimento). */
export const fotosAtuais = unstable_cache(
  async (ids: string[]): Promise<Midia[]> => {
    if (!ids.length) return [];
    if (!supabaseConfigurado) return midiasExemplo.filter((m) => ids.includes(m.id));
    const { SELECT_MIDIA } = await import("./dados");
    const { data, error } = await clientePublico().from("midias").select(SELECT_MIDIA).in("id", ids).is("excluido_em", null);
    if (error) {
      console.error("Memórias (fotos atuais):", error.message);
      return [];
    }
    return (data as Midia[]) ?? [];
  },
  ["memorias-fotos-atuais"],
  { tags: ["eventos", "memorias"], revalidate: 300 },
);

export const listarPessoas = unstable_cache(
  async (): Promise<Pessoa[]> => {
    if (!supabaseConfigurado) return [...pessoasExemplo].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    const { data, error } = await clientePublico().from("pessoas").select("id,nome,slug,descricao").order("nome");
    if (error) {
      if (error.code !== "42P01") console.error("Memórias (pessoas):", error.message);
      return [];
    }
    return (data as Pessoa[]) ?? [];
  },
  ["memorias-pessoas"],
  { tags: ["memorias"], revalidate: 300 },
);

/** Só as marcações aprovadas de fotos públicas (a regra de acesso do banco garante isso). */
export const marcacoesAprovadas = unstable_cache(
  async (): Promise<MarcacaoPublica[]> => {
    if (!supabaseConfigurado) return marcacoesExemplo;
    const { data, error } = await clientePublico()
      .from("marcacoes")
      .select("id,midia_id,pessoa_id,x,y")
      .eq("status", "aprovada")
      .not("pessoa_id", "is", null);
    if (error) {
      if (error.code !== "42P01") console.error("Memórias (marcações):", error.message);
      return [];
    }
    return (data as MarcacaoPublica[]) ?? [];
  },
  ["memorias-marcacoes"],
  { tags: ["memorias"], revalidate: 300 },
);

/** Para cada foto, quem aparece nela, com nome e endereço da página da pessoa. */
export async function pessoasNasFotos(): Promise<Record<string, PessoaNaFoto[]>> {
  const [pessoas, marcacoes] = await Promise.all([listarPessoas(), marcacoesAprovadas()]);
  const porId = new Map(pessoas.map((p) => [p.id, p]));
  const mapa: Record<string, PessoaNaFoto[]> = {};
  for (const m of marcacoes) {
    const p = porId.get(m.pessoa_id);
    if (!p) continue;
    (mapa[m.midia_id] ??= []).push({ id: m.id, nome: p.nome, slug: p.slug, x: m.x, y: m.y });
  }
  for (const lista of Object.values(mapa)) lista.sort((a, b) => (a.x ?? 101) - (b.x ?? 101));
  return mapa;
}

export async function pessoaPorSlug(slug: string) {
  return (await listarPessoas()).find((p) => p.slug === slug) ?? null;
}
