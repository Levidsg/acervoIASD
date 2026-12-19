import { Abertura } from "@/components/linha-do-tempo/Abertura";
import { Filtros } from "@/components/linha-do-tempo/Filtros";
import { LinhaDoTempo } from "@/components/linha-do-tempo/LinhaDoTempo";
import { agruparDecadas, eventosFiltrados, lerFiltros, listarCategorias, paraCartao, todosPublicados } from "@/lib/dados";
import { decadaDe } from "@/lib/datas";
import { igreja } from "@/lib/config";
import type { EventoCartao } from "@/lib/tipos";

/** Quantas décadas já vêm renderizadas no servidor; as demais carregam ao rolar. */
const DECADAS_INICIAIS = 2;

export default async function Inicio({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filtros = lerFiltros(await searchParams);
  const [todos, filtrados, categorias] = await Promise.all([todosPublicados(), eventosFiltrados(filtros), listarCategorias()]);
  const decadas = agruparDecadas(filtrados);
  const iniciais: Record<number, EventoCartao[]> = {};
  for (const d of decadas.slice(0, DECADAS_INICIAIS)) {
    iniciais[d.decada] = filtrados.filter((e) => decadaDe(e.data_inicio) === d.decada).map(paraCartao);
  }
  const consulta = new URLSearchParams(
    Object.entries(filtros).filter((e): e is [string, string] => !!e[1]),
  ).toString();
  const filtrando = consulta.length > 0;

  return (
    <>
      <Abertura
        nome={igreja.nome}
        cidade={igreja.cidade}
        anoFundacao={igreja.anoFundacao}
        anoAtual={new Date().getFullYear()}
        frase={igreja.frase}
        decadas={agruparDecadas(todos).map((d) => d.decada)}
      />
      <div id="linha" className="scroll-mt-4 pt-6">
        <Filtros categorias={categorias} filtros={filtros} />
        <p className="mx-auto mt-4 max-w-5xl px-4 text-tinta-desbotada" role="status">
          {filtrando
            ? filtrados.length === 0
              ? "Nenhum registro encontrado. Tente outra palavra ou limpe os filtros."
              : `${filtrados.length} ${filtrados.length === 1 ? "registro encontrado" : "registros encontrados"}${filtros.q ? ` para “${filtros.q}”` : ""}.`
            : `${todos.length} registros, de ${igreja.anoFundacao} até hoje.`}
        </p>
        <div className="pb-24 xl:pb-0">
          <LinhaDoTempo key={consulta} decadas={decadas} iniciais={iniciais} consulta={consulta} />
        </div>
      </div>
    </>
  );
}
