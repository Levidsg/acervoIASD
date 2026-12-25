import "server-only";
import { todosPublicados } from "./dados";
import { listarPessoas, pessoasNasFotos } from "./memorias";
import { anoDe, formatarData } from "./datas";
import { urlMiniatura } from "./midias";
import type { EventoCompleto, Midia, Pessoa, TipoMidia } from "./tipos";

/** Minúsculas e sem acento: "Benedita", "BENEDITA" e "benedita" se encontram. */
export function normalizar(texto: string | null | undefined) {
  return (texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Palavras da busca (sem as muito curtas, que casam com tudo). */
export function palavrasDe(termo: string) {
  return normalizar(termo)
    .split(/[^a-z0-9]+/)
    .filter((p) => p.length >= 2 || /^\d$/.test(p))
    .slice(0, 8);
}

/** Pontos de um texto: mais peso quando a palavra está no título. Zero se faltar alguma palavra. */
function pontuar(palavras: string[], campos: { texto: string; peso: number }[]) {
  let total = 0;
  for (const p of palavras) {
    let melhor = 0;
    for (const c of campos) if (c.texto.includes(p)) melhor = Math.max(melhor, c.peso);
    if (!melhor) return 0;
    total += melhor;
  }
  return total;
}

/** Trecho do texto em volta da primeira palavra encontrada. */
function trechoEmVolta(original: string, palavras: string[], tamanho = 180) {
  // Textos salvos antes da correção de textoDoTiptap têm "palavra ," e "fim.Começo": arruma na exibição.
  const limpo = original
    .replace(/\s+/g, " ")
    .replace(/ ([,.;:!?)])/g, "$1")
    .replace(/([.!?])(?=[A-ZÀ-Ý])/g, "$1 ")
    .trim();
  if (!limpo) return null;
  if (limpo.length <= tamanho) return limpo;
  // a normalização tira só os acentos, então as posições batem com o texto original
  const norm = normalizar(limpo);
  const achadas = palavras.map((p) => norm.indexOf(p)).filter((i) => i >= 0);
  const pos = achadas.length ? Math.min(...achadas) : 0;
  const inicio = Math.max(0, pos - 60);
  return (inicio > 0 ? "…" : "") + limpo.slice(inicio, inicio + tamanho).trim() + (inicio + tamanho < limpo.length ? "…" : "");
}

export interface ResultadoEvento {
  slug: string;
  titulo: string;
  data: string;
  ano: number;
  trecho: string | null;
  imagem: string | null;
  pontos: number;
}

export interface ResultadoMidia {
  id: string;
  tipo: TipoMidia;
  titulo: string;
  trecho: string | null;
  imagem: string | null;
  ano: number;
  /** Onde ver: o acontecimento, já na altura da mídia. */
  href: string;
  evento: string;
  pontos: number;
}

export interface ResultadoPessoa extends Pessoa {
  fotos: number;
  pontos: number;
}

export interface ResultadosBusca {
  termo: string;
  eventos: ResultadoEvento[];
  pessoas: ResultadoPessoa[];
  midias: ResultadoMidia[];
  total: number;
}

function textoMidia(m: Midia, nomes: string[]) {
  return [m.descricao, m.creditos, m.texto_alternativo, m.tipo_documento, m.narrador, m.transcricao, m.pergunta, nomes.join(" ")]
    .filter(Boolean)
    .join(" ");
}

/** Procura nos acontecimentos publicados, nas pessoas e nas mídias deles. */
export async function buscarNoAcervo(termo: string): Promise<ResultadosBusca> {
  const palavras = palavrasDe(termo);
  const vazio = { termo, eventos: [], pessoas: [], midias: [], total: 0 };
  if (!palavras.length) return vazio;

  const [eventos, pessoas, naFoto] = await Promise.all([todosPublicados(), listarPessoas(), pessoasNasFotos()]);

  const resultadosEventos: ResultadoEvento[] = [];
  const resultadosMidias = new Map<string, ResultadoMidia>();
  const fotosPorPessoa = new Map<string, number>();
  for (const lista of Object.values(naFoto)) for (const p of lista) fotosPorPessoa.set(p.slug, (fotosPorPessoa.get(p.slug) ?? 0) + 1);

  for (const e of eventos as EventoCompleto[]) {
    const ano = anoDe(e.data_inicio);
    const pontos = pontuar(palavras, [
      { texto: normalizar(e.titulo), peso: 5 },
      { texto: normalizar(`${e.resumo ?? ""} ${e.categorias.map((c) => c.nome).join(" ")}`), peso: 3 },
      { texto: normalizar(`${ano} ${formatarData(e.data_inicio, e.precisao_data)}`), peso: 3 },
      { texto: normalizar(e.conteudo_texto), peso: 2 },
    ]);
    if (pontos) {
      const corpo = e.resumo && palavras.some((p) => normalizar(e.resumo).includes(p)) ? e.resumo : e.conteudo_texto || e.resumo || "";
      resultadosEventos.push({
        slug: e.slug,
        titulo: e.titulo,
        data: formatarData(e.data_inicio, e.precisao_data),
        ano,
        trecho: trechoEmVolta(corpo, palavras),
        imagem: e.capa ? urlMiniatura(e.capa) : null,
        pontos,
      });
    }
    for (const m of e.midias) {
      if (resultadosMidias.has(m.id)) continue;
      const nomes = (naFoto[m.id] ?? []).map((p) => p.nome);
      const texto = textoMidia(m, nomes);
      const pontosM = pontuar(palavras, [
        { texto: normalizar(m.titulo), peso: 5 },
        { texto: normalizar(texto), peso: 2 },
        { texto: normalizar(`${ano} ${e.titulo}`), peso: 1 },
      ]);
      if (!pontosM) continue;
      resultadosMidias.set(m.id, {
        id: m.id,
        tipo: m.tipo,
        titulo: m.titulo,
        trecho: trechoEmVolta(texto, palavras, 140),
        imagem: urlMiniatura(m),
        ano,
        href: `/evento/${e.slug}#midia-${m.id}`,
        evento: e.titulo,
        pontos: pontosM,
      });
    }
  }

  const resultadosPessoas: ResultadoPessoa[] = pessoas
    .map((p) => ({
      ...p,
      fotos: fotosPorPessoa.get(p.slug) ?? 0,
      pontos: pontuar(palavras, [
        { texto: normalizar(p.nome), peso: 5 },
        { texto: normalizar(p.descricao), peso: 2 },
      ]),
    }))
    .filter((p) => p.pontos > 0);

  const porPontos = <T extends { pontos: number }>(a: T, b: T) => b.pontos - a.pontos;
  const resultado = {
    termo,
    eventos: resultadosEventos.sort((a, b) => porPontos(a, b) || a.ano - b.ano),
    pessoas: resultadosPessoas.sort((a, b) => porPontos(a, b) || a.nome.localeCompare(b.nome, "pt-BR")),
    midias: [...resultadosMidias.values()].sort((a, b) => porPontos(a, b) || a.ano - b.ano).slice(0, 60),
  };
  return { ...resultado, total: resultado.eventos.length + resultado.pessoas.length + resultado.midias.length };
}
